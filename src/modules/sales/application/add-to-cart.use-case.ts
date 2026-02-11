import type { ProductRepository } from "../../catalog/domain/repositories/product.repository.js";
import { Cart } from "../domain/entities/cart.entity.js";
import type { ISalesRepository } from "../domain/repositories/sales.repository.js";

/**
 * Caso de Uso: AddToCartUseCase
 * Orquesta la lógica para añadir o actualizar productos en el carrito de un usuario.
 * Actúa como puente entre el módulo de Catálogo y el módulo de Ventas.
 */
export class AddToCartUseCase {
	constructor(
		private readonly salesRepository: ISalesRepository,
		private readonly productRepository: ProductRepository,
	) {}

	async execute(
		userId: string,
		productId: string,
		quantity: number,
	): Promise<Cart> {
		// Verificamos que el producto exista y obtenemos su estado actual
		const product = await this.productRepository.findById(productId);

		if (!product) {
			throw new Error(
				"El producto seleccionado no existe en nuestro catálogo.",
			);
		}

		/**
		 * Validación de Regla de Negocio: Stock
		 * Se realiza en la capa de aplicación para evitar llamadas innecesarias
		 * a la lógica de dominio si los datos básicos son inválidos
		 */
		if (quantity > 0 && product.stock < quantity) {
			throw new Error(
				`Stock insuficiente. Solo quedan ${product.stock} unidades.`,
			);
		}

		// Recuperamos el carrito existente del usuario o inicializamos uno nuevo.
		let cart = await this.salesRepository.findCartByUserId(userId);

		if (!cart) {
			cart = Cart.create(userId);
		}

		// Delegamos la lógica de negocio (sumar cantidades, calcular subtotales)
		// a la entidad Cart. Pasamos metadatos (nombre, imagen) para evitar
		// JOINS complejos en la visualización del carrito.
		cart.addItem(
			product.id,
			Number(product.price),
			quantity,
			product.name,
			product.imageUrl ?? undefined,
		);

		// Guardamos el estado final del carrito.
		await this.salesRepository.saveCart(cart);

		return cart;
	}
}
