import type { UserRepository } from "../domain/repositories/user.repository.js";

/**
 * Caso de Uso: GetMeUseCase
 * Obtiene el perfil detallado del usuario actualmente autenticado a partir
 * de la información almacenada en el sistema.
 */
export class GetMeUseCase {
	constructor(private readonly userRepository: UserRepository) {}

	/**
	 * Recupera los datos del usuario y retorna un objeto de respuesta filtrado.
	 * @param userId - Identificador único del usuario obtenido del token de sesión.
	 * @returns Un objeto con la información pública y de perfil del usuario.
	 * @throws {Error} Si el usuario no existe en la base de datos.
	 */
	async execute(userId: string) {
		// Buscar la información completa del usuario por su ID
		const user = await this.userRepository.findById(userId);

		if (!user) {
			throw new Error("Usuario no encontrado");
		}

		// Retornar solo los campos necesarios para el cliente, omitiendo datos sensibles como el hash
		return {
			id: user.id,
			email: user.email,
			name: user.name,
			avatarUrl: user.avatarUrl,
			phoneNumber: user.phoneNumber,
			role: user.role,
			provider: user.provider,
			isVerified: user.isVerified,
		};
	}
}
