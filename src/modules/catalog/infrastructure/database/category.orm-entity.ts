import {
	Column,
	CreateDateColumn,
	Entity,
	PrimaryColumn,
	UpdateDateColumn,
} from "typeorm";

/**
 * Modelo ORM: CategoryModel
 * Representa la tabla "categories" en la base de datos.
 * Esta clase está acoplada a TypeORM y se encarga exclusivamente de la persistencia.
 */
@Entity("categories")
export class CategoryModel {
	@PrimaryColumn({ type: "uuid" })
	id!: string;

	@Column({ type: "varchar" })
	name!: string;

	/**
	 * El slug es único y se utiliza para búsquedas amigables en el frontend.
	 * Se genera automáticamente en la entidad de dominio antes de llegar aquí.
	 */
	@Column({ type: "varchar", unique: true })
	slug!: string;

	@Column({ type: "text", nullable: true })
	description!: string | null;

	@CreateDateColumn({ type: "timestamp" })
	createdAt!: Date;

	@UpdateDateColumn({ type: "timestamp" })
	updatedAt!: Date;
}
