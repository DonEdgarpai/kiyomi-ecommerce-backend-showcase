import { AppDataSource } from "../../../shared/infrastructure/database/data-source.js";
import { SalesCleanupJob } from "../../../shared/infrastructure/jobs/sales-cleanup.job.js";
import { resendEmailService } from "../../../shared/infrastructure/services/nodemailer-email.service.js";
import { userRepository } from "../../auth/infrastructure/auth.container.js";
import { TypeOrmProductRepository } from "../../catalog/infrastructure/repositories/typeorm-product.repository.js";

// CASOS DE USO
import { AddToCartUseCase } from "../application/add-to-cart.use-case.js";
import { CancelExpiredOrdersUseCase } from "../application/cancel-expired-orders.use-case.js";
import { CancelUserOrderUseCase } from "../application/cancel-order.use.case.js";
import { CheckoutUseCase } from "../application/checkout.use-case.js";
import { GetCartUseCase } from "../application/get-cart.use-case.js";
import { GetOrderByIdUseCase } from "../application/get-order-by-id.use-case.js";
import { GetOrdersByUserUseCase } from "../application/get-orders-by-user.use-case.js";
import { RecoverOrdersUseCase } from "../application/recover-orders.use-case.js";

// INFRAESTRUCTURA
import { SalesController } from "./controllers/sales.controller.js";
import { SalesRecoveryJob } from "./jobs/sales-recovery.job.js";
import { TypeORMSalesRepository } from "./repositories/typeorm-sales.repository.js";

// --- 1. REPOSITORIOS ---
const salesRepository = new TypeORMSalesRepository();
const productRepository = new TypeOrmProductRepository();

// --- 2. CASOS DE USO ---

// Gestión de Carrito y Órdenes
const addToCartUseCase = new AddToCartUseCase(
	salesRepository,
	productRepository,
);
const getCartUseCase = new GetCartUseCase(salesRepository);
const checkoutUseCase = new CheckoutUseCase(AppDataSource, salesRepository);
const getOrdersByUserUseCase = new GetOrdersByUserUseCase(salesRepository);
const getOrderByIdUseCase = new GetOrderByIdUseCase(salesRepository);

const cancelUserOrderUseCase = new CancelUserOrderUseCase(salesRepository);

// cleanup
export const cancelExpiredOrdersUseCase = new CancelExpiredOrdersUseCase(
	AppDataSource,
	salesRepository,
);

// recovery
const recoverOrdersUseCase = new RecoverOrdersUseCase(
	salesRepository,
	userRepository,
	resendEmailService,
);

// jobs
export const salesCleanupJob = new SalesCleanupJob(cancelExpiredOrdersUseCase);
export const salesRecoveryJob = new SalesRecoveryJob(recoverOrdersUseCase);

// --- CONTROLADOR ---
export const salesController = new SalesController(
	addToCartUseCase,
	checkoutUseCase,
	getCartUseCase,
	getOrdersByUserUseCase,
	getOrderByIdUseCase,
	cancelUserOrderUseCase,
);

export { salesRepository };
