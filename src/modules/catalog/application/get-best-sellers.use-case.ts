import type { Product } from "../domain/entitites/product.entity.js";
import type { ProductRepository } from "../domain/repositories/product.repository.js";

/**
 * Caso de Uso: GetBestSellersUseCase
 * Responsable de filtrar y retornar únicamente los productos marcados como "Best Sellers"..
 */
export class GetBestSellersUseCase {
	constructor(private readonly productRepository: ProductRepository) {}

	/**
	 * Ejecuta la lógica de filtrado de productos destacados.
	 * @returns Promesa que resuelve en un arreglo de productos con el atributo 'isBestSeller' activo.
	 */
	async execute(): Promise<Product[]> {
		/**
		 * Recuperación y filtrado:
		 * Actualmente recupera todos los productos y filtra en memoria.
		 * Nota: En catálogos extensos, se recomienda mover este filtro directamente
		 * al Repositorio para optimizar el rendimiento de la consulta a la base de datos.
		 */
		const all = await this.productRepository.findAll();

		// Filtro isBestSeller activa
		return all.filter((p) => p.isBestSeller);
	}
}
