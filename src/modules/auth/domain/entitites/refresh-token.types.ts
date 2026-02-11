/**
 * Interface: CreateRefreshToken
 * Define la estructura de datos necesaria para registrar una nueva sesión
 * activa en el repositorio de tokens de refresco.
 */
export interface CreateRefreshToken {
	/** Identificador único del usuario propietario de la sesión. */
	userId: string;

	/** Hash SHA-256 del token de refresco para almacenamiento seguro. */
	tokenHash: string;

	/** Dirección IP desde la cual se originó la solicitud de inicio de sesión. */
	ipAddress: string;

	/** Información del navegador o dispositivo que inició la sesión. */
	userAgent: string;

	/** Fecha y hora exacta en la que el token dejará de ser válido. */
	expiresAt: Date;
}
