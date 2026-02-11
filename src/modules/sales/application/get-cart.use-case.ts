import { Cart } from "../domain/entities/cart.entity.js";
import type { ISalesRepository } from "../domain/repositories/sales.repository.js";

/**
 * Caso de Uso: GetCartUseCase
 * Provee acceso al carrito de compras actual de un usuario.
 * Sigue la política de no persistencia para carritos vacíos para optimizar recursos.
 */
export class GetCartUseCase {
	constructor(private readonly salesRepository: ISalesRepository) {}

	/**
	 * Ejecuta la lógica de obtención del carrito.
	 * @param userId - Identificador único del usuario.
	 * @returns Una instancia de la entidad Cart (existente o nueva).
	 */
	async execute(userId: string): Promise<Cart> {
		// Intento de recuperación desde la persistencia
		const cart = await this.salesRepository.findCartByUserId(userId);

		if (cart) {
			return cart;
		}

		/*
      Estrategia de Lazy Creation:
      Retornamos una instancia de dominio válida pero no persistida.
     */
		return Cart.create(userId);
	}
}
