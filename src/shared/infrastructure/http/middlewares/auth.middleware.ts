import type { NextFunction, Request, Response } from "express";
import type { TokenService } from "../../../domain/security/token-service.js";

export class AuthMiddleware {
	constructor(private readonly tokenService: TokenService) {}

	handle = (req: Request, res: Response, next: NextFunction) => {
		try {
			const authHeader = req.headers.authorization;

			if (!authHeader) {
				return res.status(401).json({
					message: "Missing Authorization header",
				});
			}

			const [type, token] = authHeader.split(" ");

			if (type !== "Bearer" || !token) {
				return res.status(401).json({
					message: "Invalid Authorization format",
				});
			}

			// Validación del access token
			const payload = this.tokenService.verifyAccessToken(token);

			// Inyectamos el usuario
			req.user = payload;

			next();
		} catch {
			return res.status(401).json({
				message: "Invalid or expired token",
			});
		}
	};
}
