import { createLogger } from "../../../../shared/infrastructure/logger/logger.js";
import type {
	IPaymentProviderRepository,
	PaymentOrderInfo,
} from "../../../payments/domain/repositories/payment-provider.repository.js";
import type { ISalesRepository } from "../../domain/repositories/sales.repository.js";

/**
 * Adapter: PaymentProviderAdapter
 */
export class PaymentProviderAdapter implements IPaymentProviderRepository {
	private readonly log = createLogger("PaymentProviderAdapter");

	constructor(private readonly salesRepository: ISalesRepository) {}

	/**
	 * Obtiene la información de la orden necesaria para la pasarela.
	 * Transforma la entidad de dominio 'Order' en un DTO 'PaymentOrderInfo'.
	 */
	async getOrderData(orderId: string): Promise<PaymentOrderInfo> {
		const order = await this.salesRepository.findOrderById(orderId);
		if (!order) throw new Error("Orden no encontrada para el pago");

		return {
			id: order.id,
			total: order.total,
			userId: order.userId,
			status: order.status,
			expiresAt: order.expiresAt,
		};
	}

	/**
	 * Actualiza el estado de la venta basándose en la respuesta del webhook.
	 * Ejecuta la lógica de negocio definida en la propia entidad de dominio
	 */
	async updateOrderStatus(
		orderId: string,
		status: "PAID" | "DECLINED",
		transactionId: string,
	): Promise<void> {
		try {
			const order = await this.salesRepository.findOrderById(orderId);

			if (!order) {
				this.log.error(
					"No se pudo actualizar la orden: No existe",
					new Error("Order not found"),
					{
						orderId,
						transactionId,
					},
				);
				throw new Error("Orden no encontrada para actualizar");
			}

			//changeStatus dispara las reglas de negocio

			order.changeStatus(status);

			// Persistencia
			await this.salesRepository.saveOrder(order);

			this.log.info("Estado de orden actualizado vía proveedor de pagos", {
				orderId,
				newStatus: status,
				wompiTransactionId: transactionId,
			});
		} catch (error) {
			this.log.error(
				"Fallo al actualizar el estado de la orden en el adaptador",
				error as Error,
				{
					orderId,
					targetStatus: status,
					transactionId,
				},
			);
			throw error;
		}
	}
}
