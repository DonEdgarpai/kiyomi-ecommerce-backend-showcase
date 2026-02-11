import {
	DOMAIN_EVENTS,
	sharedEventBus,
} from "../../../shared/infrastructure/event-bus.js";
import { createLogger } from "../../../shared/infrastructure/logger/logger.js";
import type { IPaymentProviderRepository } from "../domain/repositories/payment-provider.repository.js";
import { WompiService } from "../infrastructure/services/wompi.service.js";

export interface WompiWebhookPayload {
	data: {
		transaction: {
			id: string;
			status: string;
			reference: string;
			amount_in_cents: number;
		};
	};
	event: string;
	signature: {
		checksum: string;
	};
	timestamp: number;
}

export class ProcessWebhookUseCase {
	private readonly log = createLogger("ProcessWebhookUseCase");

	constructor(
		private readonly paymentProvider: IPaymentProviderRepository,
		private readonly wompiService: WompiService,
	) {}

	async execute(payload: WompiWebhookPayload): Promise<void> {
		const { transaction } = payload.data;
		const transactionId = transaction?.id;

		if (!transaction?.reference) {
			this.log.error(
				"Webhook inválido: reference (orderId) ausente",
				new Error("Missing order reference"),
				{
					transactionId,
					event: payload.event,
				},
			);
			return;
		}

		const orderId = transaction.reference;

		this.log.debug("Webhook recibido desde Wompi", {
			orderId,
			transactionId,
			event: payload.event,
		});

		const isValid = this.wompiService.isValidWebhookSignature(
			{
				transaction: payload.data.transaction,
			},
			payload.signature.checksum,
			payload.timestamp,
		);

		if (!isValid) {
			this.log.error(
				"SECURITY ALERT: Firma de Webhook inválida",
				new Error("Invalid Webhook Signature"),
				{
					orderId,
					transactionId,
					action: "POTENTIAL_FRAUD_WEBHOOK",
				},
			);
			return;
		}

		this.log.debug("Ejecutando double-check contra Wompi API", {
			transactionId,
		});

		const officialTx =
			await this.wompiService.getTransactionDetails(transactionId);

		const officialStatus = officialTx.status;
		const officialAmount = officialTx.amount_in_cents;

		const order = await this.paymentProvider.getOrderData(orderId);

		if (!order) {
			this.log.error(
				"Orden no encontrada para webhook recibido",
				new Error("Order not found"),
				{ orderId, transactionId },
			);
			return;
		}

		if (order.status === "PAID" || order.status === "DECLINED") {
			this.log.info("Webhook ignorado: orden ya procesada", {
				orderId,
				currentStatus: order.status,
				transactionId,
			});
			return;
		}

		const expectedAmount = Math.round(order.total * 100);

		if (officialStatus === "APPROVED" && officialAmount !== expectedAmount) {
			this.log.error(
				"ALERTA DE FRAUDE: Monto inconsistente",
				new Error("Amount mismatch"),
				{
					orderId,
					expectedAmount,
					paidAmount: officialAmount,
					transactionId,
				},
			);

			await this.paymentProvider.updateOrderStatus(
				orderId,
				"DECLINED",
				transactionId,
			);

			sharedEventBus.emit(DOMAIN_EVENTS.ORDER_FAILED, {
				orderId,
				reason: "FRAUD_AMOUNT_MISMATCH",
			});
			return;
		}

		if (officialStatus === "APPROVED") {
			await this.paymentProvider.updateOrderStatus(
				orderId,
				"PAID",
				transactionId,
			);

			this.log.info("Orden marcada como PAGADA", {
				orderId,
				transactionId,
				amount: officialAmount / 100,
				currency: "COP",
			});

			sharedEventBus.emit(DOMAIN_EVENTS.ORDER_PAID, {
				orderId,
				transactionId,
				amount: officialAmount / 100,
			});
		} else if (officialStatus === "DECLINED" || officialStatus === "VOIDED") {
			await this.paymentProvider.updateOrderStatus(
				orderId,
				"DECLINED",
				transactionId,
			);

			this.log.warn("Pago rechazado por Wompi", {
				orderId,
				transactionId,
				reason: officialStatus,
			});

			sharedEventBus.emit(DOMAIN_EVENTS.ORDER_FAILED, {
				orderId,
				reason: officialStatus,
			});
		} else {
			this.log.info("Transacción pendiente o no final", {
				transactionId,
				status: officialStatus,
			});
		}
	}
}
