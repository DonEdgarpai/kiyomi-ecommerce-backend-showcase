import type { DataSource } from "typeorm";
import { ProductModel } from "../../catalog/infrastructure/database/product.orm-entity.js";
import {
	BuyerInfo,
	DeliveryInfo,
	Order,
} from "../domain/entities/order.entity.js";
import type { ISalesRepository } from "../domain/repositories/sales.repository.js";

/**
 * Caso de Uso: CheckoutUseCase
 * Transforma un Carrito activo en una Orden firme.
 * Orquesta la validación de stock, la reserva de inventario y la persistencia
 * de la orden en una única unidad de trabajo atómica.
 */
export class CheckoutUseCase {
	constructor(
		private readonly dataSource: DataSource,
		private readonly salesRepository: ISalesRepository,
	) {}

	async execute(
		userId: string,
		buyer: BuyerInfo,
		delivery: DeliveryInfo,
	): Promise<Order> {
		const queryRunner = this.dataSource.createQueryRunner();
		await queryRunner.connect();
		await queryRunner.startTransaction();

		try {
			// Recuperación de estado actual
			const cart = await this.salesRepository.findCartByUserId(userId);
			if (!cart)
				throw new Error("No se encontró un carrito para este usuario.");

			// Validación de Reglas de Negocio
			// Verifica monto mínimo y que el carrito no esté vacío.
			cart.validateForCheckout();

			const productSnapshots = [];

			//Reserva de Inventario Atómica
			for (const item of cart.items) {
				/**
				 * Bloqueo 'pessimistic_write':
				 */
				const product = await queryRunner.manager.findOne(ProductModel, {
					where: { id: item.productId },
					lock: { mode: "pessimistic_write" },
				});

				if (!product)
					throw new Error(`El producto "${item.productName}" ya no existe.`);

				if (product.stock < item.quantity) {
					throw new Error(
						`Stock insuficiente para "${item.productName}". Disponibles: ${product.stock}`,
					);
				}

				// Preparación de datos inmutables para la orden
				productSnapshots.push({
					productId: item.productId,
					name: item.productName,
					image: item.productImage,
				});

				// Actualización de inventario
				product.stock -= item.quantity;
				await queryRunner.manager.save(ProductModel, product);
			}

			// Creación de la Entidad de Dominio Order
			const order = Order.createFromCart(
				cart,
				productSnapshots,
				buyer,
				delivery,
			);

			// 6. Persistencia coordinada
			// se guarda la orden y se elimina el carrito usando el mismo Transaction Manager.
			await this.salesRepository.saveOrder(order, queryRunner.manager);
			await this.salesRepository.deleteCart(cart.id, queryRunner.manager);
			await queryRunner.commitTransaction();
			return order;
		} catch (error) {
			//Reversión total ante cualquier fallo
			await queryRunner.rollbackTransaction();
			throw error;
		} finally {
			await queryRunner.release();
		}
	}
}
