import type { EmailService } from "../../../shared/domain/services/email-service.interface.js";
import { env } from "../../../shared/infrastructure/config/env.js";
import { createLogger } from "../../../shared/infrastructure/logger/logger.js";
import type { UserRepository } from "../../auth/domain/repositories/user.repository.js";
import type { OrderItem } from "../domain/entities/order.entity.js";
import type { ISalesRepository } from "../domain/repositories/sales.repository.js";
/**
 * Caso de Uso: RecoverOrdersUseCase
 * Implementa una estrategia de recuperación de ventas.
 * Identifica órdenes pendientes de pago y contacta al usuario para facilitarle
 * el retorno al flujo de checkout.
 */
export class RecoverOrdersUseCase {
	private readonly log = createLogger("RecoverOrdersJob");

	constructor(
		private readonly salesRepository: ISalesRepository,
		private readonly userRepository: UserRepository,
		private readonly emailService: EmailService,
	) {}

	async execute(): Promise<void> {
		// ordenes que estén en Pending por más de 15 minutos.
		const ordersToRecover =
			await this.salesRepository.findOrdersForRecovery(15);

		if (ordersToRecover.length === 0) return;

		for (const order of ordersToRecover) {
			try {
				// Hidratación de datos de usuario
				const user = await this.userRepository.findById(order.userId);

				if (!user) {
					this.log.warn("Usuario no encontrado para recuperar orden", {
						orderId: order.id,
						userId: order.userId,
					});
					continue;
				}

				// Construcción del Deep Link

				const recoveryUrl = `${env.FRONTEND_URL}/checkout/summary/${order.id}`;

				//Notificación

				await this.emailService.sendOrderRecoveryEmail(
					user.email,
					user.name,
					order.id,
					order.items.map((item: OrderItem) => ({
						productId: item.productId,
						productName: item.productName,
						quantity: item.quantity,
						price: item.price,
					})),
					recoveryUrl,
				);

				/**
				 * se establece una flag en la orden para marcarla como enviada
				 */
				order.markAsRecoveryEmailSent();
				await this.salesRepository.saveOrder(order);
			} catch (error) {
				this.log.error(
					"Fallo al procesar recuperación de orden individual",
					error as Error,
					{
						orderId: order.id,
						userId: order.userId,
					},
				);
			}
		}
	}
}
