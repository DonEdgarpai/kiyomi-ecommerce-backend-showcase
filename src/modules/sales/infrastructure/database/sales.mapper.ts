import { Cart, CartItem } from "../../domain/entities/cart.entity.js";
import {
	BuyerInfo,
	DeliveryInfo,
	Order,
	OrderItem,
	type OrderStatus,
	OrderStatusEntry,
} from "../../domain/entities/order.entity.js";
import type { CartModel } from "../database/cart.orm-entity.js";
import type { OrderModel } from "../database/order.orm-entity.js";

const parseNumber = (value: string | number): number => {
	const parsed = typeof value === "string" ? Number.parseFloat(value) : value;
	return Number.isNaN(parsed) ? 0 : parsed;
};

export const SalesMapper = {
	toCartDomain(model: CartModel): Cart {
		const items = (model.items ?? []).map(
			(item) =>
				new CartItem(
					item.productId,
					item.quantity,
					parseNumber(item.priceAtAddition),
					item.productName || item.product?.name || "Producto",
					item.productImage || item.product?.imageUrl || undefined,
				),
		);

		return new Cart(
			model.id,
			model.userId,
			items,
			model.createdAt,
			model.updatedAt,
		);
	},

	toOrderDomain(model: OrderModel): Order {
		const items = (model.items ?? []).map(
			(item) =>
				new OrderItem(
					item.productId,
					item.productName,
					item.productImage,
					item.quantity,
					parseNumber(item.price),
				),
		);

		const statusHistory = (model.statusHistory ?? [])
			.map(
				(history) =>
					new OrderStatusEntry(
						history.status as OrderStatus,
						history.createdAt,
					),
			)
			.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());

		const buyer = model.buyer
			? new BuyerInfo(
					model.buyer.fullName,
					model.buyer.phone,
					model.buyer.email,
				)
			: new BuyerInfo("N/A", "N/A");

		const delivery = model.delivery
			? new DeliveryInfo(
					model.delivery.address,
					model.delivery.city,
					model.delivery.notes,
				)
			: new DeliveryInfo("N/A", "N/A");

		return new Order(
			model.id,
			model.userId,
			model.cartId,
			items,
			parseNumber(model.total),
			model.status as OrderStatus,
			model.createdAt,
			model.updatedAt,
			model.expiresAt,
			buyer,
			delivery,
			statusHistory,
			model.recoveryEmailSent ?? false,
		);
	},
} as const;
