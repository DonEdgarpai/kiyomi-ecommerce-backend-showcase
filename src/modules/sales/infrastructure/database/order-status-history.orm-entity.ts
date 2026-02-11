import {
	Column,
	CreateDateColumn,
	Entity,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { OrderModel } from "./order.orm-entity.js";

@Entity("order_status_history")
export class OrderStatusHistoryModel {
	@PrimaryGeneratedColumn("uuid")
	id!: string;

	@Column("uuid")
	orderId!: string;

	@Column({ type: "varchar", length: 50 })
	status!: string;

	@CreateDateColumn({ type: "timestamp" })
	createdAt!: Date;

	@ManyToOne(
		() => OrderModel,
		(order) => order.statusHistory,
		{ onDelete: "CASCADE", nullable: false },
	)
	@JoinColumn({ name: "orderId" })
	order!: OrderModel;
}
