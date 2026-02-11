import type { AccessTokenPayload } from "../../../domain/security/token-service.js";

declare global {
	namespace Express {
		// Definimos qué es el objeto User que inyecta Passport o tu AuthMiddleware
		interface User extends AccessTokenPayload {}

		interface Request {
			requestId?: string;

			user?: User;
		}
	}
}
