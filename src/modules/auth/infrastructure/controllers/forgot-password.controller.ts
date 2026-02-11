import type { Request, Response } from "express";
import type { RequestPasswordResetUseCase } from "../../application/request-password-reset.usecase.js";

/**
 * Controlador: ForgotPasswordController
 * Gestiona el inicio del flujo de recuperación de contraseña. Este controlador
 * actúa como el punto de entrada cuando un usuario solicita restablecer su acceso
 * tras haber olvidado sus credenciales.
 */
export class ForgotPasswordController {
	constructor(private readonly useCase: RequestPasswordResetUseCase) {}

	/**
	 * Maneja la petición HTTP para solicitar el restablecimiento de contraseña.
	 * @param req - Objeto Request de Express (espera el campo 'email' en el body).
	 * @param res - Objeto Response de Express.
	 * @returns 200 OK con un mensaje ambiguo por motivos de seguridad, o 400 si el input es inválido.
	 */
	async handle(req: Request, res: Response) {
		const { email } = req.body;

		// Validación de entrada: El correo electrónico es indispensable para el proceso
		if (!email) return res.status(400).json({ message: "Email is required" });

		// Ejecución del caso de uso para generar el token y enviar el correo electrónico
		await this.useCase.execute(email);

		/**
		 * Seguridad: Se retorna un mensaje genérico independientemente de si el correo
		 * existe en la base de datos o no. Esto evita que atacantes puedan "pescar"
		 * correos electrónicos válidos en nuestra plataforma (User Enumeration).
		 */
		return res
			.status(200)
			.json({ message: "If the email exists, a reset link has been sent." });
	}
}
