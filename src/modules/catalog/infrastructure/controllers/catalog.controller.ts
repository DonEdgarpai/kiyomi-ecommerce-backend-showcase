import type { Request, Response } from "express";
import type { GetAllProductsUseCase } from "../../application/get-all-products.use-case.js";
import type { GetBestSellersUseCase } from "../../application/get-best-sellers.use-case.js";
import type { GetCategoriesUseCase } from "../../application/get-categories.use-case.js";
import type { GetMochisUseCase } from "../../application/get-mochis.use-case.js";
import type { GetSpecialProductUseCase } from "../../application/get-special-product.use-case.js";
import type { GetSushiDulceUseCase } from "../../application/get-sushi-dulce.use-case.js";

/**
 * Interface Adapter: CatalogController
 * Actúa como el punto de entrada para todas las consultas relacionadas con el catálogo.
 * Transforma las peticiones HTTP en llamadas a los Casos de Uso de la capa de Aplicación.
 */
export class CatalogController {
	constructor(
		private readonly getMochisUseCase: GetMochisUseCase,
		private readonly getSushiDulceUseCase: GetSushiDulceUseCase,
		private readonly getBestSellersUseCase: GetBestSellersUseCase,
		private readonly getSpecialProductUseCase: GetSpecialProductUseCase,
		private readonly getCategoriesUseCase: GetCategoriesUseCase,
		private readonly getAllProductsUseCase: GetAllProductsUseCase,
	) {
		/**
		 * Importante: Hacemos el binding de los métodos en el constructor
		 */
		this.getAllProducts = this.getAllProducts.bind(this);
		this.getMochis = this.getMochis.bind(this);
		this.getSushiDulce = this.getSushiDulce.bind(this);
		this.getBestSellers = this.getBestSellers.bind(this);
		this.getSpecialProduct = this.getSpecialProduct.bind(this);
		this.getCategories = this.getCategories.bind(this);
	}

	async getAllProducts(_req: Request, res: Response): Promise<void> {
		const products = await this.getAllProductsUseCase.execute();
		res.json(products);
	}

	async getMochis(_req: Request, res: Response): Promise<void> {
		const mochis = await this.getMochisUseCase.execute();
		res.json(mochis);
	}

	async getSushiDulce(_req: Request, res: Response): Promise<void> {
		const sushi = await this.getSushiDulceUseCase.execute();
		res.json(sushi);
	}

	async getBestSellers(_req: Request, res: Response): Promise<void> {
		const bestSellers = await this.getBestSellersUseCase.execute();
		res.json(bestSellers);
	}

	async getSpecialProduct(_req: Request, res: Response): Promise<void> {
		const special = await this.getSpecialProductUseCase.execute();
		res.json(special);
	}

	async getCategories(_req: Request, res: Response): Promise<void> {
		const categories = await this.getCategoriesUseCase.execute();
		res.json(categories);
	}
}
