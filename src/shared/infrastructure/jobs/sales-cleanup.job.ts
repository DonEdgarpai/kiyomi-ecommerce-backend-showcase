import type { CancelExpiredOrdersUseCase } from "../../../modules/sales/application/cancel-expired-orders.use-case.js";
import { createLogger } from "../../../shared/infrastructure/logger/logger.js";

export class SalesCleanupJob {
	private readonly log = createLogger("SalesCleanupJob");

	constructor(
		private readonly cancelExpiredOrdersUseCase: CancelExpiredOrdersUseCase,
	) {}

	public start(): void {
		const FIVE_MINUTES_MS = 5 * 60 * 1000;

		this.log.info(
			"Scheduler started: Checking expired orders every 5 minutes.",
		);

		setInterval(async () => {
			await this.runCleanup();
		}, FIVE_MINUTES_MS);

		this.runCleanup();
	}

	private async runCleanup(): Promise<void> {
		try {
			this.log.debug("Running maintenance: Looking for expired orders...");
			await this.cancelExpiredOrdersUseCase.execute();
		} catch (error) {
			this.log.error("Error during sales maintenance cycle", error as Error);
		}
	}
}
