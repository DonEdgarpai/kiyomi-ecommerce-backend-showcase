import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type Express } from "express";
import passport from "passport";

// Auth & Shared
import {
	authMiddleware,
	cleanupJob,
} from "../modules/auth/infrastructure/auth.container.js";
import authRoutes from "../modules/auth/infrastructure/routes/auth.routes.js";
import { configureGooglePassport } from "../modules/auth/infrastructure/strategies/passport-google.strategy.js";

// Catalog
import { catalogRouter } from "../modules/catalog/infrastructure/routes/catalog.routes.js";

// Payments (Pagos)
import { createPaymentsContainer } from "../modules/payments/infrastructure/payments.container.js";
import { setupPaymentRoutes } from "../modules/payments/infrastructure/routes/payment.routes.js";
import { setupOrderSubscribers } from "../modules/sales/application/subscribers/order-events.subscriber.js";
import { PaymentProviderAdapter } from "../modules/sales/infrastructure/repositories/payment-provider.adapter.js";

// Sales (Ventas)
import salesRouter from "../modules/sales/infrastructure/routes/sales.routes.js";
import {
	salesCleanupJob,
	salesRecoveryJob,
	salesRepository,
} from "../modules/sales/infrastructure/sales.container.js";

// Infrastructure Shared (NUEVOS IMPORTS)
import { AppDataSource } from "../shared/infrastructure/database/data-source.js";
import { globalErrorMiddleware } from "../shared/infrastructure/http/middlewares/erros.middleware.js";
import { requestIdMiddleware } from "../shared/infrastructure/http/middlewares/requestId.middleware.js";
import { createLogger } from "../shared/infrastructure/logger/logger.js";
import { resendEmailService } from "../shared/infrastructure/services/nodemailer-email.service.js";

// Creamos un logger específico para el ciclo de vida del servidor
const serverLog = createLogger("Server");

export async function createServer(): Promise<Express> {
	// 1. Inicialización de Base de Datos
	try {
		await AppDataSource.initialize();
		serverLog.info("Database connected successfully");
	} catch (error) {
		serverLog.error("Error during Data Source initialization", error as Error);
		process.exit(1);
	}

	setupOrderSubscribers(resendEmailService);

	// 2. Iniciar Jobs de Mantenimiento
	cleanupJob.start();
	salesCleanupJob.start();
	salesRecoveryJob.start();
	serverLog.info("All maintenance jobs started (Auth, Cleanup, Recovery)");

	const app = express();

	// 3. Middlewares de Configuración Básica
	app.set("trust proxy", 1);

	// Agregamos X-Request-Id a los headers permitidos en CORS
	app.use(
		cors({
			origin: ["http://localhost:3000", "https://kiyomi-web.vercel.app"],
			credentials: true,
			methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
			allowedHeaders: ["Content-Type", "Authorization", "X-Request-Id"],
		}),
	);

	app.use(express.json());
	app.use(cookieParser());

	// 4. IDENTIFICACIÓN DE PETICIONES (Nivel Enterprise)
	// Esto genera un ID único para cada request que entra
	app.use(requestIdMiddleware);

	// 5. Autenticación & Estrategias
	app.use(passport.initialize());
	configureGooglePassport();

	// 6. Preparación de Módulos
	const paymentBridge = new PaymentProviderAdapter(salesRepository);
	const { controller: paymentController } = createPaymentsContainer(
		paymentBridge,
		authMiddleware,
	);

	// 7. Definición de Rutas
	app.use("/auth", authRoutes);
	app.use("/catalog", catalogRouter);
	app.use("/sales", salesRouter);
	app.use("/payments", setupPaymentRoutes(paymentController, authMiddleware));

	serverLog.info("Payments module initialized with Wompi");

	// 8. MANEJO DE ERRORES GLOBAL (Fundamental)
	// Este DEBE ser el último middleware para atrapar errores de las rutas de arriba
	app.use(globalErrorMiddleware);

	serverLog.info("Kiyomi Backend is ready!");

	return app;
}
