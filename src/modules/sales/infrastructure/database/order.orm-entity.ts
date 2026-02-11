import {
	Column,
	CreateDateColumn,
	Entity,
	JoinColumn,
	ManyToOne,
	OneToMany,
	PrimaryColumn,
	UpdateDateColumn,
} from "typeorm";
import { UserOrmEntity } from "../../../../shared/infrastructure/database/entities/user.orm-entity.js";
import type { OrderStatus } from "../../domain/entities/order.entity.js";
import { OrderItemModel } from "./order-item.orm-entity.js";
import { OrderStatusHistoryModel } from "./order-status-history.orm-entity.js";

@Entity("orders")
export class OrderModel {
	@PrimaryColumn("uuid")
	id!: string;

	@Column("uuid")
	userId!: string;

	@ManyToOne(() => UserOrmEntity)
	@JoinColumn({ name: "userId" })
	user!: UserOrmEntity;

	@Column({ type: "uuid", unique: true })
	cartId!: string;

	@Column({
		type: "enum",
		enum: ["PENDING", "PAID", "SHIPPED", "CANCELLED", "DECLINED"],
		default: "PENDING",
	})
	status!: OrderStatus;

	@Column("decimal", {
		precision: 10,
		scale: 2,
		transformer: {
			to: (value: number) => value,
			from: (value: string) => parseFloat(value),
		},
	})
	total!: number;

	@Column("jsonb")
	buyer!: {
		fullName: string;
		phone: string;
		email?: string;
	};

	@Column("jsonb")
	delivery!: {
		address: string;
		city: string;
		notes?: string;
	};

	@Column({ type: "boolean", default: false })
	recoveryEmailSent!: boolean;

	@OneToMany(
		() => OrderItemModel,
		(item) => item.order,
		{ cascade: true, eager: true },
	)
	items!: OrderItemModel[];

	@OneToMany(
		() => OrderStatusHistoryModel,
		(history) => history.order,
		{ cascade: true },
	)
	statusHistory!: OrderStatusHistoryModel[];

	@Column({ type: "timestamp", nullable: false })
	expiresAt!: Date;

	@CreateDateColumn({ type: "timestamp" })
	createdAt!: Date;

	@UpdateDateColumn({ type: "timestamp" })
	updatedAt!: Date;
}
