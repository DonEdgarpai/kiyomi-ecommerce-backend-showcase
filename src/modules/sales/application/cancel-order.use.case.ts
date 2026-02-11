import {
	DOMAIN_EVENTS,
	sharedEventBus,
} from "../../../shared/infrastructure/event-bus.js";
import { createLogger } from "../../../shared/infrastructure/logger/logger.js";
import type { ISalesRepository } from "../domain/repositories/sales.repository.js";
/**
 * Caso de Uso: CancelUserOrderUseCase
 * Permite a un cliente cancelar una de sus órdenes activas.
 * Garantiza que solo el propietario pueda realizar la acción y solo bajo
 * condiciones de negocio permitidas.
 */
export class CancelUserOrderUseCase {
	private readonly log = createLogger("CancelUserOrderUseCase");

	constructor(private readonly salesRepository: ISalesRepository) {}

	async execute(orderId: string, userId: string): Promise<void> {
		const order = await this.salesRepository.findOrderById(orderId);

		// Verificación de Existencia
		if (!order) {
			this.log.warn("Intento de cancelar orden inexistente", {
				orderId,
				userId,
			});
			throw new Error("La orden solicitada no existe.");
		}

		// Validación de Propiedad
		// Evita que un usuario cancele órdenes ajenas mediante fuerza bruta de IDs.
		if (order.userId !== userId) {
			this.log.error(
				"ALERTA DE SEGURIDAD: Intento de acceso no autorizado a orden",
				new Error("Unauthorized order access attempt"),
				{
					actorUserId: userId,
					targetOrderId: orderId,
					ownerUserId: order.userId,
					action: "UNAUTHORIZED_CANCEL_ATTEMPT",
				},
			);
			throw new Error("No tienes autorización para cancelar esta orden.");
		}

		// Regla de Estado

		if (order.status !== "PENDING") {
			this.log.warn("Intento de cancelar orden en estado no permitido", {
				orderId,
				userId,
				currentStatus: order.status,
			});
			throw new Error(
				`No puedes cancelar una orden en estado: ${order.status}`,
			);
		}

		// Persistencia del Cambio
		await this.salesRepository.cancelOrderById(orderId);

		/**
		 * se emite ORDER_FAILED. El módulo de Catalog escuchará este evento
		 * para reponer el stock de los productos que estaban en la orden.
		 */
		sharedEventBus.emit(DOMAIN_EVENTS.ORDER_FAILED, {
			orderId,
			reason: "CANCELLED_BY_USER",
		});

		this.log.info("Orden cancelada exitosamente por el usuario", {
			orderId,
			userId,
		});
	}
}
