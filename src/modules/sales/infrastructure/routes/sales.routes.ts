import { Router } from "express";
import { authMiddleware } from "../../../auth/infrastructure/auth.container.js";
import { salesController } from "../sales.container.js";

// Se agrega el tipo : Router explícitamente
const router: Router = Router();

// middleware a todas las rutas
router.use(authMiddleware.handle);

// --- SECCIÓN: CARRITO ---
router.get("/cart", salesController.getCart);
router.post("/cart", salesController.addToCart);

// --- SECCIÓN: COMPRAS ---
router.post("/checkout", salesController.checkout);

// --- SECCIÓN: HISTORIAL ---
router.get("/orders", salesController.getOrders);
router.get("/orders/:id", salesController.getOrderById);
router.post("/orders/:id/cancel", salesController.cancelOrder);

export default router;
