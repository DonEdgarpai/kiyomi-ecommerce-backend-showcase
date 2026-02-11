import type { UserRepository } from "../domain/repositories/user.repository.js";
import type { VerificationTokenRepository } from "../domain/repositories/verification-token.repository.js";

/**
 * Caso de Uso: VerifyEmailUseCase
 * Finaliza el proceso de registro validando el código enviado por correo.
 * Una vez verificado, el usuario queda habilitado para acceder a todas las funciones.
 */
export class VerifyEmailUseCase {
	constructor(
		private readonly userRepository: UserRepository,
		private readonly tokenRepository: VerificationTokenRepository,
	) {}

	/**
	 * Valida el token de verificación y activa la cuenta del usuario.
	 * @param token - Código de verificación (OTP) proporcionado por el usuario.
	 * @returns Un mensaje de confirmación de éxito.
	 * @throws {Error} Si el token es inválido, ha expirado o el usuario no existe.
	 */
	async execute(token: string) {
		// Buscar el registro del token en la base de datos
		const record = await this.tokenRepository.findByToken(token);

		// 1. Validar integridad y vigencia del token
		if (!record || record.expiresAt < new Date()) {
			throw new Error("El código de verificación es inválido o ha expirado");
		}

		// 2. Localizar al usuario asociado al token de verificación
		const user = await this.userRepository.findById(record.userId);
		if (!user) {
			throw new Error("Usuario no encontrado");
		}

		// 3. Actualizar el estado del usuario a verificado
		// Se utiliza el método de dominio para encapsular la lógica de negocio
		user.verifyEmail();
		await this.userRepository.update(user);

		// 4. Limpieza: Eliminar el token usado para evitar su reutilización
		// Validamos la existencia del ID para cumplir con las restricciones de tipo
		if (record.id) {
			await this.tokenRepository.delete(record.id);
		}

		return { message: "Email verificado con éxito" };
	}
}
