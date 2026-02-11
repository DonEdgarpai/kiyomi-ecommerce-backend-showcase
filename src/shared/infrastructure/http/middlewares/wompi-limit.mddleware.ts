import rateLimit from "express-rate-limit";

/**
 * Limitador General: Para proteger toda la APP de abusos básicos.
 */
export const generalLimiter = rateLimit({
	windowMs: 15 * 60 * 1000, // 15 minutos
	max: 100, // Cada IP puede hacer 100 peticiones por ventana
	message: { message: "Demasiadas peticiones, intenta más tarde." },
	standardHeaders: true,
	legacyHeaders: false,
});

/**
 * Limitador de Pagos: Mucho más estricto.
 * Nadie debería intentar generar 50 firmas de pago en 1 minuto.
 */
export const paymentLimiter = rateLimit({
	windowMs: 1 * 60 * 1000, // 1 minuto
	max: 5, // Máximo 5 intentos por minuto por IP
	message: {
		message:
			"Has intentado generar demasiados pagos. Por seguridad, espera un minuto.",
	},
	standardHeaders: true,
	legacyHeaders: false,
});
