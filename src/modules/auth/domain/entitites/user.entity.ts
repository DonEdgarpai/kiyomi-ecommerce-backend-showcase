/**
 * Tipo: AuthProvider
 * Define los métodos de autenticación soportados por la plataforma.
 */
export type AuthProvider = "local" | "google";

/**
 * Entidad de Dominio: User
 * Representa a un usuario dentro del sistema, centralizando su información de perfil,
 * credenciales y permisos. Contiene las reglas de negocio para la gestión de la cuenta.
 */
export class User {
	constructor(
		/** Identificador único universal (UUID) del usuario. */
		public readonly id: string,

		/** Correo electrónico principal y único. */
		public email: string,

		/** Hash de la contraseña (solo para proveedores locales). */
		public passwordHash: string | null,

		/** Origen de la cuenta (registro directo o social). */
		public provider: AuthProvider,

		/** Identificador proporcionado por el proveedor externo (ej. Google Sub). */
		public providerId: string | null,

		/** Nivel de acceso dentro de la plataforma. */
		public role: "user" | "admin",

		/** Indica si el usuario ha confirmado la propiedad de su correo. */
		public isVerified: boolean,

		/** Fecha de creación del registro. */
		public createdAt: Date,

		/** Fecha de la última actualización de los datos. */
		public updatedAt: Date,

		/** Nombre completo o alias del usuario. */
		public name: string,

		/** Enlace a la imagen de perfil. */
		public avatarUrl?: string | null,

		/** Número de contacto telefónico. */
		public phoneNumber?: string | null,
	) {}

	/**
	 * Cambia el estado del usuario a verificado.
	 * Este método debe invocarse tras validar exitosamente el token de correo.
	 */
	verifyEmail() {
		this.isVerified = true;
	}

	/**
	 * Actualiza la credencial de acceso del usuario.
	 * @param newHash - El nuevo hash generado por el servicio de seguridad.
	 * @throws {Error} Si el usuario intenta cambiar contraseña en una cuenta de tipo social.
	 */
	changePassword(newHash: string) {
		if (this.provider !== "local") {
			throw new Error(
				"Los usuarios de OAuth no pueden gestionar contraseñas locales.",
			);
		}
		this.passwordHash = newHash;
	}
}
