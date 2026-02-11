import type { RefreshTokenRepository } from "../domain/repositories/refresh-token.repository.js";

/**
 * Caso de Uso: CloseSessionUseCase
 * Gestiona el cierre de una sesión específica del usuario, asegurando que
 * solo el propietario de la misma pueda revocarla.
 */
export class CloseSessionUseCase {
	constructor(
		private readonly refreshTokenRepository: RefreshTokenRepository,
	) {}

	/**
	 * Finaliza una sesión activa invalidando su Refresh Token.
	 * @param userId - Identificador del usuario que solicita el cierre.
	 * @param sessionId - Identificador único de la sesión a cerrar.
	 * @throws {Error} Si la sesión no existe.
	 * @throws {Error} Si el usuario intenta cerrar una sesión que no le pertenece.
	 */
	async execute(userId: string, sessionId: string): Promise<void> {
		// Localizar la sesión en el repositorio de tokens
		const session = await this.refreshTokenRepository.findById(sessionId);

		if (!session) {
			throw new Error("Sesión no encontrada");
		}

		// Validación de seguridad: Verificar que la sesión pertenece al usuario autenticado
		if (session.userId !== userId) {
			throw new Error(
				"Acceso denegado: No tienes permiso para cerrar esta sesión",
			);
		}

		// Revocar el token para invalidar el acceso
		await this.refreshTokenRepository.revoke(session.id);
	}
}
