import { DataSource } from "typeorm";
// --- Entidades de Catalog ---
import { CategoryModel } from "../../../modules/catalog/infrastructure/database/category.orm-entity.js";
import { ProductModel } from "../../../modules/catalog/infrastructure/database/product.orm-entity.js";
import { CartModel } from "../../../modules/sales/infrastructure/database/cart.orm-entity.js";
// --- Entidades de Sales (NUEVAS) ---
import { CartItemModel } from "../../../modules/sales/infrastructure/database/cart-item.orm-entity.js";
import { OrderItemModel } from "../../../modules/sales/infrastructure/database/order-item.orm-entity.js";
import { OrderStatusHistoryModel } from "../../../modules/sales/infrastructure/database/order-status-history.orm-entity.js";
import { OrderModel } from "../../../modules/sales/infrastructure/database/order.orm-entity.js";
import { env } from "../config/env.js";
import { PasswordResetTokenOrmEntity } from "./entities/password-reset-token.orm-entity.js";
import { RefreshTokenORM } from "./entities/refresh-token.orm.js";
// --- Entidades de Auth ---
import { UserOrmEntity } from "./entities/user.orm-entity.js";
import { VerificationTokenORM } from "./entities/verification-token.orm.js";

export const AppDataSource = new DataSource({
	type: "postgres",
	host: env.DB_HOST,
	port: env.DB_PORT,
	username: env.DB_USER,
	password: env.DB_PASSWORD,
	database: env.DB_NAME,
	synchronize: false,
	logging: false,
	entities: [
		// Auth
		UserOrmEntity,
		RefreshTokenORM,
		VerificationTokenORM,
		PasswordResetTokenOrmEntity,
		// Catalog
		ProductModel,
		CategoryModel,
		// Sales
		CartModel,
		CartItemModel,
		OrderStatusHistoryModel,
		OrderModel,
		OrderItemModel,
	],
	migrations: [],
});
