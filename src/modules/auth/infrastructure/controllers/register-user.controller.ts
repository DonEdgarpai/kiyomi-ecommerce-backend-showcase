import type { Request, Response } from "express";
import type { RegisterUserUseCase } from "../../application/register-user.usecase.js";

/**
 * Controlador: RegisterUserController
 * Orquesta el proceso de creación de nuevas cuentas de usuario.
 * Se encarga de la validación preliminar de la solicitud, la invocación de la lógica
 * de negocio de registro y la conformación de la respuesta exitosa (DTO).
 */
export class RegisterUserController {
	constructor(private readonly registerUser: RegisterUserUseCase) {}

	/**
	 * Procesa la petición HTTP para registrar un usuario en el sistema.
	 * @param req - Objeto Request de Express que contiene las credenciales y datos de perfil.
	 * @param res - Objeto Response de Express para emitir el estado de la creación.
	 * @returns Promesa que resuelve en una respuesta HTTP 201 (Created) o 400 (Bad Request).
	 */
	async handle(req: Request, res: Response): Promise<Response> {
		try {
			const { email, password, name, phoneNumber } = req.body;

			/**
			 * Validación de nivel de transporte (HTTP):
			 * Verifica la existencia de los campos obligatorios antes de delegar al caso de uso.
			 */
			if (!email || !password || !name) {
				return res.status(400).json({
					message: "Email, password and name are required",
				});
			}

			/**
			 * Ejecución de la lógica de negocio:
			 * Se transfieren los datos al caso de uso correspondiente. Nótese que phoneNumber
			 * se transmite incluso si es indefinido, delegando su gestión a la capa de aplicación.
			 */
			const user = await this.registerUser.execute({
				email,
				password,
				name,
				phoneNumber,
			});

			/**
			 * Respuesta de éxito (DTO):
			 * Se retorna una representación del recurso creado excluyendo información sensible
			 * como el hash de la contraseña o tokens internos.
			 */
			return res.status(201).json({
				id: user.id,
				email: user.email,
				name: user.name,
				phoneNumber: user.phoneNumber,
				provider: user.provider,
				isVerified: user.isVerified,
				createdAt: user.createdAt,
			});
		} catch (error) {
			/**
			 * Gestión de excepciones de negocio:
			 * Captura errores como conflictos de duplicidad de correo o fallos en la persistencia.
			 */
			return res.status(400).json({
				message: (error as Error).message,
			});
		}
	}
}
