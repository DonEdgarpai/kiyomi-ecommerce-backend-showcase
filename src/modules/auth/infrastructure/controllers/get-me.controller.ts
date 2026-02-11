import type { Request, Response } from "express";
import type { GetMeUseCase } from "../../application/get-me.usecase.js";

/**
 * Controlador: GetMeController
 * Proporciona el perfil del usuario actualmente autenticado. Es el punto de entrada
 * principal para que los clientes frontend recuperen la información de sesión
 * y personalización del usuario tras la validación del token.
 */
export class GetMeController {
	constructor(private readonly getMeUseCase: GetMeUseCase) {}

	/**
	 * Maneja la petición HTTP para obtener la información del usuario en sesión.
	 * @param req - Objeto Request de Express (depende de la previa extracción del userId por el middleware).
	 * @param res - Objeto Response de Express.
	 * @returns 200 OK con el perfil del usuario, 401 si no hay sesión o 404 si el perfil no existe.
	 */
	async handle(req: Request, res: Response) {
		try {
			// Intento de extracción del ID de usuario desde el objeto Request decorado
			const userId = req.user?.userId;

			// Validación de seguridad: Verifica que el middleware de autenticación haya inyectado el ID
			if (!userId) {
				return res.status(401).json({
					message: "No autorizado: Usuario no encontrado en la petición",
				});
			}

			// Ejecución del caso de uso para recuperar los datos detallados del perfil
			const userProfile = await this.getMeUseCase.execute(userId);

			// Retorno de la información del perfil del usuario
			return res.status(200).json(userProfile);
		} catch (error) {
			/**
			 * Manejo de excepciones durante la recuperación del perfil.
			 * Se prioriza el mensaje del error de dominio si está disponible.
			 */
			const message =
				error instanceof Error ? error.message : "Internal server error";

			// Se utiliza 404 bajo la premisa de que el recurso (el perfil) no fue localizado
			return res.status(404).json({ message });
		}
	}
}
