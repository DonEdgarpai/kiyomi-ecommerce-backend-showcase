import type { NextFunction, Request, Response } from "express";
import crypto from "node:crypto";

export const requestIdMiddleware = (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	// Generamos el ID único
	const requestId = crypto.randomUUID();

	// Lo inyectamos en el objeto request para que esté disponible en los controllers/usecases
	(req as any).requestId = requestId;

	// Lo devolvemos en el header para que el cliente (Front) pueda reportarlo si hay error
	res.setHeader("X-Request-Id", requestId);

	next();
};
