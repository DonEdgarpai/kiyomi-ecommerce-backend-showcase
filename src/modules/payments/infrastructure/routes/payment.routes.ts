import { Router } from "express";
import type { AuthMiddleware } from "../../../../shared/infrastructure/http/middlewares/auth.middleware.js";
import { paymentLimiter } from "../../../../shared/infrastructure/http/middlewares/wompi-limit.mddleware.js";
import type { PaymentController } from "../controllers/payment.controller.js";

/**
 * Router: PaymentRoutes
 * Define los puntos de entrada para la gestión de pagos.
 */
export function setupPaymentRoutes(
	controller: PaymentController,
	authMiddleware: AuthMiddleware,
): Router {
	const router = Router();

	/**
	 * Ruta: Obtener Configuración de Pago (Checkout)
	 * [GET] /config/:orderId
	 * * Seguridad:
	 * 1. authMiddleware: Valida sesión.
	 * 2. paymentLimiter: Evita ráfagas de creación de firmas (DDoS/Fuerza bruta).
	 */
	router.get(
		"/config/:orderId",
		authMiddleware.handle,
		paymentLimiter,
		controller.getWompiConfig,
	);

	/**
	 * Ruta: Webhook de Wompi
	 * [POST] /webhook
	 * * Seguridad:
	 * No lleva authMiddleware (Wompi no envía JWT).
	 * La seguridad es interna: El controlador valida la firma (HMAC) y hace Double-Check.
	 */
	router.post("/webhook", controller.handleWebhook);

	return router;
}
