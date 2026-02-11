import { randomUUID } from "node:crypto";
import { Cart } from "./cart.entity.js";

export type OrderStatus =
	| "PENDING"
	| "PAID"
	| "SHIPPED"
	| "CANCELLED"
	| "DECLINED";

export class OrderStatusEntry {
	constructor(
		public readonly status: OrderStatus,
		public readonly createdAt: Date = new Date(),
	) {
		Object.freeze(this);
	}
}

export class BuyerInfo {
	constructor(
		public readonly fullName: string,
		public readonly phone: string,
		public readonly email?: string,
	) {
		if (!fullName.trim()) throw new Error("Nombre del comprador requerido");
		if (!phone.trim()) throw new Error("Teléfono requerido");
	}
}

export class DeliveryInfo {
	constructor(
		public readonly address: string,
		public readonly city: string,
		public readonly notes?: string,
	) {
		if (!address.trim()) throw new Error("Dirección requerida");
		if (!city.trim()) throw new Error("Ciudad requerida");
	}
}

export class OrderItem {
	constructor(
		public readonly productId: string,
		public readonly productName: string,
		public readonly productImage: string,
		public readonly quantity: number,
		public readonly price: number,
	) {
		if (quantity <= 0) throw new Error("Quantity must be positive");
		if (price < 0) throw new Error("Price cannot be negative");
		Object.freeze(this);
	}
}

export interface ProductOrderData {
	productId: string;
	name: string;
	image: string;
}

export class Order {
	private _statusHistory: OrderStatusEntry[];
	private readonly _items: OrderItem[];
	private _recoveryEmailSent: boolean;

	constructor(
		public readonly id: string,
		public readonly userId: string,
		public readonly cartId: string,
		items: OrderItem[],
		public readonly total: number,
		private _status: OrderStatus,
		public readonly createdAt: Date,
		private _updatedAt: Date,
		public readonly expiresAt: Date,
		public readonly buyer: BuyerInfo,
		public readonly delivery: DeliveryInfo,
		statusHistory: OrderStatusEntry[] = [],
		recoveryEmailSent: boolean = false,
	) {
		this._items = [...items];
		this._statusHistory = [...statusHistory];
		this._recoveryEmailSent = recoveryEmailSent;
	}

	get status(): OrderStatus {
		return this._status;
	}
	get updatedAt(): Date {
		return this._updatedAt;
	}
	get items(): OrderItem[] {
		return [...this._items];
	}
	get statusHistory(): OrderStatusEntry[] {
		return [...this._statusHistory];
	}
	get recoveryEmailSent(): boolean {
		return this._recoveryEmailSent;
	}

	public markAsRecoveryEmailSent(): void {
		this._recoveryEmailSent = true;
		this._updatedAt = new Date();
	}

	public isExpired(): boolean {
		return this._status === "PENDING" && new Date() > this.expiresAt;
	}

	public canBeCancelled(): boolean {
		return this._status === "PENDING";
	}

	static createFromCart(
		cart: Cart,
		products: ProductOrderData[],
		buyer: BuyerInfo,
		delivery: DeliveryInfo,
		expirationMinutes: number = 120,
	): Order {
		if (cart.isEmpty) {
			throw new Error("No se puede crear una orden desde un carrito vacío");
		}

		if (!cart.hasMinimumAmount()) {
			throw new Error(
				`La compra mínima debe ser de $${Cart.MINIMUM_ORDER_VALUE} COP para ser procesada.`,
			);
		}

		const orderItems = cart.items.map((cartItem) => {
			const product = products.find((p) => p.productId === cartItem.productId);
			if (!product)
				throw new Error(
					`Snapshot faltante para producto: ${cartItem.productId}`,
				);

			return new OrderItem(
				cartItem.productId,
				product.name,
				product.image,
				cartItem.quantity,
				cartItem.priceAtAddition,
			);
		});

		const now = new Date();
		const expiresAt = new Date(now.getTime() + expirationMinutes * 60000);

		return new Order(
			randomUUID(),
			cart.userId,
			cart.id,
			orderItems,
			cart.total,
			"PENDING",
			now,
			now,
			expiresAt,
			buyer,
			delivery,
			[new OrderStatusEntry("PENDING", now)],
			false,
		);
	}

	public changeStatus(newStatus: OrderStatus): void {
		if (this._status === "CANCELLED" || this._status === "SHIPPED") {
			throw new Error(
				`No se puede cambiar el estado de una orden ${this._status}`,
			);
		}
		if (this._status === newStatus) return;
		this._status = newStatus;
		this._updatedAt = new Date();
		this._statusHistory.push(new OrderStatusEntry(newStatus, this._updatedAt));
	}
}
