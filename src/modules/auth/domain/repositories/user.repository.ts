import type { User } from "../entitites/user.entity.js";

/**
 * Interfaz: UserRepository
 * Contrato principal para la persistencia y consulta de los datos de usuario.
 * Abstrae la implementación de la base de datos del resto de la lógica de negocio.
 */
export interface UserRepository {
	/**
	 * Localiza un usuario mediante su dirección de correo electrónico.
	 * Utilizado principalmente en flujos de autenticación y registro.
	 * @param email - Correo electrónico del usuario.
	 * @returns La entidad User si existe, o null en caso contrario.
	 */
	findByEmail(email: string): Promise<User | null>;

	/**
	 * Recupera la información de un usuario a partir de su identificador único.
	 * @param id - UUID del usuario.
	 */
	findById(id: string): Promise<User | null>;

	/**
	 * Registra un nuevo usuario en el sistema de persistencia.
	 * @param user - Instancia de la entidad User a guardar.
	 * @returns El usuario persistido.
	 */
	create(user: User): Promise<User>;

	/**
	 * Actualiza los datos de un usuario existente (perfil, estado de verificación, etc.).
	 * @param user - Instancia del usuario con los datos actualizados.
	 */
	update(user: User): Promise<void>;

	/**
	 * Tarea de mantenimiento: Elimina usuarios que no han verificado su correo
	 * tras un periodo de tiempo determinado (ej. 24 horas).
	 * @returns El número de registros eliminados.
	 */
	deleteUnverifiedOldUsers(): Promise<number>;
}
