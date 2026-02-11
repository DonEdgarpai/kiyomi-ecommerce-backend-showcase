import crypto, { randomUUID } from "node:crypto";
import type { TokenService } from "../../../shared/domain/security/token-service.js";
import { User } from "../domain/entitites/user.entity.js";
import type { RefreshTokenRepository } from "../domain/repositories/refresh-token.repository.js";
import type { UserRepository } from "../domain/repositories/user.repository.js";
import type { VerificationTokenRepository } from "../domain/repositories/verification-token.repository.js";

export interface GoogleUserDTO {
	email: string;
	providerId: string;
	name?: string | undefined;
	avatarUrl?: string | undefined;
}

/**
 * Caso de Uso: GoogleLoginUseCase
 * Gestiona la autenticación mediante Google, permitiendo el registro automático
 * de nuevos usuarios o la vinculación de cuentas existentes.
 */
export class GoogleLoginUseCase {
	constructor(
		private readonly userRepository: UserRepository,
		private readonly tokenService: TokenService,
		private readonly refreshTokenRepository: RefreshTokenRepository,
		private readonly tokenRepository: VerificationTokenRepository,
	) {}

	/**
	 * Ejecuta el flujo de inicio de sesión social.
	 * @param googleUser - Datos del perfil proporcionados por el proveedor externo.
	 * @param ipAddress - Dirección IP del cliente para registro de seguridad.
	 * @param userAgent - Información del dispositivo/navegador del usuario.
	 * @returns Un objeto con el par de tokens (Access y Refresh).
	 */
	async execute(
		googleUser: GoogleUserDTO,
		ipAddress: string,
		userAgent: string,
	) {
		// Verificar si el usuario ya existe en nuestra base de datos por su email
		let user = await this.userRepository.findByEmail(googleUser.email);

		if (!user) {
			// Flujo: Registro automático si el usuario no existe
			user = new User(
				randomUUID(),
				googleUser.email,
				null, // Sin contraseña local al ser OAuth
				"google",
				googleUser.providerId,
				"user",
				true, // Los usuarios de Google se consideran verificados por defecto
				new Date(),
				new Date(),
				googleUser.name ?? "Google User",
				googleUser.avatarUrl,
			);
			await this.userRepository.create(user);
		} else {
			// Flujo: Sincronización y Vinculación de cuenta (Account Linking)
			// Si el usuario existía pero no estaba verificado, Google confirma su identidad
			if (!user.isVerified) {
				user.verifyEmail();
				// Eliminar tokens de verificación pendientes ya que el email ahora es confiable
				await this.tokenRepository.deleteByUserId(user.id);
			}

			// Actualizar información del perfil con los datos más recientes de Google
			user.providerId = googleUser.providerId;
			user.provider = "google";
			user.name = googleUser.name || user.name || "Google User";
			user.avatarUrl = googleUser.avatarUrl || user.avatarUrl;

			await this.userRepository.update(user);
		}

		// --- Generación de Tokens de Sesión ---

		// Crear token de acceso (JWT de corta duración)
		const accessToken = this.tokenService.generateAccessToken({
			userId: user.id,
			role: user.role,
		});

		// Crear token de refresco (Larga duración)
		const refreshToken = this.tokenService.generateRefreshToken({
			userId: user.id,
		});

		// Hashear el refresh token antes de persistirlo por seguridad (SHA-256)
		const tokenHash = crypto
			.createHash("sha256")
			.update(refreshToken)
			.digest("hex");

		// Guardar la sesión en la base de datos
		await this.refreshTokenRepository.save({
			userId: user.id,
			tokenHash,
			ipAddress,
			userAgent,
			expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Expiración en 7 días
		});

		return { accessToken, refreshToken };
	}
}
