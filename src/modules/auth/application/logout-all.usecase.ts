import { createLogger } from "../../../shared/infrastructure/logger/logger.js";
import type { RefreshTokenRepository } from "../domain/repositories/refresh-token.repository.js";

/**
 * Caso de Uso: LogoutAllUseCase
 * Gestiona la revocación masiva de sesiones para un usuario. Esta acción
 * invalida todos los tokens de refresco activos asociados a su cuenta.
 */
export class LogoutAllUseCase {
	private readonly log = createLogger("LogoutAllUseCase");

	constructor(
		private readonly refreshTokenRepository: RefreshTokenRepository,
	) {}

	/**
	 * Invalida todas las sesiones activas del usuario en todos sus dispositivos.
	 * @param userId - Identificador único del usuario que desea cerrar sus sesiones.
	 * @returns Una promesa que se resuelve cuando todas las sesiones han sido revocadas.
	 */
	async execute(userId: string): Promise<void> {
		// Log de inicio de operación (Debug para no saturar logs en producción)
		this.log.debug("Iniciando revocación masiva de sesiones", { userId });

		try {
			// Ejecutar la invalidación de todos los registros de sesión en la persistencia
			await this.refreshTokenRepository.revokeAllForUser(userId);

			this.log.info("Security: Todas las sesiones revocadas exitosamente", {
				userId,
				action: "LOGOUT_ALL",
			});
		} catch (error) {
			this.log.error(
				`Error al revocar sesiones para el usuario`,
				error as Error,
				{ userId },
			);
			throw error;
		}
	}
}
