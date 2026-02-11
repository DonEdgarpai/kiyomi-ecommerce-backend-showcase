import { randomUUID } from "node:crypto";
import type { PasswordHasher } from "../../../shared/domain/security/password-hasher.js";
import type { EmailService } from "../../../shared/domain/services/email-service.interface.js";
import { createLogger } from "../../../shared/infrastructure/logger/logger.js";
import { User } from "../domain/entitites/user.entity.js";
import type { UserRepository } from "../domain/repositories/user.repository.js";
import type { VerificationTokenRepository } from "../domain/repositories/verification-token.repository.js";

interface RegisterUserInput {
	email: string;
	password: string;
	name: string;
	phoneNumber?: string;
}

/**
 * Caso de Uso: RegisterUserUseCase
 * Gestiona el registro de nuevos usuarios en la plataforma, asegurando el cifrado
 * de contraseñas y el inicio del proceso de verificación de identidad por email.
 */
export class RegisterUserUseCase {
	private readonly log = createLogger("RegisterUserUseCase");

	constructor(
		private readonly userRepository: UserRepository,
		private readonly passwordHasher: PasswordHasher,
		private readonly tokenRepository: VerificationTokenRepository,
		private readonly emailService: EmailService,
	) {}

	/**
	 * Ejecuta el flujo completo de registro de un nuevo usuario.
	 * @param input - Datos de registro (email, contraseña, nombre y teléfono).
	 * @returns El usuario recién creado y persistido.
	 * @throws {Error} Si el correo electrónico ya se encuentra registrado.
	 */
	async execute(input: RegisterUserInput): Promise<User> {
		const { email, password, name, phoneNumber } = input;

		this.log.debug("Iniciando proceso de registro para nuevo usuario", {
			email,
		});
		// Validación de regla de negocio: Evitar duplicados de identidad
		const existing = await this.userRepository.findByEmail(email);

		if (existing) {
			this.log.warn("Registro fallido: El email ya está en uso", { email });
			throw new Error("El usuario ya existe con este correo electrónico");
		}
		// Cifrado para la contraseña
		const passwordHash = await this.passwordHasher.hash(password);
		const now = new Date();

		// Instanciación de la entidad de Dominio User con valores iniciales
		const user = new User(
			randomUUID(),
			email,
			passwordHash,
			"local",
			null, // ProviderID nulo para registros locales
			"user",
			false, // El usuario inicia como no verificado por defecto
			now,
			now,
			name,
			null,
			phoneNumber,
		);

		// Persistencia del usuario en el repositorio
		const savedUser = await this.userRepository.create(user);

		this.log.info("Usuario creado exitosamente en base de datos", {
			userId: savedUser.id,
			email,
		}); // --- Proceso de Verificación de Cuenta ---

		// Generar un código numérico aleatorio de 6 dígitos para validación
		const verificationCode = Math.floor(
			100000 + Math.random() * 900000,
		).toString();

		// Limpiar posibles tokens previos asociados al usuario por seguridad
		await this.tokenRepository.deleteByUserId(savedUser.id);

		// Persistir el token de verificación con un tiempo de expiración limitado (15 min)
		await this.tokenRepository.save({
			userId: savedUser.id,
			token: verificationCode,
			expiresAt: new Date(Date.now() + 15 * 60 * 1000),
		});

		// Envío de notificación electrónica para completar el registro
		try {
			await this.emailService.sendVerificationEmail(
				email,
				verificationCode,
				name,
			);
			this.log.info("Correo de verificación enviado", {
				email,
				userId: savedUser.id,
			});
		} catch (error) {
			// Se registra el error pero no se interrumpe el registro del usuario en la DB
			this.log.error("Fallo al enviar correo de verificación", error as Error, {
				email,
				userId: savedUser.id,
			});
		}

		return savedUser;
	}
}
