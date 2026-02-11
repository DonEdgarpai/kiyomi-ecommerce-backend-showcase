/**
 * Contenedor de Dependencias: AuthContainer
 * Este archivo actúa como el Punto de Composición (Composition Root) del módulo de autenticación.
 * Aquí se instancian y vinculan los repositorios de infraestructura, los servicios externos,
 * los casos de uso y los controladores, siguiendo el principio de Inversión de Dependencias.
 */

// DATABASE & REPOS
import { AppDataSource } from "../../../shared/infrastructure/database/data-source.js";
import { RefreshTokenORM } from "../../../shared/infrastructure/database/entities/refresh-token.orm.js";

// MIDDLEWARES & JOBS
import { AuthMiddleware } from "../../../shared/infrastructure/http/middlewares/auth.middleware.js";
import { CleanupJob } from "../../../shared/infrastructure/jobs/cleanup.job.js";

// SECURITY & SERVICES
import { BcryptPasswordHasher } from "../../../shared/infrastructure/security/bcrypt-password-hasher.js";
import { JwtTokenService } from "../../../shared/infrastructure/security/jwt-token.service.js";
import { ResendEmailService } from "../../../shared/infrastructure/services/nodemailer-email.service.js";

// APPLICATION LAYER (USE CASES)
import { ChangePasswordUseCase } from "../application/change-password.usecase.js";
import { CloseSessionUseCase } from "../application/close-session.usecase.js";
import { GetMeUseCase } from "../application/get-me.usecase.js";
import { GoogleLoginUseCase } from "../application/google-login.usecase.js";
import { ListSessionsUseCase } from "../application/list-sessions.usecase.js";
import { LoginUserUseCase } from "../application/login-user.usecase.js";
import { LogoutAllUseCase } from "../application/logout-all.usecase.js";
import { LogoutUseCase } from "../application/logout.usecase.js";
import { RefreshTokenUseCase } from "../application/refresh-token.usecase.js";
import { RegisterUserUseCase } from "../application/register-user.usecase.js";
import { RequestPasswordResetUseCase } from "../application/request-password-reset.usecase.js";
import { ResendVerificationUseCase } from "../application/resend-verification.usecase.js";
import { ResetPasswordUseCase } from "../application/reset-password.usecase.js";
import { VerifyEmailUseCase } from "../application/verify-email.usecase.js";

// INTERFACE ADAPTERS (CONTROLLERS)
import { ChangePasswordController } from "./controllers/change-password.controller.js";
import { CloseSessionController } from "./controllers/close-session.controller.js";
import { ForgotPasswordController } from "./controllers/forgot-password.controller.js";
import { GetMeController } from "./controllers/get-me.controller.js";
import { GoogleLoginController } from "./controllers/google-login.controller.js";
import { ListSessionsController } from "./controllers/list-sessions.controller.js";
import { LoginUserController } from "./controllers/login-user.controller.js";
import { LogoutAllController } from "./controllers/logout-all.controller.js";
import { LogoutController } from "./controllers/logout.controller.js";
import { RefreshTokenController } from "./controllers/refresh-token.controller.js";
import { RegisterUserController } from "./controllers/register-user.controller.js";
import { ResendVerificationController } from "./controllers/resend-verification.controller.js";
import { ResetPasswordController } from "./controllers/reset-password.controller.js";
import { VerifyEmailController } from "./controllers/verify-email.controller.js";

// REPOSITORIES IMPLEMENTATIONS
import { TypeOrmPasswordResetTokenRepository } from "./repositories/typeorm-password-reset-token.repository.js";
import { TypeORMRefreshTokenRepository } from "./repositories/typeorm-refresh-token.repository.js";
import { TypeOrmUserRepository } from "./repositories/typeorm-user.repository.js";
import { TypeOrmVerificationTokenRepository } from "./repositories/typeorm-verification-token.repository.js";

// ==========================================
// 1. INFRAESTRUCTURA Y SINGLETONS
// ==========================================

