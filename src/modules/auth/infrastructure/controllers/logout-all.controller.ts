import type { Request, Response } from "express";
import type { LogoutAllUseCase } from "../../application/logout-all.usecase.js";

/**
 * Controlador: LogoutAllController
 * Gestiona la invalidación masiva de sesiones. Este endpoint es una medida de seguridad
 * crítica que permite al usuario cerrar sesión en todos los dispositivos vinculados
 * a su cuenta de forma simultánea.
 */
export class LogoutAllController {
	constructor(private readonly logoutAllUseCase: LogoutAllUseCase) {}

	/**
	 * Maneja la petición HTTP para cerrar todas las sesiones activas de un usuario.
	 * @param req - Objeto Request de Express (requiere un usuario autenticado).
	 * @param res - Objeto Response de Express.
	 * @returns 204 No Content tras completar la invalidación y limpieza de cookies.
	 */
	async handle(req: Request, res: Response) {
		// Verificación preventiva de la identidad del usuario en la petición
		if (!req.user) {
			return res.status(401).json({ message: "User not authenticated" });
		}

		const { userId } = req.user;

		/**
		 * Ejecución del caso de uso de cierre masivo.
		 * Esta acción invalida todos los Refresh Tokens asociados al userId en la base de datos.
		 */
		await this.logoutAllUseCase.execute(userId);

		/**
		 * Limpieza de la sesión en el cliente actual:
		 * Se elimina la cookie 'refreshToken' del navegador. Es crucial pasar los mismos
		 * parámetros (path, domain, secure) usados al crearla para asegurar su eliminación.
		 */
		res.clearCookie("refreshToken", {
			httpOnly: true,
			sameSite: "none",
			secure: process.env.NODE_ENV === "production",
			path: "/",
		});

		// Se responde con 204 para confirmar que la operación se realizó con éxito
		return res.status(204).send();
	}
}
