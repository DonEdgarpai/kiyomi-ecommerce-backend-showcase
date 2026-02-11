import crypto from "node:crypto";
import { createLogger } from "../../../shared/infrastructure/logger/logger.js";
import type { RefreshTokenRepository } from "../domain/repositories/refresh-token.repository.js";

/**
 * Caso de Uso: LogoutUseCase
 * Gestiona el cierre de sesión individual mediante la invalidación de un
 * Refresh Token específico, asegurando que no pueda volver a ser utilizado.
 */
export class LogoutUseCase {
	private readonly log = createLogger("LogoutUseCase");

	constructor(private readonly refreshTokenRepo: RefreshTokenRepository) {}

	/**
	 * Identifica y revoca la sesión asociada al token proporcionado.
	 * @param refreshToken - Token de refresco en texto plano enviado por el cliente.
	 * @returns Una promesa que se resuelve al finalizar el proceso de revocación.
	 */
	async execute(refreshToken: string): Promise<void> {
		const tokenHash = crypto
			.createHash("sha256")
			.update(refreshToken)
			.digest("hex");

		this.log.debug("Iniciando búsqueda de sesión para revocación", {
			tokenHash,
		});

		try {
			const storedToken =
				await this.refreshTokenRepo.findByTokenHash(tokenHash);

			if (!storedToken) {
				// loggerporque un logout con un token inexistente podría indicar un bug en el front o un ataque
				this.log.warn(
					"Intento de cierre de sesión con token no localizado o expirado",
					{
						tokenHash,
					},
				);
				return;
			}

			await this.refreshTokenRepo.revoke(storedToken.id);

			//logger para confirmar el éxito de la operación
			this.log.info("Sesión revocada exitosamente", {
				userId: storedToken.userId,
				sessionId: storedToken.id,
				action: "LOGOUT_SINGLE",
			});
		} catch (error) {
			// Registro de error si la db falla
			this.log.error(
				"Fallo crítico durante el proceso de revocación de token",
				error as Error,
				{ tokenHash },
			);
			throw error;
		}
	}
}
