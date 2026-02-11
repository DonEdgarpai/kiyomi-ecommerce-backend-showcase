import type { Request, Response } from "express";
import { createLogger } from "../../../../shared/infrastructure/logger/logger.js";
import type { ResendVerificationUseCase } from "../../application/resend-verification.usecase.js";
/**
 * Controlador: ResendVerificationController
 * Gestiona las solicitudes para reenviar el código o enlace de verificación de cuenta.
 * Este punto de entrada permite a los usuarios que no recibieron el correo inicial
 * o cuyo token ha expirado, solicitar una nueva credencial de validación.
 */
export class ResendVerificationController {
	private readonly log = createLogger("ResendVerificationController");
	constructor(private readonly resendUseCase: ResendVerificationUseCase) {}

	/**
	 * Maneja la petición HTTP para el reenvío de la verificación.
	 * Implementa una respuesta ambigua para prevenir la enumeración de usuarios,
	 * protegiendo la privacidad de las cuentas registradas.
	 * @param req - Objeto Request de Express (espera el campo 'email' en el cuerpo).
	 * @param res - Objeto Response de Express.
	 * @returns 200 OK con mensaje informativo o 400/500 en caso de error.
	 */
	async handle(req: Request, res: Response) {
		const requestId = req.requestId;
		const { email } = req.body;

		try {
			// Validación de presencia del identificador de usuario (email)
			if (!email) {
				this.log.debug("Petición rechazada: email ausente", { requestId });
				return res.status(400).json({ message: "Email is required" });
			}

			// Ejecución del caso de uso para procesar la lógica de reenvío
			await this.resendUseCase.execute(email);

			this.log.info("Solicitud de reenvío procesada exitosamente", {
				requestId,
				email,
			});
			/**
			 * Respuesta de éxito:
			 * Se utiliza un mensaje genérico para no confirmar si el correo existe en la base
			 * de datos
			 */
			return res.status(200).json({
				message:
					"If the account exists and is not verified, a new code has been sent.",
			});
		} catch (error) {
			// Un log interno siempre ayuda para debugging
			this.log.error(
				"Fallo en el controlador de reenvío de verificación",
				error as Error,
				{
					requestId,
					email,
				},
			);
			/**
			 * Gestión de errores del servidor:
			 * Se captura cualquier excepción inesperada durante el proceso de envío o
			 * interacción con el servicio de mensajería.
			 */
			const message =
				error instanceof Error ? error.message : "Internal server error";
			return res.status(500).json({ message });
		}
	}
}
