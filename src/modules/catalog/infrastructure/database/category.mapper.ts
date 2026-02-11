import { Category } from "../../domain/entitites/category.entity.js";
import { CategoryModel } from "./category.orm-entity.js";

/**
 * Data Mapper: CategoryMapper
 * Implementa el patrón Mapping para transformar datos entre la capa de
 * Dominio y la capa de Persistencia (Infraestructura).
 */
export const CategoryMapper = {
	/**
	 * Convierte un modelo de base de datos (ORM) a una entidad de Dominio.
	 * Se utiliza al recuperar datos (queries).
	 */
	toDomain(model: CategoryModel): Category {
		return new Category(
			model.id,
			model.name,
			model.slug,
			model.description,
			model.createdAt,
			model.updatedAt,
		);
	},

	/**
	 * Convierte una entidad de Dominio a un modelo de persistencia (ORM).
	 * Se utiliza al guardar o actualizar datos (commands).
	 */
	toPersistence(entity: Category): CategoryModel {
		const model = new CategoryModel();
		model.id = entity.id;
		model.name = entity.name;
		model.slug = entity.slug;
		model.description = entity.description;
		model.createdAt = entity.createdAt;
		model.updatedAt = entity.updatedAt;
		return model;
	},
};
