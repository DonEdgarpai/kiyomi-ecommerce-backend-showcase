import type { Request, Response } from "express";
import { createLogger } from "../../../../shared/infrastructure/logger/logger.js";
import type { RefreshTokenUseCase } from "../../application/refresh-token.usecase.js";
/**
 * Controlador: RefreshTokenController
 * Gestiona la renovación de los tokens de acceso. Utiliza el Refresh Token almacenado
 * en una cookie segura para generar un nuevo par de tokens, permitiendo la extensión
 * de la sesión de forma transparente para el usuario.
 */
export class RefreshTokenController {
	private readonly log = createLogger("RefreshTokenController");
	constructor(private readonly refreshTokenUseCase: RefreshTokenUseCase) {}

	/**
	 * Maneja la petición HTTP para refrescar la sesión.
	 * Implementa la lógica de rotación de tokens para invalidar el token anterior
	 * y entregar uno nuevo, aumentando la seguridad ante posibles robos de sesión.
	 * @param req - Objeto Request de Express (extrae el refreshToken de las cookies).
	 * @param res - Objeto Response de Express.
	 * @returns 200 OK con el nuevo accessToken y la cookie del nuevo refreshToken actualizada.
	 */
	async handle(req: Request, res: Response) {
		const requestId = req.requestId;
		const refreshToken = req.cookies?.refreshToken;

		// Validación de presencia del token de refresco en la petición
		if (!refreshToken) {
			this.log.debug("Intento de refresco sin cookie presente", { requestId });
			return res.status(401).json({
				message: "Refresh token missing",
			});
		}

		try {
			/**
			 * Ejecución del caso de uso de refresco.
			 * El resultado incluye un nuevo Access Token y un nuevo Refresh Token (Rotación).
			 */
			const result = await this.refreshTokenUseCase.execute(refreshToken);

			/**
			 * Actualización de la Cookie de Sesión (ROTACIÓN):
			 * Se invalida la cookie anterior y se establece la nueva con el Refresh Token rotado.
			 * Se mantienen las políticas de seguridad (HttpOnly, Secure, SameSite).
			 */
			res.cookie("refreshToken", result.refreshToken, {
				httpOnly: true,
				secure: process.env.NODE_ENV === "production",
				sameSite: "none",
				path: "/",
				maxAge: 1000 * 60 * 60 * 24 * 7, // Persistencia de 7 días
			});

			// Retorno del nuevo token de acceso de corta duración
			return res.status(200).json({
				accessToken: result.accessToken,
			});
		} catch (error) {
			/**
			 * Manejo de errores en la renovación.
			 * Si el refresh token es inválido, ha expirado o ya fue usado, se deniega el acceso.
			 */

			// Registro crítico del error para monitoreo de seguridad y depuración
			this.log.warn("Fallo en la renovación de token", {
				requestId,
				error: error as Error,
			});

			const message =
				error instanceof Error ? error.message : "Invalid refresh token";
			return res.status(401).json({ message });
		}
	}
}
