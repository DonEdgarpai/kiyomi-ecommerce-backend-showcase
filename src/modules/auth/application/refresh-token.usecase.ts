import crypto from "node:crypto";
import type { TokenService } from "../../../shared/domain/security/token-service.js";
import type { RefreshTokenRepository } from "../domain/repositories/refresh-token.repository.js";
import type { UserRepository } from "../domain/repositories/user.repository.js";

/**
 * Caso de Uso: RefreshTokenUseCase
 * Gestiona la renovación de tokens de acceso mediante la rotación de Refresh Tokens.
 * Implementa mecanismos de seguridad avanzados como detección de reuso y
 * revocación automática en caso de posible compromiso de la sesión.
 */
export class RefreshTokenUseCase {
	constructor(
		private readonly tokenService: TokenService,
		private readonly refreshTokenRepository: RefreshTokenRepository,
		private readonly userRepository: UserRepository,
	) {}

	/**
	 * Valida un Refresh Token y emite un nuevo par de tokens (Access y Refresh).
	 * @param rawRefreshToken - El token de refresco enviado por el cliente.
	 * @returns Un nuevo par de tokens para continuar la sesión.
	 * @throws {Error} Si se detecta reuso del token (posible ataque de interceptación).
	 * @throws {Error} Si el token ha expirado o el usuario no existe.
	 */
	async execute(rawRefreshToken: string) {
		// Generar hash para localizar el token en la base de datos de forma segura
		const tokenHash = crypto
			.createHash("sha256")
			.update(rawRefreshToken)
			.digest("hex");

		// Buscar el registro del token en la persistencia
		const storedToken =
			await this.refreshTokenRepository.findByTokenHash(tokenHash);

		// Detección de reuso: Si el token no existe o ya fue revocado,
		// podría significar que un atacante está intentando usar un token viejo.
		if (!storedToken) {
			throw new Error("Detección de reuso de Refresh Token");
		}

		if (storedToken.isRevoked) {
			// Caso crítico: El token ya se usó. Por seguridad, invalidamos TODAS las sesiones del usuario.
			await this.refreshTokenRepository.revokeAllForUser(storedToken.userId);
			throw new Error(
				"Detección de reuso de Refresh Token: Sesiones invalidadas",
			);
		}

		// Verificar si el token ha superado su fecha de validez
		if (storedToken.isExpired()) {
			storedToken.revoke();
			await this.refreshTokenRepository.revoke(storedToken.id);
			throw new Error("El Refresh Token ha expirado");
		}

		// Validar la firma criptográfica y la integridad del JWT
		const payload = this.tokenService.verifyRefreshToken(rawRefreshToken);

		// Asegurar que el usuario asociado al token aún existe y está activo
		const user = await this.userRepository.findById(payload.userId);
		if (!user) throw new Error("Usuario no encontrado");

		// Actualizar metadatos de auditoría
		storedToken.touch();

		// Rotación del token: El token actual se invalida inmediatamente tras su uso único
		storedToken.revoke();
		await this.refreshTokenRepository.revoke(storedToken.id);

		// --- Emisión del nuevo par de tokens ---

		const newAccessToken = this.tokenService.generateAccessToken({
			userId: user.id,
			role: user.role,
		});

		const newRefreshToken = this.tokenService.generateRefreshToken({
			userId: user.id,
		});

		// Hashear y persistir el nuevo Refresh Token para la siguiente renovación
		const newTokenHash = crypto
			.createHash("sha256")
			.update(newRefreshToken)
			.digest("hex");

		await this.refreshTokenRepository.save({
			userId: user.id,
			tokenHash: newTokenHash,
			ipAddress: storedToken.ipAddress,
			userAgent: storedToken.userAgent,
			expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Extensión de 7 días
		});

		return {
			accessToken: newAccessToken,
			refreshToken: newRefreshToken,
		};
	}
}
