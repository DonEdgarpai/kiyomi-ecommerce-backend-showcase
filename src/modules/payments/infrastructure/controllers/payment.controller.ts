import type { Request, Response } from "express";
import { createLogger } from "../../../../shared/infrastructure/logger/logger.js";
import { GetPaymentConfigUseCase } from "../../application/get-payment-config.use-case.js";
import { ProcessWebhookUseCase } from "../../application/process-webhook.use-case.js";

/**
 * Interface Adapter: PaymentController
 * Orquestador de pagos. Gestiona la configuración del widget y el procesamiento de Webhooks.
 */
export class PaymentController {
	private readonly log = createLogger("PaymentController");

	constructor(
		private readonly getPaymentConfigUseCase: GetPaymentConfigUseCase,
		private readonly processWebhookUseCase: ProcessWebhookUseCase,
	) {}

	/**
	 * Genera la firma y configuración para el widget de Wompi.
	 */
	getWompiConfig = async (req: Request, res: Response) => {
		const requestId = req.requestId;
		const { orderId } = req.params; // Extraído de la URL
		const userId = req.user?.userId;

		try {
			// 1. Validaciones de entrada críticas
			if (!userId) {
				this.log.warn("WompiConfig: Usuario no identificado en el token", {
					requestId,
					orderId,
				});
				return res
					.status(401)
					.json({ message: "Sesión no válida o expirada." });
			}

			if (!orderId || orderId === "undefined" || orderId === ":orderId") {
				this.log.error(
					"WompiConfig: ID de orden inválido o ausente",
					new Error("Invalid orderId"),
					{ requestId },
				);
				return res
					.status(400)
					.json({ message: "El ID de la orden es inválido." });
			}

			// 2. Ejecución del caso de uso
			const config = await this.getPaymentConfigUseCase.execute(
				orderId,
				userId,
			);

			this.log.info("WompiConfig: Firma generada exitosamente", {
				requestId,
				orderId,
				userId,
			});

			return res.status(200).json(config);
		} catch (error) {
			const err = error as Error;
			this.log.error("WompiConfig: Error generando configuración", err, {
				requestId,
				orderId,
			});

			// Manejo de errores específicos de dominio (ej: orden no pertenece al usuario)
			const status =
				err.message.includes("autorizado") || err.message.includes("pertenece")
					? 403
					: 400;

			return res.status(status).json({
				message: err.message || "Error al preparar el pago.",
			});
		}
	};

	/**
	 * Endpoint de Webhook para recibir notificaciones asíncronas de Wompi.
	 */
	handleWebhook = async (req: Request, res: Response) => {
		const requestId = req.requestId;
		// Intentamos extraer la referencia de forma segura para los logs
		const orderReference = req.body?.data?.transaction?.reference ?? "UNKNOWN";

		try {
			this.log.info("Webhook Recibido: Iniciando procesamiento", {
				requestId,
				orderReference,
			});

			// Ejecutamos la lógica de validación y actualización (incluye Doble-Check y Firma)
			await this.processWebhookUseCase.execute(req.body);

			/**
			 * RESPUESTA EXITOSA:
			 * Siempre 200 para confirmar a Wompi que el mensaje fue recibido y procesado.
			 */
			return res.status(200).json({ status: "success", orderReference });
		} catch (error) {
			const err = error as Error;

			// Log detallado para auditoría en caso de fallo
			this.log.error(
				"Webhook Error: Fallo en el procesamiento de la notificación",
				err,
				{
					requestId,
					orderReference,
					payload: JSON.stringify(req.body).substring(0, 500), // Evitamos logs gigantescos
				},
			);

			/**
			 * CASO 1: Error de Firma/Seguridad
			 * Retornamos 401. Esto indica a Wompi que la autenticación falló.
			 * Es útil para detectar ataques de suplantación.
			 */
			if (err.message.includes("Firma") || err.message.includes("Signature")) {
				return res.status(401).json({ error: "Unauthorized" });
			}

			/**
			 * CASO 2: Error de Lógica o Base de Datos
			 * Retornamos 200 aunque haya fallado internamente.
			 */
			return res.status(200).json({
				status: "logged_with_error",
				message: "Notification acknowledged but could not be updated",
			});
		}
	};
}
