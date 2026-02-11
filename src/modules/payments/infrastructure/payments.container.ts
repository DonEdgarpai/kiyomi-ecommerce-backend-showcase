import type { AuthMiddleware } from "../../../shared/infrastructure/http/middlewares/auth.middleware.js";
import { GetPaymentConfigUseCase } from "../application/get-payment-config.use-case.js";
import { ProcessWebhookUseCase } from "../application/process-webhook.use-case.js";
import type { IPaymentProviderRepository } from "../domain/repositories/payment-provider.repository.js";
import { PaymentController } from "./controllers/payment.controller.js";
import { WompiService } from "./services/wompi.service.js";

export const createPaymentsContainer = (
	paymentProvider: IPaymentProviderRepository,
	authMiddleware: AuthMiddleware,
) => {
	const wompiService = new WompiService();

	// Use Cases
	const getPaymentConfigUseCase = new GetPaymentConfigUseCase(
		paymentProvider,
		wompiService,
	);

	const processWebhookUseCase = new ProcessWebhookUseCase(
		paymentProvider,
		wompiService,
	);

	const controller = new PaymentController(
		getPaymentConfigUseCase,
		processWebhookUseCase,
	);

	return { controller, authMiddleware };
};
