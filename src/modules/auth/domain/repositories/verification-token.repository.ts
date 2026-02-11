/**
 * Entidad/Interface: VerificationToken
 * Define la estructura de los tokens temporales utilizados para validar
 * acciones críticas, como la verificación de correo electrónico o
 * el restablecimiento de credenciales.
 */
export interface VerificationToken {
	/** Identificador único del registro (opcional antes de persistencia). */
	id?: string;

	/** Referencia al usuario propietario del token. */
	userId: string;

	/** Valor alfanumérico o numérico secreto enviado al usuario. */
	token: string;

	/** Fecha límite en la que el token deja de ser válido. */
	expiresAt: Date;

	/** Marca de tiempo de cuándo se generó el token. */
	createdAt?: Date;
}

/**
 * Interfaz: VerificationTokenRepository
 * Contrato de persistencia para el manejo de tokens de seguridad.
 * Implementa mecanismos de limpieza y búsqueda para garantizar que los
 * procesos de validación sean eficientes y seguros.
 */
export interface VerificationTokenRepository {
	/**
	 * Almacena un nuevo token de verificación.
	 * @param data - Estructura completa del token a persistir.
	 */
	save(data: VerificationToken): Promise<void>;

	/**
	 * Recupera la información de un token específico.
	 * Se utiliza para validar si el código ingresado por el usuario coincide y está vigente.
	 * @param token - El valor secreto a buscar.
	 * @returns El objeto VerificationToken o null si no existe.
	 */
	findByToken(token: string): Promise<VerificationToken | null>;

	/**
	 * Elimina todos los tokens asociados a un usuario.
	 * Útil para invalidar códigos previos cuando se solicita uno nuevo (rotación).
	 * @param userId - ID del usuario afectado.
	 */
	deleteByUserId(userId: string): Promise<void>;

	/**
	 * Elimina un registro de token específico mediante su ID.
	 * @param id - Identificador único del registro.
	 */
	delete(id: string): Promise<void>;

	/**
	 * Tarea de mantenimiento: Remueve de la base de datos todos los registros
	 * cuya fecha de expiración sea anterior a la actual.
	 * @returns Promesa con el número de registros eliminados.
	 */
	deleteExpiredTokens(): Promise<number>;
}
