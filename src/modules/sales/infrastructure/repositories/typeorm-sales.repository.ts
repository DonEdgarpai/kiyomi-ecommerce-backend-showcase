import {
	type DeepPartial,
	type EntityManager,
	LessThan,
	type Repository,
} from "typeorm";
import { AppDataSource } from "../../../../shared/infrastructure/database/data-source.js";
import type { Cart } from "../../domain/entities/cart.entity.js";
import type { Order } from "../../domain/entities/order.entity.js";
import type { ISalesRepository } from "../../domain/repositories/sales.repository.js";
import { CartItemModel } from "../database/cart-item.orm-entity.js";
import { CartModel } from "../database/cart.orm-entity.js";
import { OrderItemModel } from "../database/order-item.orm-entity.js";
import { OrderStatusHistoryModel } from "../database/order-status-history.orm-entity.js";
import { OrderModel } from "../database/order.orm-entity.js";
import { SalesMapper } from "../database/sales.mapper.js";

export class TypeORMSalesRepository implements ISalesRepository {
	private readonly cartRepo: Repository<CartModel>;
	private readonly orderRepo: Repository<OrderModel>;

	constructor() {
		this.cartRepo = AppDataSource.getRepository(CartModel);
		this.orderRepo = AppDataSource.getRepository(OrderModel);
	}

	// -------------------- CART --------------------

	async findCartByUserId(userId: string): Promise<Cart | null> {
		const model = await this.cartRepo.findOne({
			where: { userId },
			relations: ["items", "items.product"],
		});

		return model ? SalesMapper.toCartDomain(model) : null;
	}

	async saveCart(cart: Readonly<Cart>): Promise<void> {
		await AppDataSource.transaction(async (manager) => {
			await manager.delete(CartItemModel, { cartId: cart.id });

			// cabecera del carrito
			const cartModel = manager.create(CartModel, {
				id: cart.id,
				userId: cart.userId,
				createdAt: cart.createdAt,
				updatedAt: cart.updatedAt,
			});
			await manager.save(CartModel, cartModel);

			// Guardamos los items con sus nuevos campos
			if (cart.items.length > 0) {
				const itemModels = cart.items.map((item) =>
					manager.create(CartItemModel, {
						cartId: cart.id,
						productId: item.productId,
						quantity: item.quantity,
						priceAtAddition: item.priceAtAddition,
						productName: item.productName,
						productImage: item.productImage,
					}),
				);

				await manager.save(CartItemModel, itemModels);
			}
		});
	}

	async deleteCart(cartId: string, tx?: unknown): Promise<void> {
		const manager = tx ? (tx as EntityManager) : AppDataSource.manager;
		await manager.delete(CartItemModel, { cartId });
		await manager.delete(CartModel, { id: cartId });
	}

	// -------------------- ORDER --------------------

	async saveOrder(order: Readonly<Order>, tx?: unknown): Promise<void> {
		const execute = async (manager: EntityManager) => {
			const existingOrder = await manager.findOne(OrderModel, {
				where: { id: order.id },
			});

			if (!existingOrder) {
				const buyer = {
					fullName: order.buyer.fullName,
					phone: order.buyer.phone,
					...(order.buyer.email ? { email: order.buyer.email } : {}),
				};

				const delivery = {
					address: order.delivery.address,
					city: order.delivery.city,
					...(order.delivery.notes ? { notes: order.delivery.notes } : {}),
				};

				const orderPayload = {
					id: order.id,
					userId: order.userId,
					cartId: order.cartId,
					total: order.total,
					status: order.status,
					recoveryEmailSent: order.recoveryEmailSent,
					expiresAt: order.expiresAt,
					createdAt: order.createdAt,
					updatedAt: order.updatedAt,
					buyer,
					delivery,
				} satisfies DeepPartial<OrderModel>;

				const orderModel = manager.create(OrderModel, orderPayload);

				await manager.save(orderModel);

				if (order.items.length > 0) {
					const itemModels = order.items.map((item) =>
						manager.create(OrderItemModel, {
							orderId: order.id,
							productId: item.productId,
							productName: item.productName,
							productImage: item.productImage,
							quantity: item.quantity,
							price: item.price,
						}),
					);

					await manager.save(OrderItemModel, itemModels);
				}
			}

			// ---------- ACTUALIZACIÓN ----------
			else {
				await manager.update(OrderModel, order.id, {
					status: order.status,
					recoveryEmailSent: order.recoveryEmailSent,
					updatedAt: new Date(),
				});
			}

			// ---------- HISTORIAL ----------
			const latestStatus = order.statusHistory[order.statusHistory.length - 1];

			if (latestStatus) {
				const historyExists = await manager.findOne(OrderStatusHistoryModel, {
					where: {
						orderId: order.id,
						status: latestStatus.status,
					},
				});

				if (!historyExists) {
					const historyModel = manager.create(OrderStatusHistoryModel, {
						orderId: order.id,
						status: latestStatus.status,
						createdAt: latestStatus.createdAt,
					});

					await manager.save(historyModel);
				}
			}
		};

		if (tx) {
			await execute(tx as EntityManager);
		} else {
			await AppDataSource.transaction(execute);
		}
	}

	// -------------------- QUERIES --------------------

	async findOrderById(orderId: string): Promise<Order | null> {
		const model = await this.orderRepo.findOne({
			where: { id: orderId },
			relations: ["items", "statusHistory"],
		});
		return model ? SalesMapper.toOrderDomain(model) : null;
	}

	async findOrdersByUserId(userId: string): Promise<ReadonlyArray<Order>> {
		const models = await this.orderRepo.find({
			where: { userId },
			relations: ["items", "statusHistory"],
			order: { createdAt: "DESC" },
		});
		return Object.freeze(models.map(SalesMapper.toOrderDomain));
	}

	async findExpiredOrders(): Promise<ReadonlyArray<Order>> {
		const models = await this.orderRepo.find({
			where: {
				status: "PENDING",
				expiresAt: LessThan(new Date()),
			},
			relations: ["items", "statusHistory"],
		});
		return Object.freeze(models.map(SalesMapper.toOrderDomain));
	}

	async findOrdersForRecovery(
		olderThanMinutes: number,
	): Promise<ReadonlyArray<Order>> {
		const cutoffDate = new Date(Date.now() - olderThanMinutes * 60000);

		const models = await this.orderRepo.find({
			where: {
				status: "PENDING",
				createdAt: LessThan(cutoffDate),
				recoveryEmailSent: false,
			},
			relations: ["items", "statusHistory"],
		});

		return Object.freeze(models.map(SalesMapper.toOrderDomain));
	}

	// -------------------- ACCIONES DE ORDEN --------------------

	async cancelOrderById(orderId: string): Promise<void> {
		await AppDataSource.transaction(async (manager) => {
			// 1. Actualizamos el estado principal de la orden
			await manager.update(OrderModel, orderId, {
				status: "CANCELLED",
				updatedAt: new Date(),
			});

			const historyModel = manager.create(OrderStatusHistoryModel, {
				orderId: orderId,
				status: "CANCELLED",
				createdAt: new Date(),
			});

			await manager.save(OrderStatusHistoryModel, historyModel);
		});
	}
}
