import { env } from "../../../shared/infrastructure/config/env.js";
import type { IPaymentProviderRepository } from "../domain/repositories/payment-provider.repository.js";
import { WompiService } from "../infrastructure/services/wompi.service.js";

/**
 * Caso de Uso: GetPaymentConfigUseCase
 * Prepara la configuración necesaria para iniciar un pago seguro con Wompi.
 * Centraliza la lógica de validación de órdenes y la generación de firmas de integridad.
 */
export class GetPaymentConfigUseCase {
	constructor(
		private readonly paymentProvider: IPaymentProviderRepository,
		private readonly wompiService: WompiService,
	) {}

	/**
	 * Ejecuta la preparación del pago.
	 * @param orderId - ID de la orden a pagar.
	 * @param userId - ID del usuario intentando realizar el pago (para validación).
	 */
	async execute(orderId: string, userId: string) {
		// 1. Obtener datos de la orden a través del puente (Repository Pattern)
		const order = await this.paymentProvider.getOrderData(orderId);

		// 2. Validaciones de Regla de Negocio y Seguridad
		if (order.userId !== userId)
			throw new Error("No autorizado para pagar esta orden");

		if (order.status !== "PENDING")
			throw new Error("La orden ya no está en estado pendiente");

		if (new Date() > order.expiresAt) throw new Error("La orden ha expirado");

		// 3. Preparación técnica para la pasarela
		const amountInCents = Math.round(order.total * 100);
		const expirationTime = order.expiresAt.toISOString();

		/**
		 * 4. Generación de Firma de Integridad:
		 * Crucial para evitar fraudes donde el usuario modifica el precio en el cliente.
		 * Wompi rechazará el pago si la firma no coincide con los datos enviados.
		 */
		const signature = this.wompiService.generateSignature(
			order.id,
			amountInCents,
			expirationTime,
		);

		return {
			publicKey: env.WOMPI_PUBLIC_KEY,
			currency: "COP",
			amountInCents,
			reference: order.id,
			signature,
			expirationTime,
			redirectUrl: env.WOMPI_REDIRECT_URL,
		};
	}
}
