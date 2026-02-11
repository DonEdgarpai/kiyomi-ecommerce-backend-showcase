import { Router } from "express";
import { catalogController } from "../catalog.container.js";

// Se agrega el tipo : Router para evitar el error TS2742
const router: Router = Router();

/**
 * Rutas de Catálogo
 */
router.get("/products", (req, res) =>
	catalogController.getAllProducts(req, res),
);
router.get("/mochis", (req, res) => catalogController.getMochis(req, res));
router.get("/sushi-dulce", (req, res) =>
	catalogController.getSushiDulce(req, res),
);
router.get("/best-sellers", (req, res) =>
	catalogController.getBestSellers(req, res),
);
router.get("/special", (req, res) =>
	catalogController.getSpecialProduct(req, res),
);
router.get("/categories", (req, res) =>
	catalogController.getCategories(req, res),
);

export { router as catalogRouter };
