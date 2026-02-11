import type { Repository } from "typeorm";
import { AppDataSource } from "../../../../shared/infrastructure/database/data-source.js";
import type { Category } from "../../domain/entitites/category.entity.js";
import type { CategoryRepository } from "../../domain/repositories/category.repository.js";
import { CategoryMapper } from "../database/category.mapper.js";
import { CategoryModel } from "../database/category.orm-entity.js";

/**
 * Infraestructura: TypeOrmCategoryRepository
 * Implementación concreta del contrato 'CategoryRepository' utilizando TypeORM.
 * Gestiona la persistencia de las categorías en la base de datos relacional.
 */
export class TypeOrmCategoryRepository implements CategoryRepository {
	private repository: Repository<CategoryModel>;

	constructor() {
		/**
		 * Se obtiene el repositorio específico de TypeORM desde el DataSource central.
		 */
		this.repository = AppDataSource.getRepository(CategoryModel);
	}

	/**
	 * Persiste una categoría.
	 */
	async save(category: Category): Promise<void> {
		const model = CategoryMapper.toPersistence(category);
		await this.repository.save(model);
	}

	/**
	 * Busca por ID. Retorna la entidad de dominio mapeada o null.
	 */
	async findById(id: string): Promise<Category | null> {
		const model = await this.repository.findOneBy({ id });
		return model ? CategoryMapper.toDomain(model) : null;
	}

	/**
	 * Recupera todas las categorías.
	 */
	async findAll(): Promise<Category[]> {
		const models = await this.repository.find();
		return models.map(CategoryMapper.toDomain);
	}

	/**
	 * Elimina el registro por ID de forma física en la DB.
	 */
	async delete(id: string): Promise<void> {
		await this.repository.delete(id);
	}
}
