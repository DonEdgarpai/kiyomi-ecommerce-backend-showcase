import crypto from "node:crypto";
import type { RefreshTokenRepository } from "../domain/repositories/refresh-token.repository.js";

/**
 * Caso de Uso: ListSessionsUseCase
 * Recupera el historial de sesiones activas de un usuario, permitiéndole
 * identificar sus dispositivos y la sesión que está utilizando actualmente.
 */
export class ListSessionsUseCase {
	constructor(
		private readonly refreshTokenRepository: RefreshTokenRepository,
	) {}

	/**
	 * Obtiene la lista de sesiones activas y marca la sesión actual.
	 * @param userId - Identificador del usuario propietario de las sesiones.
	 * @param rawRefreshToken - El token de refresco actual para identificar la sesión activa.
	 * @returns Una lista de sesiones con metadatos y el indicador de sesión actual.
	 */
	async execute(userId: string, rawRefreshToken: string) {
		// Generar el hash del token actual para poder compararlo en la base de datos
		const currentTokenHash = crypto
			.createHash("sha256")
			.update(rawRefreshToken)
			.digest("hex");

		// Identificar la sesión que está realizando la petición
		const currentSession =
			await this.refreshTokenRepository.findByTokenHash(currentTokenHash);

		// Obtener todas las sesiones que no han expirado ni han sido revocadas
		const sessions =
			await this.refreshTokenRepository.findAllActiveForUser(userId);

		// Mapear los datos para la respuesta del cliente, ocultando el hash por seguridad
		return sessions.map((s) => ({
			id: s.id,
			ipAddress: s.ipAddress,
			userAgent: s.userAgent,
			lastUsedAt: s.lastUsedAt,
			createdAt: s.createdAt,
			// Comparar IDs para determinar si es la sesión desde la que Valentina está navegando
			isCurrent: currentSession ? s.id === currentSession.id : false,
		}));
	}
}
