import { randomUUID } from "node:crypto";

/**
 * Entidad: CartItem
 * Representa una línea de producto dentro del carrito.
 * Actúa como un snapshot inmutable del precio en el momento de la adición.
 */

export class CartItem {
	constructor(
		private readonly _productId: string,
		private _quantity: number,
		private readonly _priceAtAddition: number,
		private readonly _productName: string,
		private readonly _productImage?: string,
	) {
		if (this._priceAtAddition < 0) {
			throw new Error("El precio no puede ser negativo");
		}
	}

	// Getters para acceso controlado
	get productId(): string {
		return this._productId;
	}
	get quantity(): number {
		return this._quantity;
	}
	get priceAtAddition(): number {
		return this._priceAtAddition;
	}
	get productName(): string {
		return this._productName;
	}
	get productImage(): string {
		return this._productImage ?? "";
	}

	public updateQuantity(newQuantity: number): void {
		this._quantity = newQuantity;
	}
}

export class Cart {
	public static readonly MINIMUM_ORDER_VALUE = 20000;

	constructor(
		public readonly id: string,
		public readonly userId: string,
		private _items: CartItem[],
		public readonly createdAt: Date,
		private _updatedAt: Date,
	) {}

	get updatedAt(): Date {
		return this._updatedAt;
	}
	get items(): CartItem[] {
		return [...this._items];
	}
	get isEmpty(): boolean {
		return this._items.length === 0;
	}

	static create(userId: string): Cart {
		const now = new Date();
		return new Cart(randomUUID(), userId, [], now, now);
	}

	public addItem(
		productId: string,
		price: number,
		quantity: number,
		name: string,
		image?: string,
	): void {
		const existingItem = this._items.find((i) => i.productId === productId);

		if (existingItem) {
			const newQuantity = existingItem.quantity + quantity;

			if (newQuantity <= 0) {
				this.removeItem(productId);
			} else {
				existingItem.updateQuantity(newQuantity);
			}
		} else {
			if (quantity > 0) {
				this._items.push(new CartItem(productId, quantity, price, name, image));
			}
		}
		this.markAsUpdated();
	}

	public removeItem(productId: string): void {
		this._items = this._items.filter((i) => i.productId !== productId);
		this.markAsUpdated();
	}

	public clear(): void {
		this._items = [];
		this.markAsUpdated();
	}

	/**
	 * Validación para el proceso de Checkout.
	 * Centraliza las restricciones que impiden que un carrito se convierta en orden.
	 */
	public validateForCheckout(): void {
		if (this.isEmpty) {
			throw new Error("No puedes proceder al pago con el carrito vacío.");
		}

		if (!this.hasMinimumAmount()) {
			throw new Error(
				`La compra mínima debe ser de $${Cart.MINIMUM_ORDER_VALUE.toLocaleString()} COP para procesar el pedido.`,
			);
		}
	}

	get total(): number {
		return this._items.reduce(
			(sum, item) => sum + item.priceAtAddition * item.quantity,
			0,
		);
	}

	public hasMinimumAmount(): boolean {
		return this.total >= Cart.MINIMUM_ORDER_VALUE;
	}

	private markAsUpdated(): void {
		this._updatedAt = new Date();
	}
}
