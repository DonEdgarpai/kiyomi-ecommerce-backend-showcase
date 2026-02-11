import type { Request, Response } from "express";
import { env } from "../../../../shared/infrastructure/config/env.js";
import { createLogger } from "../../../../shared/infrastructure/logger/logger.js";
import type { GoogleLoginUseCase } from "../../application/google-login.usecase.js";
import type { GoogleUserPayload } from "../types/google-user.types.js";

/**
 * Controlador: GoogleLoginController
 * Finaliza el proceso de autenticación social con Google. Una vez que Passport.js
 * valida la identidad, este controlador procesa el perfil, genera la sesión
 * local de la plataforma y orqueste la redirección final hacia el cliente.
 */
export class GoogleLoginController {
	private readonly log = createLogger("GoogleLoginController");

	constructor(private readonly googleLoginUseCase: GoogleLoginUseCase) {}

	/**
	 * Maneja el callback de Google tras una autenticación exitosa.
	 * @param req - Objeto Request (espera los datos del usuario inyectados por la estrategia de Passport).
	 * @param res - Objeto Response (maneja redirecciones y configuración de cookies).
	 */
	async handle(req: Request, res: Response) {
		const requestId = req.requestId;

		try {
			// Extracción del payload de Google inyectado en el request por el middleware de Passport
			const googleData = req.user as unknown as GoogleUserPayload;

			if (!googleData) {
				this.log.warn(
					"Google Auth: Intento de callback sin datos de usuario (req.user vacío)",
					{
						requestId,
						action: "GOOGLE_CALLBACK_EMPTY",
					},
				);
				return res.redirect(`${env.FRONTEND_URL}/login?error=no_google_data`);
			}

			this.log.info("Google Auth: Procesando inicio de sesión", {
				requestId,
				email: googleData.email,
			});
			// Ejecución de la lógica de negocio para registrar o loguear al usuario social
			const { accessToken, refreshToken } =
				await this.googleLoginUseCase.execute(
					{
						email: googleData.email,
						providerId: googleData.providerId,
						name: googleData.name,
						avatarUrl: googleData.avatarUrl,
					},
					req.ip || "unknown",
					req.headers["user-agent"] || "unknown",
				);

			/**
			 * Configuración de persistencia de sesión:
			 * Se establece el Refresh Token en una cookie segura (HttpOnly) para prevenir
			 * ataques XSS y asegurar la renovación silenciosa de tokens.
			 */
			res.cookie("refreshToken", refreshToken, {
				httpOnly: true,
				secure: env.NODE_ENV === "production",
				sameSite: "none",
				path: "/",
				maxAge: 7 * 24 * 60 * 60 * 1000, // Duración de 7 días
			});

			this.log.debug(
				"Google Auth: Sesión creada exitosamente, redirigiendo al frontend",
				{
					requestId,
					email: googleData.email,
				},
			);
			/**
			 * Finalización del flujo OAuth:
			 * Debido a que este endpoint es llamado por una redirección del navegador,
			 * el Access Token se envía como parámetro de consulta a una ruta de callback
			 * en el frontend para que sea capturado y almacenado en memoria.
			 */
			return res.redirect(
				`${env.FRONTEND_URL}/auth/callback?token=${accessToken}`,
			);
		} catch (error) {
			// Captura de errores críticos durante la sincronización de la cuenta o generación de sesión
			//para saber si falló el UseCase o la base de datos
			this.log.error(
				"Google Auth Failure: Error crítico en el flujo social",
				error as Error,
				{
					requestId,
					path: req.path,
				},
			);

			return res.redirect(`${env.FRONTEND_URL}/login?error=server_error`);
		}
	}
}
