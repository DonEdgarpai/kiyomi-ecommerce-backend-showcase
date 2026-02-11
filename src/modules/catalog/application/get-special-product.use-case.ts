import type { Product } from "../domain/entitites/product.entity.js";
import type { ProductRepository } from "../domain/repositories/product.repository.js";

/**
 * Caso de Uso: GetSpecialProductUseCase
 * Recupera el producto marcado como "especial" dentro del catálogo.
 * Este caso de uso es ideal para obtener el producto principal de una campaña,
 * un lanzamiento exclusivo o el ítem destacado en el banner principal (Hero section).
 */
export class GetSpecialProductUseCase {
	constructor(private readonly productRepository: ProductRepository) {}

	/**
	 * Ejecuta la lógica de búsqueda del producto especial.
	 * @returns Promesa que resuelve en la entidad 'Product' si existe, o 'null' en caso contrario.
	 */
	async execute(): Promise<Product | null> {
		/**
		 * Lógica de selección:
		 * Actualmente recupera el listado completo y busca la primera coincidencia.
		 * IMPLEMENTAR FINDONEBYSPECIAL PARA EVITAR CARGA EN MEMORIA
		 */
		const all = await this.productRepository.findAll();

		// Retorna el primer producto que cumpla la condición isSpecial
		return all.find((p) => p.isSpecial) || null;
	}
}
