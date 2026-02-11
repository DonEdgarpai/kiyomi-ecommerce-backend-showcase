import type { Request, Response } from "express";
import type { ListSessionsUseCase } from "../../application/list-sessions.usecase.js";

/**
 * Controlador: ListSessionsController
 * Permite a los usuarios consultar su historial de sesiones activas.
 * Es fundamental para proporcionar funciones de seguridad donde el usuario
 * puede visualizar y auditar los dispositivos que tienen acceso a su cuenta.
 */
export class ListSessionsController {
	constructor(private readonly listSessionsUseCase: ListSessionsUseCase) {}

	/**
	 * Maneja la petición HTTP para listar las sesiones del usuario.
	 * @param req - Objeto Request de Express (requiere autenticación previa).
	 * @param res - Objeto Response de Express.
	 * @returns Lista de sesiones activas en formato JSON o error 401 si no hay credenciales.
	 */
	async handle(req: Request, res: Response) {
		// Verificación de seguridad: El usuario debe estar autenticado vía middleware
		if (!req.user) {
			return res.status(401).json({ message: "Unauthorized" });
		}

		// Extracción del Refresh Token desde las cookies para identificar la sesión actual
		const refreshToken = req.cookies?.refreshToken;

		// Validación de presencia del token de refresco para proceder con la consulta
		if (!refreshToken) {
			return res.status(401).json({
				message: "Refresh token missing",
			});
		}

		/**
		 * Ejecución del caso de uso para recuperar las sesiones.
		 * Se pasa el refreshToken para que el caso de uso pueda marcar cuál
		 * de las sesiones devueltas corresponde al dispositivo actual.
		 */
		const sessions = await this.listSessionsUseCase.execute(
			req.user.userId,
			refreshToken,
		);

		// Retorno de la colección de sesiones activas
		return res.json(sessions);
	}
}
