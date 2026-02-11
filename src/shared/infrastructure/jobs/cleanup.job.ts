import type { PasswordResetTokenRepository } from "../../../modules/auth/domain/repositories/password-reset-token.repository.js";
import type { UserRepository } from "../../../modules/auth/domain/repositories/user.repository.js";
import type { VerificationTokenRepository } from "../../../modules/auth/domain/repositories/verification-token.repository.js";
import { createLogger } from "../../../shared/infrastructure/logger/logger.js";

export class CleanupJob {
	private readonly log = createLogger("CleanupJob");
	constructor(
		private readonly userRepository: UserRepository,
		private readonly tokenRepository: VerificationTokenRepository,
		private readonly resetTokenRepository: PasswordResetTokenRepository,
	) {}

	/**
	 * Inicia los procesos de limpieza automáticos
	 */
	public start(): void {
		this.log.info(
			"Scheduler started: Database maintenance running every hour.",
		); // Ejecutar cada 1 hora
		setInterval(
			async () => {
				await this.runCleanup();
			},
			60 * 60 * 1000,
		);

		// Ejecución inmediata al arrancar el servidor
		this.runCleanup();
	}

	private async runCleanup(): Promise<void> {
		try {
			this.log.debug("Starting database maintenance cycle...");

			const [deletedUsers, deletedTokens, deletedResetTokens] =
				await Promise.all([
					this.userRepository.deleteUnverifiedOldUsers(),
					this.tokenRepository.deleteExpiredTokens(),
					this.resetTokenRepository.deleteExpiredTokens(),
				]);

			if (deletedUsers > 0) {
				this.log.info("Cleanup successful: Removed unverified accounts", {
					count: deletedUsers,
				});
			}

			if (deletedTokens > 0 || deletedResetTokens > 0) {
				this.log.info("Cleanup successful: Removed expired security tokens", {
					verificationTokens: deletedTokens,
					resetTokens: deletedResetTokens,
				});
			}

			this.log.debug("Maintenance cycle finished successfully.");
		} catch (error) {
			this.log.error(
				"Critical error during database maintenance",
				error as Error,
			);
		}
	}
}
