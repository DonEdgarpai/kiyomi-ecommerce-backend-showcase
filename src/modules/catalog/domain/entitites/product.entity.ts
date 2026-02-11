import { randomUUID } from "node:crypto";

/**
 * Tipo: ProductType
 * Define las categorías fundamentales de productos soportadas por el sistema.
 * Restringe los valores posibles a nivel de dominio para asegurar consistencia.
 */
export type ProductType = "mochi" | "sushi-dulce";

/**
 * Entidad de Dominio: Product
 * Representa un artículo comercializable dentro del catálogo.
 * Contiene la información técnica, comercial y de inventario necesaria
 * para la operación del negocio.
 */
export class Product {
	constructor(
		public readonly id: string,
		public name: string,
		public description: string,
		public price: number,
		public type: ProductType,
		public categoryId: string,
		public imageUrl: string | null,
		public isSpecial: boolean,
		public isBestSeller: boolean,
		public stock: number,
		public readonly createdAt: Date,
		public updatedAt: Date,
	) {}

	/**
	 * Factory Method: create
	 * Centraliza la creación de productos, asignando identificadores únicos (UUID)
	 * y estableciendo valores por defecto para estados booleanos e inventario.
	 * * @param props - Objeto con las propiedades necesarias para la creación.
	 * @returns Una nueva instancia de la entidad Product.
	 */
	static create(props: {
		name: string;
		description: string;
		price: number;
		type: ProductType;
		categoryId: string;
		stock?: number;
		isSpecial?: boolean;
		isBestSeller?: boolean;
		imageUrl?: string;
	}): Product {
		const now = new Date();
		return new Product(
			randomUUID(),
			props.name,
			props.description,
			props.price,
			props.type,
			props.categoryId,
			props.imageUrl ?? null,
			props.isSpecial ?? false,
			props.isBestSeller ?? false,
			props.stock ?? 0,
			now,
			now,
		);
	}
}
