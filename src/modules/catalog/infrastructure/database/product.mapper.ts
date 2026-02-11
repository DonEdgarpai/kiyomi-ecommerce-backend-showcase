import {
	Product,
	type ProductType,
} from "../../domain/entitites/product.entity.js";
import { ProductModel } from "./product.orm-entity.js";

/**
 * Data Mapper: ProductMapper
 * Transforma datos entre el modelo relacional de la DB (ProductModel)
 * y la entidad de negocio (Product).
 */
export const ProductMapper = {
	toDomain(model: ProductModel): Product {
		return new Product(
			model.id,
			model.name,
			model.description,
			Number(model.price),
			model.type as ProductType,
			/**
			 * Resolución de Categoría
			 */
			model.category ? model.category.name : model.categoryId,
			model.imageUrl,
			model.isSpecial,
			model.isBestSeller,
			model.stock,
			model.createdAt,
			model.updatedAt,
		);
	},

	toPersistence(entity: Product): ProductModel {
		const model = new ProductModel();
		// Mapeo directo de campos de dominio a columnas de base de datos
		model.id = entity.id;
		model.name = entity.name;
		model.description = entity.description;
		model.price = entity.price;
		model.type = entity.type;
		model.categoryId = entity.categoryId;
		model.imageUrl = entity.imageUrl;
		model.isSpecial = entity.isSpecial;
		model.isBestSeller = entity.isBestSeller;
		model.stock = entity.stock;
		model.createdAt = entity.createdAt;
		model.updatedAt = entity.updatedAt;
		return model;
	},
};
