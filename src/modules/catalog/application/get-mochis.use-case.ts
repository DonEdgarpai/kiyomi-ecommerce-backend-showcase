import type { Product } from "../domain/entitites/product.entity.js";
import type { ProductRepository } from "../domain/repositories/product.repository.js";

/**
 * Caso de Uso: GetMochisUseCase
 * Se especializa en la recuperación de productos clasificados específicamente como "mochi".
 * Este caso de uso permite segmentar el catálogo para vistas dedicadas a este tipo
 * de producto , optimizando la consulta desde el repositorio.
 */
export class GetMochisUseCase {
	constructor(private readonly productRepository: ProductRepository) {}

	/**
	 * Ejecuta la búsqueda de productos filtrados por tipo.
	 * @returns Promesa que resuelve en un arreglo de entidades 'Product' de tipo mochi.
	 */
	async execute(): Promise<Product[]> {
		/**
		 * Consulta optimizada:
		 * A diferencia de otros filtros, aquí se delega la responsabilidad al
		 * repositorio mediante 'findByType', permitiendo que la base de datos
		 * utilice índices si el campo está indexado, mejorando el rendimiento.
		 */
		return await this.productRepository.findByType("mochi");
	}
}
