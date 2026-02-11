import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { OrderModel } from "./order.orm-entity.js";

@Entity("order_items")
export class OrderItemModel {
	@PrimaryGeneratedColumn("uuid")
	id!: string;

	@Column("uuid")
	productId!: string;

	@Column("int")
	quantity!: number;

	@Column("decimal", {
		precision: 10,
		scale: 2,
		transformer: {
			to: (value: number) => value,
			from: (value: string) => parseFloat(value),
		},
	})
	price!: number;

	@Column({ type: "varchar", length: 255 })
	productName!: string;

	@Column({ type: "text", nullable: true })
	productImage!: string;

	@Column("uuid")
	orderId!: string;

	@ManyToOne(
		() => OrderModel,
		(order) => order.items,
		{ onDelete: "CASCADE", nullable: false },
	)
	@JoinColumn({ name: "orderId" })
	order!: OrderModel;
}
