import type { Request, Response } from "express";
import type { ResetPasswordUseCase } from "../../application/reset-password.usecase.js";

/**
 * Controlador: ResetPasswordController
 * Finaliza el flujo de recuperación de cuenta permitiendo al usuario establecer
 * una nueva contraseña mediante el uso de un token de seguridad previamente validado.
 */
export class ResetPasswordController {
	constructor(private readonly useCase: ResetPasswordUseCase) {}

	/**
	 * Maneja la petición HTTP para el cambio de contraseña por olvido.
	 * @param req - Objeto Request de Express (espera 'token' y 'newPassword' en el cuerpo).
	 * @param res - Objeto Response de Express.
	 * @returns 204 No Content en éxito o 400 Bad Request si el token es inválido o expiró.
	 */
	async handle(req: Request, res: Response) {
		const { token, newPassword } = req.body;

		/**
		 * Validación de parámetros de entrada:
		 * Ambos campos son indispensables para completar la operación de cambio de contraseña.
		 */
		if (!token || !newPassword)
			return res
				.status(400)
				.json({ message: "Token and password are required" });

		try {
			/**
			 * Ejecución del caso de uso:
			 * Se procesa la validación del token, la actualización del hash en la base
			 * de datos y la invalidación del token usado para prevenir ataques de repetición.
			 */
			await this.useCase.execute(token, newPassword);

			/**
			 * Respuesta de éxito:
			 * Se utiliza 204 (No Content) para confirmar que la contraseña ha sido actualizada
			 * correctamente sin necesidad de retornar datos adicionales en el cuerpo.
			 */
			return res.status(204).send();
		} catch (error) {
			/**
			 * Gestión de errores de validación:
			 * Captura excepciones relacionadas con tokens expirados, manipulados o ya utilizados.
			 */
			return res.status(400).json({ message: (error as Error).message });
		}
	}
}
