import { Category } from "../../../modules/catalog/domain/entitites/category.entity.js";
import {
	Product,
	type ProductType,
} from "../../../modules/catalog/domain/entitites/product.entity.js";
import {
	categoryRepository,
	productRepository,
} from "../../../modules/catalog/infrastructure/catalog.container.js";
import { AppDataSource } from "./data-source.js";

async function seed() {
	try {
		console.log("Iniciando el sembrado de datos (Seed) Enterprise...");

		if (!AppDataSource.isInitialized) {
			await AppDataSource.initialize();
		}

		// --- 1. CATEGORÍAS ---
		console.log("Creando categorías...");
		const catEspecial = Category.create("Especial Kiyomi", "Sección especial");
		const catClasicos = Category.create("Clásicos", "Sabores tradicionales");
		const catFavoritos = Category.create("Favoritos", "Los preferidos");
		const catEspeciales = Category.create("Especiales", "Sabores únicos");
		const catPremium = Category.create("Premium", "Línea de lujo");

		await categoryRepository.save(catEspecial);
		await categoryRepository.save(catClasicos);
		await categoryRepository.save(catFavoritos);
		await categoryRepository.save(catEspeciales);
		await categoryRepository.save(catPremium);

		// --- 2. PRODUCTOS ---
		console.log("Insertando productos con Stock inicial...");

		interface SeedProduct {
			name: string;
			desc: string;
			price: number;
			type: ProductType;
			catId: string;
			isSpecial: boolean;
			isBest: boolean;
			stock: number;
		}

		const productsToSave: SeedProduct[] = [
			// --- MOCHIS ---
			{
				name: "Mochi de Kiyomi",
				desc: "¡Nuestro mochi más especial!",
				price: 4000,
				type: "mochi",
				catId: catEspecial.id,
				isSpecial: true,
				isBest: true,
				stock: 50,
			},
			{
				name: "Mochi de Mango",
				desc: "Suave masa de arroz rellena de frescura tropical",
				price: 2500,
				type: "mochi",
				catId: catClasicos.id,
				isSpecial: false,
				isBest: false,
				stock: 40,
			},
			{
				name: "Mochi de Fresa",
				desc: "El balance perfecto entre dulce y frutal",
				price: 2500,
				type: "mochi",
				catId: catClasicos.id,
				isSpecial: false,
				isBest: false,
				stock: 40,
			},
			{
				name: "Mochi de Nutella",
				desc: "Relleno cremoso de nutella",
				price: 2500,
				type: "mochi",
				catId: catFavoritos.id,
				isSpecial: false,
				isBest: true,
				stock: 35,
			},
			{
				name: "Mochi de Arequipe",
				desc: "Nuestra versión con el toque dulce local",
				price: 2500,
				type: "mochi",
				catId: catFavoritos.id,
				isSpecial: false,
				isBest: false,
				stock: 30,
			},
			{
				name: "Mochi de Oreo",
				desc: "Cremoso relleno de galleta oreo triturada",
				price: 2500,
				type: "mochi",
				catId: catEspeciales.id,
				isSpecial: false,
				isBest: false,
				stock: 45,
			},

			// --- SUSHI DULCE ---
			{
				name: "Sushi de Fresa y Nutella",
				desc: "Arroz de coco, fresa fresca y un toque de nutella",
				price: 8000,
				type: "sushi-dulce",
				catId: catClasicos.id,
				isSpecial: false,
				isBest: true,
				stock: 20,
			},
			{
				name: "Sushi de Mango y Maracuyá",
				desc: "Explosión tropical en cada bocado",
				price: 8000,
				type: "sushi-dulce",
				catId: catClasicos.id,
				isSpecial: false,
				isBest: false,
				stock: 20,
			},
			{
				name: "Sushi de Chocolate y Frambuesa",
				desc: "Elegante combinación de chocolate belga y frambuesas",
				price: 9000,
				type: "sushi-dulce",
				catId: catPremium.id,
				isSpecial: false,
				isBest: false,
				stock: 15,
			},
			{
				name: "Sushi de Cheesecake y Arándanos",
				desc: "Cremoso cheesecake envuelto con arándanos frescos",
				price: 9500,
				type: "sushi-dulce",
				catId: catPremium.id,
				isSpecial: false,
				isBest: true,
				stock: 15,
			},
			{
				name: "Sushi de Oreo",
				desc: "Deliciosa crepa rellena con galleta oreo y crema",
				price: 9000,
				type: "sushi-dulce",
				catId: catEspeciales.id,
				isSpecial: false,
				isBest: false,
				stock: 25,
			},
		];

		for (const p of productsToSave) {
			const productEntity = Product.create({
				name: p.name,
				description: p.desc,
				price: p.price,
				type: p.type,
				categoryId: p.catId,
				isSpecial: p.isSpecial,
				isBestSeller: p.isBest,
				stock: p.stock,
			});

			await productRepository.save(productEntity);
		}

		console.log(
			"Base de datos de Kiyomi poblada con Stock y Categorías con éxito",
		);
		process.exit(0);
	} catch (error) {
		console.error("Error en el seed:", error);
		process.exit(1);
	}
}

seed();
