import { Router } from "express";
import passport from "passport";
import {
	authRateLimiter,
	passwordResetRateLimiter,
} from "../../../../shared/infrastructure/http/middlewares/rate-limit.middleware.js";
import {
	authMiddleware,
	changePasswordController,
	closeSessionController,
	forgotPasswordController,
	getMeController,
	googleLoginController,
	listSessionsController,
	loginUserController,
	logoutAllController,
	logoutController,
	refreshTokenController,
	registerUserController,
	resendVerificationController,
	resetPasswordController,
	verifyEmailController,
} from "../auth.container.js";

/**
 * Enrutador de Autenticación: AuthRouter.Integra mecanismos de protección
 * contra ataques de fuerza bruta y control de acceso.
 */
const router: Router = Router();

// --- RUTAS DE REGISTRO Y ACCESO ---
// Protegidas con 'authRateLimiter' para prevenir ataques de fuerza bruta y diccionarios.

/**
 * POST /register: Registro de nuevos usuarios.
 */
router.post("/register", authRateLimiter, (req, res) =>
	registerUserController.handle(req, res),
);

/**
 * POST /login: Autenticación inicial y emisión de tokens.
 */
router.post("/login", authRateLimiter, (req, res) =>
	loginUserController.handle(req, res),
);

// --- RECUPERACIÓN DE CREDENCIALES ---
// Implementan políticas estrictas de limitación para evitar abuso de servicios de mensajería.

/**
 * POST /forgot-password: Solicitud de restablecimiento vía email.
 */
router.post("/forgot-password", passwordResetRateLimiter, (req, res) =>
	forgotPasswordController.handle(req, res),
);

/**
 * POST /reset-password: Consumo del token y actualización de contraseña.
 */
router.post("/reset-password", authRateLimiter, (req, res) =>
	resetPasswordController.handle(req, res),
);

// --- GESTIÓN DE SESIONES Y TOKENS ---

/**
 * POST /refresh: Intercambio de Refresh Token para renovación de Access Token.
 */
router.post(
	"/refresh",
	refreshTokenController.handle.bind(refreshTokenController),
);

/**
 * POST /logout: Cierre de la sesión actual y limpieza de cookies.
 */
router.post("/logout", logoutController.handle.bind(logoutController));

/**
 * POST /logout-all: Revocación masiva de todas las sesiones activas del usuario.
 * Requiere autenticación previa.
 */
router.post(
	"/logout-all",
	authMiddleware.handle.bind(authMiddleware),
	(req, res) => logoutAllController.handle(req, res),
);

// --- AUDITORÍA DE DISPOSITIVOS ---

/**
 * GET /sessions: Listado de dispositivos con sesiones activas.
 */
router.get(
	"/sessions",
	authMiddleware.handle.bind(authMiddleware),
	listSessionsController.handle.bind(listSessionsController),
);

/**
 * DELETE /sessions/:sessionId: Cierre remoto de una sesión específica.
 */
router.delete(
	"/sessions/:sessionId",
	authMiddleware.handle.bind(authMiddleware),
	closeSessionController.handle.bind(closeSessionController),
);

// --- PERFIL Y SEGURIDAD DEL USUARIO ---

/**
 * POST /change-password: Cambio de contraseña para usuarios autenticados.
 */
router.post(
	"/change-password",
	authMiddleware.handle.bind(authMiddleware),
	changePasswordController.handle.bind(changePasswordController),
);

/**
 * GET /me: Obtención de la información del perfil del usuario actual.
 */
router.get("/me", authMiddleware.handle.bind(authMiddleware), (req, res) =>
	getMeController.handle(req, res),
);

// --- VERIFICACIÓN DE IDENTIDAD ---

/**
 * GET /verify: Confirmación de correo electrónico mediante token.
 */
router.get("/verify", (req, res) => verifyEmailController.handle(req, res));

/**
 * POST /resend-verification: Reemisión del token de activación de cuenta.
 */
router.post("/resend-verification", (req, res) =>
	resendVerificationController.handle(req, res),
);

// --- AUTENTICACIÓN FEDERADA (OAUTH2 GOOGLE) ---

/**
 * GET /google: Inicio del flujo de autenticación con Google.
 */
router.get(
	"/google",
	passport.authenticate("google", {
		scope: ["profile", "email"],
		session: false,
	}),
);

/**
 * GET /google/callback: Punto de retorno tras la autorización de Google.
 */
router.get(
	"/google/callback",
	passport.authenticate("google", {
		failureRedirect: "/login",
		session: false,
	}),
	(req, res) => googleLoginController.handle(req, res),
);

export default router;
