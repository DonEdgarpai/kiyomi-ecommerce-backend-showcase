// src/modules/auth/application/resend-verification.usecase.ts

import type { EmailService } from "../../../shared/domain/services/email-service.interface.js";
import { createLogger } from "../../../shared/infrastructure/logger/logger.js";
import type { UserRepository } from "../domain/repositories/user.repository.js";
import type { VerificationTokenRepository } from "../domain/repositories/verification-token.repository.js";

/**
 * Caso de Uso: ResendVerificationUseCase
 * Permite a un usuario solicitar un nuevo código de verificación de correo electrónico
 * en caso de que el anterior haya expirado o no haya sido recibido.
 */
export class ResendVerificationUseCase {
	private readonly log = createLogger("ResendVerificationUseCase");

	constructor(
		private readonly userRepository: UserRepository,
		private readonly tokenRepository: VerificationTokenRepository,
		private readonly emailService: EmailService,
	) {}

	/**
	 * Genera y envía un nuevo código de verificación.
	 * @param email - Correo electrónico del usuario que solicita el reenvío.
	 * @returns Una promesa que se resuelve silenciosamente si el usuario no es elegible.
	 */
	async execute(email: string) {
		// Localizar al usuario por su correo electrónico
		const user = await this.userRepository.findByEmail(email);

		// Medida de Seguridad: Si el usuario no existe o ya completó la verificación,
		// finalizamos el proceso

		if (!user) {
			this.log.debug("Intento de reenvío para email no existente", { email });
			return;
		}

		if (user.isVerified) {
			this.log.info(
				"El usuario ya está verificado. Ignorando solicitud de reenvío.",
				{
					userId: user.id,
					email,
				},
			);
			return;
		}

		// Generar un nuevo código numérico aleatorio de 6 dígitos
		const verificationCode = Math.floor(
			100000 + Math.random() * 900000,
		).toString();

		// Invalidar cualquier token de verificación previo y persistir el nuevo
		await this.tokenRepository.deleteByUserId(user.id);
		await this.tokenRepository.save({
			userId: user.id,
			token: verificationCode,
			expiresAt: new Date(Date.now() + 15 * 60 * 1000), // Validez de 15 minutos
		});

		// Gestión del envío de la notificación electrónica
		try {
			// Notificar al usuario con el nuevo código de acceso
			await this.emailService.sendVerificationEmail(
				user.email,
				verificationCode,
				user.name || "Usuario",
			);
			this.log.info("Nuevo código de verificación enviado exitosamente", {
				userId: user.id,
				email,
			});
		} catch (error) {
			// Registro de auditoría del fallo en el servicio de mensajería
			this.log.error(
				"Error crítico al enviar correo de reenvío de verificación",
				error as Error,
				{ userId: user.id, email },
			);
		}
	}
}
