import type { Order } from "../domain/entities/order.entity.js";
import type { ISalesRepository } from "../domain/repositories/sales.repository.js";

/**
 * Caso de Uso: GetOrderByIdUseCase
 * Recupera el detalle completo de una orden específica.
 * Implementa validaciones de integridad y seguridad de acceso por usuario.
 */
export class GetOrderByIdUseCase {
	constructor(private readonly salesRepository: ISalesRepository) {}

	/**
	 * @param orderId - UUID de la orden a consultar.
	 * @param userId - ID del usuario autenticado (proveniente del token).
	 */
	async execute(orderId: string, userId: string): Promise<Order> {
		const order = await this.salesRepository.findOrderById(orderId);

		// Validación de Existencia
		// Si el ID no existe, lanzamos un error claro para el controlador.
		if (!order) {
			throw new Error("La orden solicitada no existe.");
		}

		/**
		 * Control de Acceso (Seguridad a nivel de Recurso)
		 * comparar el userId de la orden con el del solicitante.
		 */
		if (order.userId !== userId) {
			throw new Error("No tienes autorización para acceder a este recurso.");
		}

		return order;
	}
}
