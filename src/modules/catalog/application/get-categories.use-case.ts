import type { Category } from "../domain/entitites/category.entity.js";
import type { CategoryRepository } from "../domain/repositories/category.repository.js";

/**
 * Caso de Uso: GetCategoriesUseCase
 * Recupera el listado completo de categorías definidas en el catálogo.
 */
export class GetCategoriesUseCase {
	constructor(private readonly categoryRepository: CategoryRepository) {}

	/**
	 * Ejecuta la consulta de todas las categorías disponibles.
	 * @returns Promesa que resuelve en un arreglo de entidades de dominio 'Category'.
	 */
	async execute(): Promise<Category[]> {
		/**
		 * Acceso a datos:
		 * Se invoca el método de persistencia definido en el contrato del repositorio.
		 * Habitualmente, estos resultados suelen devolverse ordenados alfabéticamente
		 * o por un campo de prioridad definido en la infraestructura.
		 */
		return await this.categoryRepository.findAll();
	}
}
