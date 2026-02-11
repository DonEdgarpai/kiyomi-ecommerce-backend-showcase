import { randomUUID } from "node:crypto";

/**
 * Entidad de Dominio: Category
 * Representa la clasificación jerárquica de los productos en el catálogo.
 * Incluye lógica de negocio para la normalización de identificadores amigables (slugs).
 */
export class Category {
	constructor(
		public readonly id: string,
		public name: string,
		public slug: string,
		public description: string | null,
		public readonly createdAt: Date,
		public updatedAt: Date,
	) {}

	/**
	 * Factory Method: create
	 * Patrón de creación para instanciar nuevas categorías con valores por defecto
	 * y lógica de transformación para el slug.
	 * @param name - Nombre de la categoría (ej. "Mochis Especiales").
	 * @param description - Opcionalmente, una descripción detallada.
	 * @returns Una nueva instancia de Category.
	 */
	static create(name: string, description?: string): Category {
		const now = new Date();

		/**
		 * Lógica de Generación de Slug:
		 * 1. Convierte a minúsculas.
		 * 2. Normaliza caracteres (elimina acentos/diacríticos).
		 * 3. Remueve caracteres especiales no alfanuméricos.
		 * 4. Sustituye espacios por guiones.
		 */
		const slug = name
			.toLowerCase()
			.trim()
			.normalize("NFD")
			.replace(/[\u0300-\u036f]/g, "")
			.replace(/[^a-z0-9\s-]/g, "")
			.replace(/\s+/g, "-");

		return new Category(
			randomUUID(),
			name,
			slug,
			description ?? null,
			now,
			now,
		);
	}
}
