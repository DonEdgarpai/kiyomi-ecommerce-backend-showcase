import winston from "winston";

/**
 * Niveles de log:
 * error: Fallos críticos (Pagos fallidos, DB caída)
 * warn: Advertencias (Intentos de fraude, reintentos de jobs)
 * info: Flujo normal (Usuario registrado, orden creada)
 * debug: Detalles técnicos (Solo para desarrollo)
 */
const levels = {
	error: 0,
	warn: 1,
	info: 2,
	http: 3,
	debug: 4,
};

const colors = {
	error: "red",
	warn: "yellow",
	info: "green",
	http: "magenta",
	debug: "white",
};

winston.addColors(colors);

// Formato para DESARROLLO
const devFormat = winston.format.combine(
	winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
	winston.format.colorize({ all: true }),
	winston.format.printf(
		(info) => `[${info.timestamp}] ${info.level}: ${info.message}`,
	),
);

// Formato para PRODUCCIÓN (JSON para Railway)
const prodFormat = winston.format.combine(
	winston.format.timestamp(),
	winston.format.errors({ stack: true }),
	winston.format.json(),
);

export const logger = winston.createLogger({
	level: process.env.NODE_ENV === "production" ? "info" : "debug",
	levels,
	format: process.env.NODE_ENV === "production" ? prodFormat : devFormat,
	transports: [new winston.transports.Console()],
});

export const createLogger = (context: string) => {
	return {
		info: (message: string, meta: object = {}) =>
			logger.info(message, { context, ...meta }),

		warn: (message: string, meta: object = {}) =>
			logger.warn(message, { context, ...meta }),

		error: (message: string, error?: Error, meta: object = {}) =>
			logger.error(message, {
				context,
				...meta,
				error: error
					? { message: error.message, stack: error.stack }
					: undefined,
			}),

		debug: (message: string, meta: object = {}) =>
			logger.debug(message, { context, ...meta }),
	};
};
