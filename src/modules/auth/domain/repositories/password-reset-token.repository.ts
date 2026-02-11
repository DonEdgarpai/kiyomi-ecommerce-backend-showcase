/**
 * Interfaz: PasswordResetTokenRepository
 * Define las operaciones necesarias para gestionar los tokens temporales
 * de recuperación de contraseña en el sistema de persistencia.
 */
export interface PasswordResetTokenRepository {
	/**
	 * Registra un nuevo token de recuperación asociado a un usuario.
	 * @param data - Objeto que contiene el ID del usuario, el token generado y su fecha de expiración.
	 */
	save(data: { userId: string; token: string; expiresAt: Date }): Promise<void>;

	/**
	 * Localiza la información de un token de recuperación activo.
	 * @param token - El string criptográfico del token a buscar.
	 * @returns Los datos del token si se encuentra, o null si no existe.
	 */
	findByToken(
		token: string,
	): Promise<{ userId: string; expiresAt: Date } | null>;

	/**
	 * Elimina todos los tokens de recuperación asociados a un usuario específico.
	 * Se utiliza generalmente tras un cambio de contraseña exitoso o para invalidar solicitudes previas.
	 * @param userId - Identificador del usuario.
	 */
	deleteByUserId(userId: string): Promise<void>;

	/**
	 * Limpieza de base de datos: Elimina todos los tokens cuya fecha de expiración sea menor a la actual.
	 * @returns La cantidad de tokens eliminados durante la operación.
	 */
	deleteExpiredTokens(): Promise<number>;
}
