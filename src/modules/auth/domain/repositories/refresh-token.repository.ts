import type { RefreshToken } from "../entitites/refresh-token.entity.js";
import type { CreateRefreshToken } from "../entitites/refresh-token.types.js";

/**
 * Interfaz: RefreshTokenRepository
 * Contrato para la gestión de persistencia de las sesiones de usuario (Refresh Tokens).
 * Permite el control total sobre la validez, auditoría y revocación de sesiones activas.
 */
export interface RefreshTokenRepository {
	/**
	 * Registra una nueva sesión en la base de datos.
	 * @param data - Datos de creación que incluyen hash, IP y User Agent.
	 */
	save(data: CreateRefreshToken): Promise<void>;

	/**
	 * Localiza una sesión a partir del hash del token.
	 * Es el método principal utilizado durante la rotación de tokens.
	 * @param tokenHash - Hash SHA-256 del token de refresco.
	 */
	findByTokenHash(tokenHash: string): Promise<RefreshToken | null>;

	/**
	 * Invalida una sesión específica mediante su identificador.
	 * @param tokenId - ID único del registro de sesión.
	 */
	revoke(tokenId: string): Promise<void>;

	/**
	 * Invalida todas las sesiones de un usuario de forma simultánea.
	 * Crucial para casos de cambio de contraseña o detección de intrusiones.
	 * @param userId - ID del usuario cuyas sesiones serán cerradas.
	 */
	revokeAllForUser(userId: string): Promise<void>;

	/**
	 * Recupera todas las sesiones que aún no han sido revocadas ni han expirado.
	 * Útil para mostrar al usuario su lista de "Dispositivos conectados".
	 * @param userId - ID del usuario propietario de las sesiones.
	 */
	findAllActiveForUser(userId: string): Promise<RefreshToken[]>;

	/**
	 * Busca un registro de sesión por su ID interno.
	 * @param id - Identificador del registro en la base de datos.
	 */
	findById(id: string): Promise<RefreshToken | null>;
}
