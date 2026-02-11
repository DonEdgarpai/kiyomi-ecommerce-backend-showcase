import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { ProductModel } from "../../../catalog/infrastructure/database/product.orm-entity.js";
// Importamos solo el TIPO
import type { CartModel } from "./cart.orm-entity.js";

@Entity("cart_items")
export class CartItemModel {
	@PrimaryGeneratedColumn("uuid")
	id!: string;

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
	priceAtAddition!: number;

	@Column("varchar", { length: 255, nullable: true })
	productName!: string;

	@Column("text", { nullable: true })
	productImage!: string;

	@Column("uuid")
	cartId!: string;

	@Column("uuid")
	productId!: string;

	@ManyToOne("CartModel", (cart: CartModel) => cart.items, {
		onDelete: "CASCADE",
		nullable: false,
	})
	@JoinColumn({ name: "cartId" })
	cart!: CartModel;

	@ManyToOne(() => ProductModel)
	@JoinColumn({ name: "productId" })
	product!: ProductModel;
}
