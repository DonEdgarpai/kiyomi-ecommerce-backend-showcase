import type { Cart } from "../entities/cart.entity.js";
import type { Order } from "../entities/order.entity.js";

/**
 * Interface: ISalesRepository
 * Contrato de persistencia para el dominio de Ventas.
 * Define las operaciones necesarias para el ciclo de vida de Carritos y Órdenes.
 */
export interface ISalesRepository {
	// --- Gestión de Carrito ---

	findCartByUserId(userId: string): Promise<Cart | null>;

	/**
	 * Persiste el carrito actual. Se usa Readonly para asegurar que el repo
	 * no modifique la entidad durante el proceso de guardado.
	 */
	saveCart(cart: Readonly<Cart>): Promise<void>;

	/**
	 * Elimina el carrito tras un checkout exitoso.
	 * El parámetro 'tx' permite inyectar el EntityManager de TypeORM u otro runner
	 * para asegurar que el carrito solo se borre si la orden se guarda correctamente.
	 */
	deleteCart(cartId: string, tx?: unknown): Promise<void>;

	// --- Gestión de Órdenes ---

	/**
	 * Persiste una orden nueva o una actualización de estado.
	 */
	saveOrder(order: Readonly<Order>, tx?: unknown): Promise<void>;

	findOrderById(orderId: string): Promise<Order | null>;

	/**
	 * Recupera el historial. Retorna ReadonlyArray para evitar manipulaciones
	 * en la capa de aplicación o presentación.
	 */
	findOrdersByUserId(userId: string): Promise<ReadonlyArray<Order>>;

	/**
	 * Identifica órdenes que han bloqueado stock pero cuyo tiempo de pago expiró.
	 */
	findExpiredOrders(): Promise<ReadonlyArray<Order>>;

	/**
	 *  Operación de Marketing
	 */
	findOrdersForRecovery(
		olderThanMinutes: number,
	): Promise<ReadonlyArray<Order>>;

	/**
	 * Acción explícita de cancelación (vía usuario o sistema).
	 */
	cancelOrderById(orderId: string): Promise<void>;
}
