import "dotenv/config";
import { z } from "zod";

/**
 * Esquema de validación para las variables de entorno.
 */
const envSchema = z.object({
	NODE_ENV: z
		.enum(["development", "production", "test"])
		.default("development"),
	PORT: z.coerce.number().default(3000),

	// Frontend
	FRONTEND_URL: z.string().url("FRONTEND_URL debe ser una URL válida"),

	// Database
	DB_HOST: z.string().min(1),
	DB_PORT: z.coerce.number(),
	DB_USER: z.string().min(1),
	DB_PASSWORD: z.string().min(1),
	DB_NAME: z.string().min(1),

	// JWT Security
	JWT_ACCESS_SECRET: z
		.string()
		.min(32, "El secreto debe tener al menos 32 caracteres"),
	JWT_REFRESH_SECRET: z.string().min(32),

	// Google OAuth
	GOOGLE_CLIENT_ID: z.string(),
	GOOGLE_CLIENT_SECRET: z.string(),
	GOOGLE_CALLBACK_URL: z.string().url(),

	// Email
	RESEND_API_KEY: z
		.string()
		.startsWith("re_", "Formato de API Key de Resend inválido"),
	ADMIN_EMAIL: z.string().email(),

	// Wompi
	WOMPI_PUBLIC_KEY: z.string(),
	WOMPI_PRIVATE_KEY: z.string(),
	WOMPI_INTEGRITY_SECRET: z.string(),
	WOMPI_EVENTS_SECRET: z.string(),
	WOMPI_API_URL: z.string().url(),
	WOMPI_REDIRECT_URL: z.string().url(),
});

/**
 * Validamos process.env contra el esquema.
 */
const _env = envSchema.safeParse(process.env);

if (!_env.success) {
	console.error(
		"Error de configuración: Variables de entorno faltantes o inválidas:",
	);
	// Esto imprime exactamente qué variables fallaron y por qué
	console.error(JSON.stringify(_env.error.format(), null, 2));
	process.exit(1);
}

export const env = _env.data;

export type Env = z.infer<typeof envSchema>;
