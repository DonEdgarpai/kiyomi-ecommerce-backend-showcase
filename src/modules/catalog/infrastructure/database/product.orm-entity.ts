import {
	Column,
	CreateDateColumn,
	Entity,
	JoinColumn,
	ManyToOne,
	PrimaryColumn,
	UpdateDateColumn,
} from "typeorm";
import { CategoryModel } from "./category.orm-entity.js";

/**
 * Modelo ORM: ProductModel
 * Define la estructura de la tabla "products" y sus relaciones.
 * Utiliza decoradores de TypeORM para mapear tipos de datos de base de datos
 * a propiedades de clase de TypeScript.
 */
@Entity("products")
export class ProductModel {
	@PrimaryColumn({ type: "uuid" })
	id!: string;

	@Column({ type: "varchar" })
	name!: string;

	@Column({ type: "text" })
	description!: string;

	@Column({ type: "decimal", precision: 10, scale: 0 })
	price!: number;

	@Column({ type: "varchar" })
	type!: string;

	@Column({ type: "uuid" })
	categoryId!: string;

	/**
	 * Relación ManyToOne:
	 * Muchos productos pertenecen a una categoría.
	 * @JoinColumn vincula explícitamente la columna física 'categoryId'
	 * con esta relación de objeto.
	 */
	@ManyToOne(() => CategoryModel, { eager: false })
	@JoinColumn({ name: "categoryId" })
	category!: CategoryModel;

	@Column({ type: "varchar", nullable: true })
	imageUrl!: string | null;

	@Column({ type: "boolean", default: false })
	isSpecial!: boolean;

	@Column({ type: "boolean", default: false })
	isBestSeller!: boolean;

	@Column({ type: "int", default: 0 })
	stock!: number;

	@CreateDateColumn({ type: "timestamp" })
	createdAt!: Date;

	@UpdateDateColumn({ type: "timestamp" })
	updatedAt!: Date;
}
