import type { Request, Response } from "express";
import { createLogger } from "../../../../shared/infrastructure/logger/logger.js";
import type { LogoutUseCase } from "../../application/logout.usecase.js";
/**
 * Controlador: LogoutController
 * Gestiona la terminación de la sesión actual del usuario. Su objetivo es
 * invalidar el token de refresco en el servidor y asegurar que el cliente
 * elimine las credenciales almacenadas en las cookies.
 */
export class LogoutController {
	private readonly log = createLogger("LogoutController");

	constructor(private readonly logoutUseCase: LogoutUseCase) {}

	/**
	 * Maneja la petición HTTP para cerrar la sesión actual.
	 * Este método es idempotente: garantiza que el cliente quede limpio de cookies
	 * independientemente del estado del token en el servidor.
	 * @param req - Objeto Request de Express.
	 * @param res - Objeto Response de Express.
	 * @returns 204 No Content.
	 */
	async handle(req: Request, res: Response) {
		const requestId = req.requestId;

		// Desarrollo: Solo logueamos la presencia del token, nunca el valor real por seguridad
		this.log.debug("Logout: Petición recibida", {
			requestId,
			hasToken: !!req.cookies?.refreshToken,
		});

		const refreshToken = req.cookies?.refreshToken;

		// Si no hay token, simplemente limpiamos la cookie local y retornamos éxito
		if (!refreshToken) {
			res.clearCookie("refreshToken");
			return res.status(204).send();
		}

		try {
			/**
			 * Intento de invalidación del token en la base de datos.
			 * Se revoca la sesión para que el token no pueda ser reutilizado.
			 */
			await this.logoutUseCase.execute(refreshToken);
		} catch (error) {
			/**
			 * No exponemos errores de seguridad:
			 * Si el token es inválido, no damos pistas al cliente.
			 */
			// error internamente como advertencia para auditoría
			this.log.warn("Logout: Fallo silencioso en la revocación del token", {
				requestId,
				error: error as Error,
			});
		}

		/**
		 * Limpieza definitiva de la cookie de sesión.
		 * Se utilizan los mismos atributos de configuración para asegurar el borrado.
		 */
		res.clearCookie("refreshToken", {
			httpOnly: true,
			sameSite: "none",
			secure: process.env.NODE_ENV === "production",
			path: "/",
		});

		return res.status(204).send();
	}
}
