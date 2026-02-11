import type { Request, Response } from "express";
import type { ChangePasswordUseCase } from "../../application/change-password.usecase.js";

/**
 * Controlador: ChangePasswordController
 * Actúa como un adaptador de entrada para la funcionalidad de actualización de contraseña.
 * Se encarga de extraer las credenciales del cuerpo de la petición, validar la
 * sesión del usuario y mapear los resultados del caso de uso a respuestas HTTP.
 */
export class ChangePasswordController {
	constructor(private readonly changePasswordUseCase: ChangePasswordUseCase) {}

	/**
	 * Maneja la petición HTTP para cambiar la contraseña de un usuario.
	 * @param req - Objeto Request de Express (espera datos del usuario vía middleware de auth).
	 * @param res - Objeto Response de Express.
	 * @returns 204 No Content en caso de éxito, o un error estructurado en JSON.
	 */
	async handle(req: Request, res: Response) {
		// Verificación de integridad de la sesión (inyectada por AuthMiddleware)
		if (!req.user) {
			return res.status(401).json({ message: "Unauthorized" });
		}

		const { currentPassword, newPassword } = req.body;

		// Validación de campos obligatorios en el cuerpo de la petición
		if (!currentPassword || !newPassword) {
			return res.status(400).json({
				message: "currentPassword and newPassword are required",
			});
		}

		try {
			// Ejecución de la lógica de cambio de contraseña a través del Caso de Uso
			await this.changePasswordUseCase.execute(
				req.user.userId,
				currentPassword,
				newPassword,
			);

			// Respuesta exitosa: Se retorna 204 No Content siguiendo estándares REST
			return res.status(204).send();
		} catch (error) {
			/**
			 * Mapeo de Errores de Dominio a códigos de estado HTTP
			 * Categoriza los errores para proporcionar feedback específico al cliente.
			 */
			const errorMessage = (error as Error).message;

			// Caso: El usuario intentó cambiar contraseña en una cuenta vinculada a proveedor social (OAuth)
			if (errorMessage === "SOCIAL_AUTH_USER_CANNOT_CHANGE_PASSWORD") {
				return res.status(400).json({
					message:
						"Las cuentas vinculadas a Google deben gestionar su contraseña desde Google.",
				});
			}

			// Caso: Error de autenticación por contraseña actual inválida o error de lógica de negocio
			const statusCode =
				errorMessage === "Invalid current password" ? 401 : 400;

			return res.status(statusCode).json({
				message: errorMessage,
			});
		}
	}
}
