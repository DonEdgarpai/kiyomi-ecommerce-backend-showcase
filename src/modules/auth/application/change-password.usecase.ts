import type { PasswordHasher } from "../../../shared/domain/security/password-hasher.js";
import type { RefreshTokenRepository } from "../domain/repositories/refresh-token.repository.js";
import type { UserRepository } from "../domain/repositories/user.repository.js";

/**
 * Caso de Uso: ChangePasswordUseCase
 * * Gestiona el proceso de cambio de contraseña de un usuario autenticado,
 * asegurando la validación de la identidad actual y la seguridad de las sesiones activas.
 */
export class ChangePasswordUseCase {
	constructor(
		private readonly userRepository: UserRepository,
		private readonly passwordHasher: PasswordHasher,
		private readonly refreshTokenRepository: RefreshTokenRepository,
	) {}

	/**
	 * Ejecuta el cambio de contraseña del usuario.
	 * @param userId - Identificador único del usuario.
	 * @param currentPassword - Contraseña actual para validación de seguridad.
	 * @param newPassword - Nueva contraseña que se desea establecer.
	 * @throws {Error} Si el usuario no existe.
	 * @throws {Error} Si la contraseña actual es incorrecta.
	 */
	async execute(
		userId: string,
		currentPassword: string,
		newPassword: string,
	): Promise<void> {
		// Localizar al usuario en la persistencia de datos
		const user = await this.userRepository.findById(userId);

		if (!user || !user.passwordHash) {
			throw new Error("Usuario no encontrado");
		}

		if (user.provider !== "local" || !user.passwordHash) {
			throw new Error("SOCIAL_AUTH_USER_CANNOT_CHANGE_PASSWORD");
		}

		// Validar que la contraseña proporcionada coincide con la almacenada
		const isValid = await this.passwordHasher.compare(
			currentPassword,
			user.passwordHash,
		);

		if (!isValid) {
			throw new Error("La contraseña actual es incorrecta");
		}

		// Generar el hash de seguridad para la nueva contraseña
		const newHash = await this.passwordHasher.hash(newPassword);

		// Actualizar el registro del usuario con la nueva credencial
		user.passwordHash = newHash;
		await this.userRepository.update(user);

		// Medida de seguridad: Revocar todos los refresh tokens activos
		// Esto obliga a cerrar sesión en todos los dispositivos tras el cambio de credenciales
		await this.refreshTokenRepository.revokeAllForUser(userId);
	}
}
