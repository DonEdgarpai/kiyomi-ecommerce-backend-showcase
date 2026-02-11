import type { Request, Response } from "express";
import type { VerifyEmailUseCase } from "../../application/verify-email.usecase.js";

/**
 * Controlador: VerifyEmailController
 * Gestiona la activación de cuentas de usuario mediante la validación de tokens
 * enviados por correo electrónico. Este proceso es fundamental para confirmar
 * la propiedad de la dirección de correo y habilitar el acceso completo al sistema.
 */
export class VerifyEmailController {
	constructor(private readonly verifyEmailUseCase: VerifyEmailUseCase) {}

	/**
	 * Maneja la petición HTTP para la verificación de identidad.
	 * @param req - Objeto Request de Express (espera el parámetro 'token' en la query string).
	 * @param res - Objeto Response de Express.
	 * @returns 200 OK con el resultado de la operación o 400 Bad Request si el token es inválido.
	 */
	async handle(req: Request, res: Response) {
		try {
			// Extracción del token de la URL
			const { token } = req.query;

			/**
			 * Validación de entrada:
			 * El token es el único requisito para identificar la solicitud de verificación.
			 */
			if (!token) {
				return res.status(400).json({ message: "Token is required" });
			}

			/**
			 * Ejecución del caso de uso:
			 * Se procesa la validación criptográfica del token, la actualización del estado
			 * del usuario a 'isVerified: true' y la limpieza del token utilizado.
			 */
			const result = await this.verifyEmailUseCase.execute(token as string);

			return res.status(200).json(result);
		} catch (error) {
			/**
			 * Gestión de errores:
			 * Captura excepciones relacionadas con tokens expirados, ya utilizados o inexistentes.
			 */
			const message =
				error instanceof Error ? error.message : "Error verifying email";

			return res.status(400).json({ message });
		}
	}
}
