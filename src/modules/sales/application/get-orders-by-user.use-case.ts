import type { Order } from "../domain/entities/order.entity.js";
import type { ISalesRepository } from "../domain/repositories/sales.repository.js";

/**
 * Caso de Uso: GetOrdersByUserUseCase
 * Recupera la colección completa de órdenes vinculadas a un cliente específico.
 */
export class GetOrdersByUserUseCase {
	constructor(private readonly salesRepository: ISalesRepository) {}

	/**
	 * @param userId - ID del usuario autenticado.
	 * @returns Una lista inmutable de órdenes, típicamente ordenadas por fecha de creación.
	 */
	async execute(userId: string): Promise<ReadonlyArray<Order>> {
		/**
		 * Delegación de Responsabilidad:
		 * El repositorio se encarga del filtrado y el ordenamiento
		 * El uso de ReadonlyArray previene mutaciones accidentales en la capa de UI o Aplicación.
		 */
		return await this.salesRepository.findOrdersByUserId(userId);
	}
}
