/**
 * Interface: PaymentOrderInfo
 * Define el DTO de lectura para el proceso de pago.
 * Contiene los datos mínimos necesarios para validar y firmar una transacción.
 */
export interface PaymentOrderInfo {
	id: string;
	total: number;
	userId: string;
	status: string;
	expiresAt: Date;
}

/**
 * Interface: IPaymentProviderRepository
 * Actúa como un contrato de infraestructura para desacoplar el módulo de Pagos
 * del módulo de Órdenes. Permite que el sistema de pagos sea agnóstico a
 * cómo se almacenan las órdenes.
 */
export interface IPaymentProviderRepository {
	/**
	 * Recupera la información básica de una orden para procesar su pago.
	 * @param orderId - Identificador único de la orden.
	 * @returns Promesa con la información esencial de la orden.
	 */
	getOrderData(orderId: string): Promise<PaymentOrderInfo>;

	/**
	 * Actualiza el estado de la orden basándose en el resultado de la pasarela.
	 * @param orderId - Identificador de la orden.
	 * @param status - Nuevo estado final ("PAID" | "DECLINED" | "CANCELLED").
	 * @param transactionId - ID de referencia provisto por Wompi para auditoría.
	 */
	updateOrderStatus(
		orderId: string,
		status: "PAID" | "DECLINED" | "CANCELLED",
		transactionId: string,
	): Promise<void>;
}
