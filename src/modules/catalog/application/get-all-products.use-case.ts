import type { Product } from "../domain/entitites/product.entity.js";
import type { ProductRepository } from "../domain/repositories/product.repository.js";

/**
 * Caso de Uso: GetAllProductsUseCase
 * Se encarga de recuperar la totalidad del catálogo de productos disponibles.
 */
export class GetAllProductsUseCase {
	constructor(private readonly productRepository: ProductRepository) {}

	/**
	 * Ejecuta la lógica de recuperación de productos.
	 * @returns Promesa que resuelve en un arreglo de entidades de dominio 'Product'.
	 */
	async execute(): Promise<Product[]> {
		/**
		 * Delegación al repositorio:
		 * La lógica de cómo se recuperan (filtros por defecto, ordenamiento base)
		 * reside en la implementación del repositorio, manteniendo este caso de uso
		 * agnóstico a la base de datos (SQL, NoSQL, etc.).
		 */
		return await this.productRepository.findAll();
	}
}
