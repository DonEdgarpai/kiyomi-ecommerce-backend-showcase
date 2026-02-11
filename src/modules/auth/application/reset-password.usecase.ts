import type { PasswordHasher } from "../../../shared/domain/security/password-hasher.js";
import { createLogger } from "../../../shared/infrastructure/logger/logger.js";
import type { PasswordResetTokenRepository } from "../domain/repositories/password-reset-token.repository.js";
import type { RefreshTokenRepository } from "../domain/repositories/refresh-token.repository.js";
import type { UserRepository } from "../domain/repositories/user.repository.js";
/**
 * Caso de Uso: ResetPasswordUseCase
 * Finaliza el proceso de recuperación de cuenta permitiendo al usuario establecer
 * una nueva contraseña mediante el uso de un token de recuperación válido.
 */
export class ResetPasswordUseCase {
	private readonly log = createLogger("ResetPasswordUseCase");

	constructor(
		private readonly userRepository: UserRepository,
		private readonly resetTokenRepository: PasswordResetTokenRepository,
		private readonly passwordHasher: PasswordHasher,
		private readonly refreshTokenRepository: RefreshTokenRepository,
	) {}

	/**
	 * Valida el token de recuperación y actualiza las credenciales del usuario.
	 * @param token - El token criptográfico enviado por correo electrónico.
	 * @param newPassword - La nueva contraseña definida por el usuario.
	 * @throws {Error} Si el token es inválido, inexistente o ha expirado.
	 */
	async execute(token: string, newPassword: string): Promise<void> {
		// Verificar la existencia del token de recuperación en la base de datos
		const resetToken = await this.resetTokenRepository.findByToken(token);

		if (!resetToken) {
			this.log.warn(
				"Intento de uso de token de recuperación inválido o inexistente",
				{
					action: "INVALID_TOKEN_ATTEMPT",
				},
			);
			throw new Error("El token de recuperación es inválido o no existe");
		}

		// Comprobar la vigencia temporal del token
		const now = new Date();
		if (resetToken.expiresAt < now) {
			// Limpieza preventiva: eliminar el token expirado de la base de datos
			this.log.warn(
				"Token de recuperación expirado. Ejecutando limpieza preventiva.",
				{
					userId: resetToken.userId,
				},
			);
			await this.resetTokenRepository.deleteByUserId(resetToken.userId);
			throw new Error("El token de recuperación ha expirado");
		}

		// Identificar al usuario propietario del token
		const user = await this.userRepository.findById(resetToken.userId);
		if (!user) {
			this.log.error(
				"Integridad comprometida: Token válido encontrado pero el usuario ya no existe",
				new Error("User not found"),
				{ userId: resetToken.userId },
			);
			throw new Error("El usuario asociado a este token ya no existe");
		}

		// --- Proceso de actualización de seguridad ---

		// Generar el nuevo hash para la contraseña proporcionada
		const newHash = await this.passwordHasher.hash(newPassword);
		user.passwordHash = newHash;

		try {
			// Persistir el cambio de credenciales en el repositorio de usuarios
			await this.userRepository.update(user);

			// Medidas de Seguridad Extremas (Post-Reset):
			// Eliminar el token de recuperación para evitar su reutilización inmediata (One-time use)
			await this.resetTokenRepository.deleteByUserId(user.id);

			// Revocar todas las sesiones activas en todos los dispositivos.

			await this.refreshTokenRepository.revokeAllForUser(user.id);

			this.log.info(
				"Contraseña actualizada y sesiones globales cerradas exitosamente",
				{
					userId: user.id,
					email: user.email,
					action: "PASSWORD_RESET_SUCCESS",
				},
			);
		} catch (error) {
			this.log.error(
				"Error crítico al persistir nueva contraseña o revocar sesiones",
				error as Error,
				{ userId: user.id, email: user.email },
			);
			throw error;
		}
	}
}
