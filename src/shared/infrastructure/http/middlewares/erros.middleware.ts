import type { NextFunction, Request, Response } from "express";
import { createLogger } from "../../logger/logger.js";

const log = createLogger("GlobalErrorMiddleware");

export const globalErrorMiddleware = (
	err: Error | unknown,
	req: Request,
	res: Response,
	_next: NextFunction,
) => {
	const requestId = req.requestId;
	const errorInstance = err instanceof Error ? err : new Error(String(err));

	log.error("Unhandled error caught in global middleware", errorInstance, {
		requestId,
		path: req.path,
		method: req.method,
		message: errorInstance.message,
		stack: errorInstance.stack,
	});

	res.status(500).json({
		status: "error",
		message: "An unexpected error occurred on the server.",
		requestId,
	});
};
