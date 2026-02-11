import type { Request, Response } from "express";
import type { CloseSessionUseCase } from "../../application/close-session.usecase.js";

/**
 * Controlador: CloseSessionController
 * Gestiona la terminación de sesiones activas de los usuarios. Permite invalidar
 * un refresh token específico para cerrar el acceso en un dispositivo determinado.
 */
export class CloseSessionController {
	constructor(private readonly closeSessionUseCase: CloseSessionUseCase) {}

	/**
	 * Maneja la petición HTTP para cerrar una sesión específica.
	 * @param req - Objeto Request de Express (espera el ID de sesión en los parámetros).
	 * @param res - Objeto Response de Express.
	 * @returns 204 No Content en éxito, o un error 403/401 si falla la autorización.
	 */
	async handle(req: Request, res: Response) {
		// Validación de la identidad del usuario autenticado vía middleware
		if (!req.user) {
			return res.status(401).json({ message: "Unauthorized" });
		}

		const { userId } = req.user;
		const sessionId = req.params.sessionId;

		// Validación de presencia del parámetro de ruta obligatorio
		if (!sessionId) {
			return res.status(400).json({
				message: "Session id is required",
			});
		}

		try {
			// Delegación de la lógica de negocio para invalidar la sesión
			await this.closeSessionUseCase.execute(userId, sessionId);

			// Se utiliza 204 para indicar que la acción fue procesada correctamente sin retorno de datos
			return res.status(204).send();
		} catch (error) {
			// Manejo de excepciones de autorización (ej. la sesión no pertenece al usuario)
			return res.status(403).json({
				message: (error as Error).message,
			});
		}
	}
}
