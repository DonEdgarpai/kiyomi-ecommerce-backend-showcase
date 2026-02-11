import {
	Column,
	CreateDateColumn,
	Entity,
	OneToMany,
	PrimaryColumn,
	UpdateDateColumn,
} from "typeorm";
// Importamos solo el TIPO para evitar la carga circular en tiempo de ejecución
import type { CartItemModel } from "./cart-item.orm-entity.js";

@Entity("carts")
export class CartModel {
	@PrimaryColumn("uuid")
	id!: string;

	@Column("uuid", { unique: true })
	userId!: string;

	@OneToMany("CartItemModel", (item: CartItemModel) => item.cart, {
		cascade: true,
		eager: true,
	})
	items!: CartItemModel[];

	@CreateDateColumn({ type: "timestamp" })
	createdAt!: Date;

	@UpdateDateColumn({ type: "timestamp" })
	updatedAt!: Date;
}
