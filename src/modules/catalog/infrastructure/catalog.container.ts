import { GetAllProductsUseCase } from "../application/get-all-products.use-case.js";
import { GetBestSellersUseCase } from "../application/get-best-sellers.use-case.js";
import { GetCategoriesUseCase } from "../application/get-categories.use-case.js";
import { GetMochisUseCase } from "../application/get-mochis.use-case.js";
import { GetSpecialProductUseCase } from "../application/get-special-product.use-case.js";
import { GetSushiDulceUseCase } from "../application/get-sushi-dulce.use-case.js";
import { CatalogController } from "./controllers/catalog.controller.js";
import { TypeOrmCategoryRepository } from "./repositories/typeorm-category.repository.js";
import { TypeOrmProductRepository } from "./repositories/typeorm-product.repository.js";

const productRepository = new TypeOrmProductRepository();
const categoryRepository = new TypeOrmCategoryRepository();

// Casos de Uso
const getAllProductsUseCase = new GetAllProductsUseCase(productRepository);
const getMochisUseCase = new GetMochisUseCase(productRepository);
const getSushiDulceUseCase = new GetSushiDulceUseCase(productRepository);
const getBestSellersUseCase = new GetBestSellersUseCase(productRepository);
const getSpecialProductUseCase = new GetSpecialProductUseCase(
	productRepository,
);
const getCategoriesUseCase = new GetCategoriesUseCase(categoryRepository);

// Controlador con todas sus dependencias inyectadas
export const catalogController = new CatalogController(
	getMochisUseCase,
	getSushiDulceUseCase,
	getBestSellersUseCase,
	getSpecialProductUseCase,
	getCategoriesUseCase,
	getAllProductsUseCase,
);

// Exportación para infraestructura (Seeders, Tests, etc)
export { categoryRepository, productRepository };
