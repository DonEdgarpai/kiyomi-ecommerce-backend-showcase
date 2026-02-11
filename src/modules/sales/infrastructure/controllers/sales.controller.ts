import type { Request, Response } from "express";
import type { AddToCartUseCase } from "../../application/add-to-cart.use-case.js";
import type { CancelUserOrderUseCase } from "../../application/cancel-order.use.case.js";
import type { CheckoutUseCase } from "../../application/checkout.use-case.js";
import type { GetCartUseCase } from "../../application/get-cart.use-case.js";
import type { GetOrderByIdUseCase } from "../../application/get-order-by-id.use-case.js";
import type { GetOrdersByUserUseCase } from "../../application/get-orders-by-user.use-case.js";
import { Cart } from "../../domain/entities/cart.entity.js";
import {
	BuyerInfo,
	DeliveryInfo,
	type Order,
} from "../../domain/entities/order.entity.js";

export class SalesController {
	constructor(
		private readonly addToCartUseCase: AddToCartUseCase,
		private readonly checkoutUseCase: CheckoutUseCase,
		private readonly getCartUseCase: GetCartUseCase,
		private readonly getOrdersByUserUseCase: GetOrdersByUserUseCase,
		private readonly getOrderByIdUseCase: GetOrderByIdUseCase,
		private readonly cancelUserOrderUseCase: CancelUserOrderUseCase,
	) {}

	private handleError(res: Response, error: unknown, statusCode = 400) {
		const message =
			error instanceof Error ? error.message : "Error interno del servidor";
		return res.status(statusCode).json({ error: message });
	}

	private formatCartResponse(cart: Cart) {
		return {
			id: cart.id,
			userId: cart.userId,
			items: cart.items.map((item) => ({
				productId: item.productId,
				productName: item.productName,
				productImage: item.productImage,
				quantity: item.quantity,
				priceAtAddition: item.priceAtAddition,
				subtotal: item.priceAtAddition * item.quantity,
			})),
			total: cart.total,
			isEmpty: cart.isEmpty,
			hasMinimumAmount: cart.hasMinimumAmount(),
			minimumRequired: Cart.MINIMUM_ORDER_VALUE,
			createdAt: cart.createdAt,
			updatedAt: cart.updatedAt,
		};
	}

	private formatOrderResponse(order: Order) {
		return {
			id: order.id,
			userId: order.userId,
			cartId: order.cartId,
			buyer: {
				fullName: order.buyer.fullName,
				phone: order.buyer.phone,
				email: order.buyer.email,
			},
			delivery: {
				address: order.delivery.address,
				city: order.delivery.city,
				notes: order.delivery.notes,
			},
			items: order.items.map((i) => ({
				productId: i.productId,
				productName: i.productName,
				productImage: i.productImage,
				quantity: i.quantity,
				price: i.price,
				subtotal: i.price * i.quantity,
			})),
			total: order.total,
			status: order.status,
			statusHistory: order.statusHistory.map((h) => ({
				status: h.status,
				createdAt: h.createdAt,
			})),
			createdAt: order.createdAt,
			updatedAt: order.updatedAt,
			expiresAt: order.expiresAt,
			isExpired: order.isExpired(),
			canBeCancelled: order.canBeCancelled(),
		};
	}

	addToCart = async (req: Request, res: Response): Promise<Response> => {
		try {
			const userId = req.user?.userId;
			const { productId, quantity } = req.body;
			if (!userId) return res.status(401).json({ message: "No autorizado" });

			const cart = await this.addToCartUseCase.execute(
				userId,
				productId,
				Number(quantity),
			);
			return res.status(200).json({
				message: "¡Mochi añadido al carrito! 🍡",
				cart: this.formatCartResponse(cart),
			});
		} catch (error) {
			return this.handleError(res, error);
		}
	};

	getCart = async (req: Request, res: Response): Promise<Response> => {
		try {
			const userId = req.user?.userId;
			if (!userId) return res.status(401).json({ message: "No autorizado" });

			const cart = await this.getCartUseCase.execute(userId);
			return res.status(200).json(this.formatCartResponse(cart));
		} catch (error) {
			return this.handleError(res, error);
		}
	};

	checkout = async (req: Request, res: Response): Promise<Response> => {
		try {
			const userId = req.user?.userId;
			if (!userId) return res.status(401).json({ message: "No autorizado" });

			const { buyer, delivery } = req.body;

			if (!buyer?.fullName || !buyer?.phone) {
				return res.status(400).json({
					message: "Los datos del comprador son obligatorios",
				});
			}

			if (!delivery?.address || !delivery?.city) {
				return res.status(400).json({
					message: "Los datos de entrega son obligatorios",
				});
			}

			const order = await this.checkoutUseCase.execute(
				userId,
				new BuyerInfo(buyer.fullName, buyer.phone, buyer.email),
				new DeliveryInfo(delivery.address, delivery.city, delivery.notes),
			);

			return res.status(201).json({
				message:
					"¡Gracias por tu compra en Kiyomi! Tu orden ha sido procesada. 🌸",
				order: this.formatOrderResponse(order),
			});
		} catch (error: unknown) {
			if (error instanceof Error) {
				if (error.message.includes("Stock insuficiente")) {
					return this.handleError(res, error, 409);
				}
				return this.handleError(res, error, 400);
			}
			return this.handleError(res, new Error("Error inesperado"), 500);
		}
	};

	cancelOrder = async (req: Request, res: Response): Promise<Response> => {
		try {
			const userId = req.user?.userId;
			const { id } = req.params;

			if (!userId) return res.status(401).json({ message: "No autorizado" });
			if (!id)
				return res.status(400).json({ message: "ID de orden requerido" });

			await this.cancelUserOrderUseCase.execute(id, userId);

			return res.status(200).json({
				message:
					"Orden cancelada exitosamente. Los mochis han vuelto al stock. 🍡",
			});
		} catch (error) {
			const message =
				error instanceof Error ? error.message : "Error desconocido";
			return res.status(400).json({ error: message });
		}
	};

	getOrders = async (req: Request, res: Response): Promise<Response> => {
		try {
			const userId = req.user?.userId;
			if (!userId) return res.status(401).json({ message: "No autorizado" });

			const orders = await this.getOrdersByUserUseCase.execute(userId);
			return res
				.status(200)
				.json(orders.map((o) => this.formatOrderResponse(o)));
		} catch (error) {
			return this.handleError(res, error);
		}
	};

	getOrderById = async (req: Request, res: Response): Promise<Response> => {
		try {
			const userId = req.user?.userId;
			const { id } = req.params;
			if (!userId) return res.status(401).json({ message: "No autorizado" });
			if (!id) return res.status(400).json({ message: "ID requerido" });

			const order = await this.getOrderByIdUseCase.execute(id, userId);
			return res.status(200).json(this.formatOrderResponse(order));
		} catch (error) {
			return this.handleError(res, error, 404);
		}
	};
}
