import { createLogger } from "../../../../shared/infrastructure/logger/logger.js";
import type { RecoverOrdersUseCase } from "../../application/recover-orders.use-case.js";

/**
 * SalesRecoveryJob
 * Orquestador de la tarea programada para recuperar ventas abandonadas.
 */
export class SalesRecoveryJob {
	private intervalId: NodeJS.Timeout | null = null;
	private readonly log = createLogger("SalesRecoveryJob");

	constructor(private readonly recoverOrdersUseCase: RecoverOrdersUseCase) {}

	public async start(): Promise<void> {
		if (this.intervalId) {
			this.log.warn(
				"El servicio de recuperación ya se encuentra en ejecución.",
			);
			return;
		}

		const INTERVAL_MINUTES = 15;
		const INTERVAL_MS = INTERVAL_MINUTES * 60 * 1000;

		this.log.info(
			"Iniciando servicio y ejecutando ronda inicial de recuperación...",
		);

		// Ejecución inmediata inicial
		await this.runRecoveryCycle();

		this.log.info(
			`Servicio programado exitosamente cada ${INTERVAL_MINUTES} minutos.`,
		);

		this.intervalId = setInterval(async () => {
			await this.runRecoveryCycle();
		}, INTERVAL_MS);
	}

	/**
	 * Encapsulamos la lógica de ejecución para mantener los logs consistentes
	 */
	private async runRecoveryCycle(): Promise<void> {
		try {
			this.log.debug("Ejecutando ciclo de recuperación de órdenes...");
			await this.recoverOrdersUseCase.execute();
		} catch (error) {
			this.log.error(
				"Error crítico en el ciclo de SalesRecovery",
				error as Error,
				{
					nextRetryIn: "15 minutes",
				},
			);
		}
	}

	public stop(): void {
		if (this.intervalId) {
			clearInterval(this.intervalId);
			this.intervalId = null;
			this.log.info("Servicio de recuperación detenido manualmente.");
		}
	}
}
