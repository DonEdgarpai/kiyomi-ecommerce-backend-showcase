import type { DataSource } from "typeorm";
import { createLogger } from "../../../shared/infrastructure/logger/logger.js";
import { ProductModel } from "../../catalog/infrastructure/database/product.orm-entity.js";
import type { ISalesRepository } from "../domain/repositories/sales.repository.js";
import { OrderStatusHistoryModel } from "../infrastructure/database/order-status-history.orm-entity.js";
import { OrderModel } from "../infrastructure/database/order.orm-entity.js";
/**
 * Caso de Uso: CancelExpiredOrdersUseCase
 * Descripción: libera el stock de órdenes
 * que superaron su tiempo límite de pago.
 */
export class CancelExpiredOrdersUseCase {
	private readonly log = createLogger("CancelExpiredOrdersUseCase");

	constructor(
		private readonly dataSource: DataSource,
		private readonly salesRepository: ISalesRepository,
	) {}

	async execute(): Promise<void> {
		const expiredOrders = await this.salesRepository.findExpiredOrders();
		if (expiredOrders.length === 0) return;

		// Inicialización del QueryRunner para control manual de la transacción
		const queryRunner = this.dataSource.createQueryRunner();
		await queryRunner.connect();
		await queryRunner.startTransaction();

		try {
			for (const order of expiredOrders) {
				// 2. Gestión Atómica de Stock
				for (const item of order.items) {
					await queryRunner.manager.increment(
						ProductModel,
						{ id: item.productId },
						"stock",
						item.quantity,
					);
				}

				// 3. Transición de Estado
				await queryRunner.manager.update(
					OrderModel,
					{ id: order.id },
					{
						status: "CANCELLED",
						updatedAt: new Date(),
					},
				);

				// 4. Auditoría y Trazabilidad
				// Registramos el cambio para que el soporte técnico sepa por qué se canceló.
				await queryRunner.manager.save(OrderStatusHistoryModel, {
					orderId: order.id,
					status: "CANCELLED",
					createdAt: new Date(),
				});

				this.log.debug("Orden procesada individualmente", {
					orderId: order.id,
					itemsCount: order.items.length,
				});
			}

			// Si todo salió bien, confirmamos los cambios de forma definitiva
			await queryRunner.commitTransaction();

			this.log.info("Proceso de limpieza finalizado exitosamente", {
				totalProcessed: expiredOrders.length,
				action: "CLEANUP_EXPIRED_ORDERS_SUCCESS",
			});
		} catch (error) {
			// Si algo falla, la DB vuelve al estado anterior como si nada hubiera pasado
			await queryRunner.rollbackTransaction();
			this.log.error(
				"Fallo crítico en la limpieza de órdenes. Se ejecutó Rollback.",
				error as Error,
				{ totalAttempted: expiredOrders.length },
			);
			throw error;
		} finally {
			// Liberar el recurso de conexión al pool
			await queryRunner.release();
		}
	}
}
