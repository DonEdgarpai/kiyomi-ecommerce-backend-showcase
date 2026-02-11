import type { Repository } from "typeorm";
import { AppDataSource } from "../../../../shared/infrastructure/database/data-source.js";
import type {
	Product,
	ProductType,
} from "../../domain/entitites/product.entity.js";
import type { ProductRepository } from "../../domain/repositories/product.repository.js";
import { ProductMapper } from "../database/product.mapper.js";
import { ProductModel } from "../database/product.orm-entity.js";

/**
 * Infraestructura: TypeOrmProductRepository
 * Implementación de persistencia para productos.
 */
export class TypeOrmProductRepository implements ProductRepository {
	private repository: Repository<ProductModel>;

	constructor() {
		this.repository = AppDataSource.getRepository(ProductModel);
	}

	async save(product: Product): Promise<void> {
		const model = ProductMapper.toPersistence(product);
		await this.repository.save(model);
	}

	/**
	 * Recupera un producto y su categoría asociada.
	 */
	async findById(id: string): Promise<Product | null> {
		const model = await this.repository.findOne({
			where: { id },
			relations: ["category"],
		});
		return model ? ProductMapper.toDomain(model) : null;
	}

	/**
	 * Obtiene todo el catálogo con nombres de categoría resueltos.
	 */
	async findAll(): Promise<Product[]> {
		const models = await this.repository.find({
			relations: ["category"],
		});
		return models.map(ProductMapper.toDomain);
	}

	/**
	 * Filtrado por tipo (mochi/sushi-dulce) delegado a la base de datos.
	 */
	async findByType(type: ProductType): Promise<Product[]> {
		const models = await this.repository.find({
			where: { type },
			relations: ["category"],
		});
		return models.map(ProductMapper.toDomain);
	}

	async delete(id: string): Promise<void> {
		await this.repository.delete(id);
	}
}
