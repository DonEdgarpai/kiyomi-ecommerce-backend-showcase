import type { Product, ProductType } from "../entitites/product.entity.ts";

/**
 * Interface: ProductRepository
 * Define las operaciones permitidas para la gestión de persistencia de productos.
 * Este contrato garantiza que cualquier implementación de infraestructura cumpla
 * con los requisitos de consulta necesarios para el catálogo.
 */
export interface ProductRepository {
	/**
	 * Registra o actualiza un producto en el almacenamiento persistente.
	 * @param product - Entidad de dominio Product a persistir.
	 */
	save(product: Product): Promise<void>;

	/**
	 * Busca un producto específico por su identificador único.
	 * @param id - UUID del producto.
	 * @returns La entidad Product encontrada o null si no existe.
	 */
	findById(id: string): Promise<Product | null>;

	/**
	 * Recupera el catálogo completo de productos.
	 * @returns Una colección de todas las entidades Product.
	 */
	findAll(): Promise<Product[]>;

	/**
	 * Filtra productos basándose en su clasificación técnica.
	 * Utilizado por GetMochisUseCase y GetSushiDulceUseCase.
	 * @param type - Valor del discriminante ProductType ("mochi" | "sushi-dulce").
	 */
	findByType(type: ProductType): Promise<Product[]>;

	/**
	 * Elimina un producto del sistema mediante su ID.
	 * @param id - Identificador del producto a remover.
	 */
	delete(id: string): Promise<void>;
}
