// application/use-cases/login-user.usecase.ts
import crypto from "node:crypto";
import type { PasswordHasher } from "../../../shared/domain/security/password-hasher.js";
import type { TokenService } from "../../../shared/domain/security/token-service.js";
import type { User } from "../domain/entitites/user.entity.js";
import type { RefreshTokenRepository } from "../domain/repositories/refresh-token.repository.js";
import type { UserRepository } from "../domain/repositories/user.repository.js";

interface LoginMetadata {
	ipAddress: string;
	userAgent: string;
}

interface LoginResult {
	user: User;
	accessToken: string;
	refreshToken: string;
}

/**
 * Caso de Uso: LoginUserUseCase
 * Gestiona la autenticación de usuarios mediante credenciales locales (email y contraseña),
 * validando el estado de la cuenta y generando los tokens de sesión correspondientes.
 */
export class LoginUserUseCase {
	constructor(
		private readonly userRepository: UserRepository,
		private readonly passwordHasher: PasswordHasher,
		private readonly tokenService: TokenService,
		private readonly refreshTokenRepository: RefreshTokenRepository,
	) {}

	/**
	 * Ejecuta el proceso de inicio de sesión y registro de sesión activa.
	 * @param email - Correo electrónico del usuario.
	 * @param password - Contraseña en texto plano para validar.
	 * @param metadata - Datos de contexto (IP y Dispositivo) para auditoría de la sesión.
	 * @returns Un objeto con los datos del usuario y los tokens de acceso/refresco.
	 * @throws {Error} Si las credenciales son incorrectas o el usuario debe usar OAuth.
	 * @throws {Error} Si el email del usuario no ha sido verificado.
	 */
	async execute(
		email: string,
		password: string,
		metadata: LoginMetadata,
	): Promise<LoginResult> {
		// Localizar al usuario por su correo electrónico
		const user = await this.userRepository.findByEmail(email);
		if (!user) throw new Error("Credenciales inválidas");

		// Validar que el usuario no esté intentando usar login local con una cuenta social (Google)
		if (user.provider !== "local") {
			throw new Error("Por favor, utiliza el inicio de sesión con Google");
		}

		// Verificar la integridad de la contraseña almacenada y compararla con la ingresada
		if (!user.passwordHash) throw new Error("Credenciales inválidas");

		const isValid = await this.passwordHasher.compare(
			password,
			user.passwordHash,
		);
		if (!isValid) throw new Error("Credenciales inválidas");

		// Comprobar que el usuario haya confirmado su cuenta mediante email
		if (!user.isVerified) {
			throw new Error("EMAIL_NOT_VERIFIED");
		}

		// --- Generación de sesión segura ---

		// Crear el JWT de acceso (Access Token)
		const accessToken = this.tokenService.generateAccessToken({
			userId: user.id,
			role: user.role,
		});

		// Crear el token de larga duración (Refresh Token)
		const refreshToken = this.tokenService.generateRefreshToken({
			userId: user.id,
		});

		// Hashear el Refresh Token antes de guardarlo (SHA-256) para protegerlo en la base de datos
		const tokenHash = crypto
			.createHash("sha256")
			.update(refreshToken)
			.digest("hex");

		// Registrar la sesión en el repositorio para permitir su gestión y revocación
		await this.refreshTokenRepository.save({
			userId: user.id,
			tokenHash,
			ipAddress: metadata.ipAddress,
			userAgent: metadata.userAgent,
			expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Válido por 7 días
		});

		return {
			user,
			accessToken,
			refreshToken,
		};
	}
}
