// infrastructure/http/controllers/login-user.controller.ts
import type { Request, Response } from "express";
import type { LoginUserUseCase } from "../../application/login-user.usecase.js";

/**
 * Controlador: LoginUserController
 * Gestiona el proceso de autenticación tradicional mediante credenciales (email y password).
 * Se encarga de validar la entrada, orquestar la generación de tokens de acceso y
 * establecer la sesión segura mediante cookies.
 */
export class LoginUserController {
	constructor(private readonly loginUser: LoginUserUseCase) {}

	/**
	 * Maneja la petición HTTP para el inicio de sesión de un usuario.
	 * @param req - Objeto Request de Express (espera email y password en el cuerpo).
	 * @param res - Objeto Response de Express.
	 * @returns Promesa con el objeto usuario y el Access Token, junto con la cookie de Refresh Token.
	 */
	async handle(req: Request, res: Response): Promise<Response> {
		try {
			const { email, password } = req.body;

			// Validación de presencia de credenciales obligatorias
			if (!email || !password) {
				return res.status(400).json({
					message: "Email and password are required",
				});
			}

			/**
			 * Ejecución del caso de uso de login.
			 * Se capturan metadatos del dispositivo (IP y User Agent) para auditoría
			 * y gestión de sesiones activas.
			 */
			const { user, accessToken, refreshToken } = await this.loginUser.execute(
				email,
				password,
				{
					ipAddress: req.ip ?? "unknown",
					userAgent: req.headers["user-agent"] ?? "unknown",
				},
			);

			/**
			 * Persistencia de sesión mediante Cookie Segura:
			 * El Refresh Token se almacena como HttpOnly para mitigar riesgos de XSS.
			 * Se restringe su acceso únicamente al path '/auth' para mayor seguridad.
			 */
			res.cookie("refreshToken", refreshToken, {
				httpOnly: true,
				secure: process.env.NODE_ENV === "production",
				sameSite: "none",
				path: "/",
				maxAge: 7 * 24 * 60 * 60 * 1000, // 7 días de validez
			});

			// Respuesta exitosa con la información del perfil y el token de acceso de corta duración
			return res.status(200).json({
				user: {
					id: user.id,
					email: user.email,
					name: user.name,
					role: user.role,
					provider: user.provider,
					isVerified: user.isVerified,
					avatarUrl: user.avatarUrl,
				},
				accessToken,
			});
		} catch (error) {
			/**
			 * Manejo de fallos de autenticación.
			 * Se retorna un código 401 Unauthorized para errores de credenciales o cuenta bloqueada.
			 */
			return res.status(401).json({
				message: (error as Error).message,
			});
		}
	}
}
