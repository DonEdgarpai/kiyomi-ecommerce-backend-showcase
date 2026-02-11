import { randomBytes } from "node:crypto";
import type { EmailService } from "../../../shared/domain/services/email-service.interface.js";
import { createLogger } from "../../../shared/infrastructure/logger/logger.js";
import type { PasswordResetTokenRepository } from "../domain/repositories/password-reset-token.repository.js";
import type { UserRepository } from "../domain/repositories/user.repository.js";
/**
 * Caso de Uso: RequestPasswordResetUseCase
 * Gestiona la solicitud de recuperación de contraseña, generando un token seguro
 * y enviando las instrucciones necesarias al correo electrónico del usuario.
 */
export class RequestPasswordResetUseCase {
	private readonly log = createLogger("RequestPasswordResetUseCase");

	constructor(
		private readonly userRepository: UserRepository,
		private readonly resetTokenRepository: PasswordResetTokenRepository,
		private readonly emailService: EmailService,
	) {}

	/**
	 * Inicia el proceso de recuperación de cuenta.
	 * @param email - Correo electrónico del usuario que solicita el restablecimiento.
	 * @returns Una promesa que se resuelve independientemente de si el email existe (por seguridad).
	 */
	async execute(email: string): Promise<void> {
		// Localizar al usuario por su correo electrónico
		const user = await this.userRepository.findByEmail(email);

		// Medida de Seguridad (Anti-Enumeración)
		if (!user) {
			this.log.warn(
				"Security: Solicitud de recuperación para email no registrado",
				{
					email,
					action: "PASSWORD_RESET_ENUMERATION_ATTEMPT",
				},
			);
			return;
		}

		// Generar un token criptográfico seguro y aleatorio (32 bytes)
		const token = randomBytes(32).toString("hex");

		// Definir el tiempo de vida del token (30 minutos de validez)
		const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

		// Limpiar cualquier token de recuperación previo para este usuario y guardar el nuevo
		await this.resetTokenRepository.deleteByUserId(user.id);
		await this.resetTokenRepository.save({
			userId: user.id,
			token,
			expiresAt,
		});

		// Enviar notificación por correo electrónico con el enlace de recuperación
		try {
			await this.emailService.sendPasswordResetEmail(
				user.email,
				token,
				user.name || "Usuario",
			);
			this.log.info("Token de recuperación generado y enviado exitosamente", {
				userId: user.id,
				email,
			});
		} catch (error) {
			//loggercon contexto completo
			this.log.error(
				"Error al enviar correo de recuperación de contraseña",
				error as Error,
				{ userId: user.id, email },
			);
		}
	}
}
