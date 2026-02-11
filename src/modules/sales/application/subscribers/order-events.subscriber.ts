import type { EmailService } from "../../../../shared/domain/services/email-service.interface.js";
import { AppDataSource } from "../../../../shared/infrastructure/database/data-source.js";
import {
	DOMAIN_EVENTS,
	sharedEventBus,
} from "../../../../shared/infrastructure/event-bus.js";
import { createLogger } from "../../../../shared/infrastructure/logger/logger.js";
import { ProductModel } from "../../../catalog/infrastructure/database/product.orm-entity.js";
import { OrderModel } from "../../infrastructure/database/order.orm-entity.js";

const log = createLogger("OrderSubscribers");

export const setupOrderSubscribers = (emailService: EmailService) => {
	sharedEventBus.on(DOMAIN_EVENTS.ORDER_PAID, async ({ orderId, amount }) => {
		try {
			log.debug("Procesando notificaciones de pago exitoso", { orderId });

			const order = await AppDataSource.getRepository(OrderModel).findOne({
				where: { id: orderId },
				relations: ["items", "user"],
			});

			if (!order || !order.user) {
				log.error(
					"Fallo en notificaciones: Orden o Usuario no encontrados en DB",
					new Error("Order context missing"),
					{ orderId },
				);
				return;
			}

			// Preparamos los items formateados para los emails
			const formattedItems = order.items.map((item) => ({
				productId: item.productId,
				productName: item.productName,
				productImage: item.productImage,
				quantity: item.quantity,
				price: item.price,
			}));

			// --- ACCIÓN A: Email de Confirmación al Cliente ---
			await emailService.sendOrderSuccessEmail(
				order.user.email,
				order.id,
				amount,
				order.user.name,
				formattedItems,
			);

			// --- ACCIÓN B: Alerta de Nueva Orden ---

			const adminEmail =
				process.env.ADMIN_EMAIL || "tatianaordonez978@gmail.com";

			await emailService.sendAdminNewOrderNotification(adminEmail, order);

			log.info("Emails de confirmación enviados correctamente", {
				orderId,
				customerEmail: order.user.email,
				adminEmail,
			});
		} catch (error) {
			log.error("Fallo crítico en el flujo de notificación", error as Error, {
				orderId,
			});
		}
	});

	// --- 2. ESCUCHAR FALLO (Revertir Stock) ---
	sharedEventBus.on(DOMAIN_EVENTS.ORDER_FAILED, async ({ orderId, reason }) => {
		log.warn("Iniciando reversión de stock por pago fallido/cancelado", {
			orderId,
			reason,
		});

		const queryRunner = AppDataSource.createQueryRunner();
		await queryRunner.connect();
		await queryRunner.startTransaction();

		try {
			const order = await queryRunner.manager.findOne(OrderModel, {
				where: { id: orderId },
				relations: ["items"],
			});

			if (!order) return;

			for (const item of order.items) {
				await queryRunner.manager.increment(
					ProductModel,
					{ id: item.productId },
					"stock",
					item.quantity,
				);
			}

			await queryRunner.commitTransaction();
			log.info("Inventario restaurado exitosamente", {
				orderId,
				itemsCount: order.items.length,
			});
		} catch (error) {
			await queryRunner.rollbackTransaction();
			log.error(
				"Error fatal en reversión de stock. Se ejecutó Rollback.",
				error as Error,
				{ orderId },
			);
		} finally {
			await queryRunner.release();
		}
	});
};
