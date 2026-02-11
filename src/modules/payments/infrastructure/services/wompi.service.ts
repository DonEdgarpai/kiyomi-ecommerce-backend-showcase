import axios, { type AxiosInstance } from "axios";
import axiosRetry from "axios-retry";
import { createHash } from "node:crypto";
import { env } from "../../../../shared/infrastructure/config/env.js";
import { createLogger } from "../../../../shared/infrastructure/logger/logger.js";

interface WompiWebhookData {
	transaction: {
		id: string;
		status: string;
		amount_in_cents: number;
		reference: string;
	};
}

/**
 * Service: WompiService
 * Encapsula la lógica de integración con la pasarela Wompi.
 * Maneja la generación de firmas HMAC SHA256 y la comunicación resiliente con la API REST.
 */
export class WompiService {
	private readonly log = createLogger("WompiService");
	private readonly http: AxiosInstance;

	constructor() {
		/**
		 * Configuración de Instancia HTTP Resiliente
		 * Establecemos un timeout de 10 segundos para evitar colgar el event loop.
		 */
		this.http = axios.create({
			baseURL: env.WOMPI_API_URL,
			timeout: 10000,
			headers: {
				Authorization: `Bearer ${env.WOMPI_PRIVATE_KEY}`,
			},
		});

		/**
		 * Estrategia de Reintentos (Exponential Backoff)
		 * Reintenta automáticamente en caso de errores de red o errores 5xx del servidor.
		 */
		axiosRetry(this.http, {
			retries: 3,
			retryCondition: (error) => {
				return (
					axiosRetry.isNetworkOrIdempotentRequestError(error) ||
					(error.response ? error.response.status >= 500 : false)
				);
			},
			retryDelay: (retryCount) => {
				this.log.warn(
					`Reintentando petición a Wompi... Intento #${retryCount}`,
				);
				return retryCount * 2000; // 2s, 4s, 6s
			},
			shouldResetTimeout: true,
		});
	}

	/**
	 * Genera la firma de integridad para el frontend.
	 */
	generateSignature(
		reference: string,
		amountInCents: number,
		expirationTime: string,
	): string {
		const currency = "COP";
		const chain = `${reference}${amountInCents}${currency}${expirationTime}${env.WOMPI_INTEGRITY_SECRET}`;

		this.log.debug("Generando firma de integridad para checkout", {
			reference,
		});
		return createHash("sha256").update(chain).digest("hex");
	}

	/**
	 * Verifica la autenticidad de las notificaciones de Wompi.
	 */
	isValidWebhookSignature(
		data: WompiWebhookData,
		receivedChecksum: string,
		timestamp: number,
	): boolean {
		const { id, status, amount_in_cents } = data.transaction;
		// Cadena de validación según documentación oficial de Webhooks Wompi
		const chain = `${id}${status}${amount_in_cents}${timestamp}${env.WOMPI_EVENTS_SECRET}`;
		const generatedChecksum = createHash("sha256").update(chain).digest("hex");

		const isValid = generatedChecksum === receivedChecksum;

		if (!isValid) {
			this.log.warn("ALERTA: Discrepancia en firma de webhook detectada", {
				transactionId: id,
				receivedChecksum,
				expected: generatedChecksum,
			});
		}

		return isValid;
	}

	/**
	 * Realiza una petición GET autenticada para validar el estado de una transacción.
	 * Implementa el patrón de Doble Verificación.
	 */
	async getTransactionDetails(transactionId: string) {
		try {
			const response = await this.http.get(`/transactions/${transactionId}`);

			this.log.info("Consulta de transacción exitosa en Wompi API", {
				transactionId,
			});

			return response.data.data;
		} catch (error: any) {
			const isTimeout = error.code === "ECONNABORTED";

			this.log.error(
				isTimeout
					? "Timeout excedido con Wompi API"
					: "Error definitivo en comunicación con Wompi",
				error as Error,
				{
					transactionId,
					httpStatus: error.response?.status,
					wompiError: error.response?.data?.error?.type || "NETWORK_ERROR",
				},
			);

			throw new Error(
				"No se pudo verificar la transacción con el proveedor después de varios intentos.",
			);
		}
	}
}
