import { rateLimit } from "express-rate-limit";

// Regla para Login y Registro
// Si fallan muchas veces, bloqueamos para evitar ataques de fuerza bruta.
export const authRateLimiter = rateLimit({
	windowMs: 15 * 60 * 1000, // Ventana de tiempo: 15 minutos
	limit: 5, // Permitimos solo 5 peticiones por IP en esos 15 min
	message: {
		code: "TOO_MANY_AUTH_REQUESTS",
		message:
			"Has intentado demasiadas veces. Por seguridad, espera 15 minutos.",
	},
	standardHeaders: true,
	legacyHeaders: false,
});

// Regla para Forgot Password
// Muy estricta para evitar que alguien use tu servidor para mandar SPAM de correos.
export const passwordResetRateLimiter = rateLimit({
	windowMs: 60 * 60 * 1000, // Ventana de tiempo: 1 hora
	limit: 3, // Solo 3 solicitudes de recuperación por hora
	message: {
		code: "TOO_MANY_RESET_REQUESTS",
		message:
			"Demasiadas solicitudes de recuperación. Intenta de nuevo en una hora.",
	},
	standardHeaders: true,
	legacyHeaders: false,
});