// Repositorios de persistencia
export const userRepository = new TypeOrmUserRepository();
const verificationTokenRepository = new TypeOrmVerificationTokenRepository();
const passwordResetTokenRepository = new TypeOrmPasswordResetTokenRepository();

// Servicios de infraestructura
const emailService = new ResendEmailService();
const passwordHasher = new BcryptPasswordHasher();
const tokenService = new JwtTokenService();

// Repositorio de tokens de refresco con acceso directo a TypeORM
const refreshTokenOrmRepo = AppDataSource.getRepository(RefreshTokenORM);
const refreshTokenRepository = new TypeORMRefreshTokenRepository(
	refreshTokenOrmRepo,
);

// ==========================================
// 2. INSTANCIAS DE CASOS DE USO
// ==========================================

const registerUserUseCase = new RegisterUserUseCase(
	userRepository,
	passwordHasher,
	verificationTokenRepository,
	emailService,
);

const verifyEmailUseCase = new VerifyEmailUseCase(
	userRepository,
	verificationTokenRepository,
);

const loginUserUseCase = new LoginUserUseCase(
	userRepository,
	passwordHasher,
	tokenService,
	refreshTokenRepository,
);

const refreshTokenUseCase = new RefreshTokenUseCase(
	tokenService,
	refreshTokenRepository,
	userRepository,
);

const googleLoginUseCase = new GoogleLoginUseCase(
	userRepository,
	tokenService,
	refreshTokenRepository,
	verificationTokenRepository,
);

const getMeUseCase = new GetMeUseCase(userRepository);
const logoutUseCase = new LogoutUseCase(refreshTokenRepository);
const logoutAllUseCase = new LogoutAllUseCase(refreshTokenRepository);
const listSessionsUseCase = new ListSessionsUseCase(refreshTokenRepository);
const closeSessionUseCase = new CloseSessionUseCase(refreshTokenRepository);

const changePasswordUseCase = new ChangePasswordUseCase(
	userRepository,
	passwordHasher,
	refreshTokenRepository,
);

const resendVerificationUseCase = new ResendVerificationUseCase(
	userRepository,
	verificationTokenRepository,
	emailService,
);

const requestPasswordResetUseCase = new RequestPasswordResetUseCase(
	userRepository,
	passwordResetTokenRepository,
	emailService,
);

const resetPasswordUseCase = new ResetPasswordUseCase(
	userRepository,
	passwordResetTokenRepository,
	passwordHasher,
	refreshTokenRepository,
);

// ==========================================
// 3. EXPORTACIÓN DE CONTROLADORES Y MIDDLEWARES
// ==========================================

export const registerUserController = new RegisterUserController(
	registerUserUseCase,
);
export const verifyEmailController = new VerifyEmailController(
	verifyEmailUseCase,
);
export const loginUserController = new LoginUserController(loginUserUseCase);
export const refreshTokenController = new RefreshTokenController(
	refreshTokenUseCase,
);
export const logoutController = new LogoutController(logoutUseCase);
export const logoutAllController = new LogoutAllController(logoutAllUseCase);
export const listSessionsController = new ListSessionsController(
	listSessionsUseCase,
);
export const closeSessionController = new CloseSessionController(
	closeSessionUseCase,
);
export const changePasswordController = new ChangePasswordController(
	changePasswordUseCase,
);
export const googleLoginController = new GoogleLoginController(
	googleLoginUseCase,
);
export const getMeController = new GetMeController(getMeUseCase);
export const resendVerificationController = new ResendVerificationController(
	resendVerificationUseCase,
);
export const forgotPasswordController = new ForgotPasswordController(
	requestPasswordResetUseCase,
);
export const resetPasswordController = new ResetPasswordController(
	resetPasswordUseCase,
);

// Middleware de seguridad compartido
export const authMiddleware = new AuthMiddleware(tokenService);

/**
 * Tarea programada: CleanupJob
 * Gestiona la depuración de registros obsoletos de la base de datos,
 * incluyendo usuarios no verificados y tokens de seguridad expirados.
 */
export const cleanupJob = new CleanupJob(
	userRepository,
	verificationTokenRepository,
	passwordResetTokenRepository,
);
