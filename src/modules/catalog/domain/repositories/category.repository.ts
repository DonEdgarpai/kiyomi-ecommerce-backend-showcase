import type { Category } from "../entitites/category.entity.js";

/**
 * Interface: CategoryRepository
 * Define el contrato estándar para las operaciones de persistencia de categorías.
 * Permite desacoplar la lógica de negocio de la implementación tecnológica
 * (TypeORM, MongoDB, Memoria, etc.).
 */
export interface CategoryRepository {
	/**
	 * Persiste una categoría en el sistema de almacenamiento.
	 * @param category - Instancia de la entidad de dominio Category.
	 */
	save(category: Category): Promise<void>;

	/**
	 * Recupera una categoría mediante su identificador único.
	 * @param id - UUID de la categoría.
	 * @returns La entidad Category si existe, de lo contrario null.
	 */
	findById(id: string): Promise<Category | null>;

	/**
	 * Obtiene la colección completa de categorías.
	 * @returns Un arreglo con todas las categorías registradas.
	 */
	findAll(): Promise<Category[]>;

	/**
	 * Elimina de forma permanente una categoría del sistema.
	 * @param id - Identificador de la categoría a remover.
	 */
	delete(id: string): Promise<void>;
}
