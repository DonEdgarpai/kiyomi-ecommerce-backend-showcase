import type { Product } from "../domain/entitites/product.entity.js";
import type { ProductRepository } from "../domain/repositories/product.repository.js";

/**
 * Caso de Uso: GetSushiDulceUseCase
 * Recupera exclusivamente los productos categorizados bajo la línea de "sushi dulce".
 * Este caso de uso facilita la creación de secciones dedicadas a esta categoría
 */
export class GetSushiDulceUseCase {
	constructor(private readonly productRepository: ProductRepository) {}

	/**
	 * Ejecuta la consulta filtrada por la especialidad de sushi dulce.
	 * @returns Promesa que resuelve en un arreglo de entidades 'Product' correspondientes.
	 */
	async execute(): Promise<Product[]> {
		/**
		 * Acceso a datos especializado:
		 * Al igual que con otras categorías específicas, se utiliza 'findByType'
		 * para asegurar que la filtración ocurra en el motor de base de datos,
		 * optimizando los tiempos de respuesta.
		 */
		return await this.productRepository.findByType("sushi-dulce");
	}
}
