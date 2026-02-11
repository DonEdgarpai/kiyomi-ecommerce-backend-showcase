import type { Repository } from "typeorm";
import { AppDataSource } from "../../../../shared/infrastructure/database/data-source.js";
import { PasswordResetTokenOrmEntity } from "../../../../shared/infrastructure/database/entities/password-reset-token.orm-entity.js";
import type { PasswordResetTokenRepository } from "../../domain/repositories/password-reset-token.repository.js";

/**
 * Repositorio: TypeOrmPasswordResetTokenRepository
 * Implementación concreta utilizando TypeORM para la gestión de tokens de restablecimiento
 * de contraseña. Maneja la persistencia, búsqueda y limpieza de credenciales temporales.
 */
export class TypeOrmPasswordResetTokenRepository
	implements PasswordResetTokenRepository
{
	private readonly repo: Repository<PasswordResetTokenOrmEntity>;

	constructor() {
		this.repo = AppDataSource.getRepository(PasswordResetTokenOrmEntity);
	}

	/**
	 * Persiste un nuevo token de restablecimiento vinculado a un usuario.
	 * @param data - Objeto con el ID de usuario, el valor del token y la fecha de expiración.
	 * @returns Promesa que resuelve al completar la inserción.
	 */
	async save(data: {
		userId: string;
		token: string;
		expiresAt: Date;
	}): Promise<void> {
		const newToken = this.repo.create(data);
		await this.repo.save(newToken);
	}

	/**
	 * Recupera la entidad del token mediante su valor único.
	 * @param token - El string del token a buscar.
	 * @returns La entidad encontrada o null si no existe.
	 */
	async findByToken(token: string) {
		return await this.repo.findOne({ where: { token } });
	}

	/**
	 * Elimina todos los tokens asociados a un usuario específico.
	 * Útil para invalidar solicitudes anteriores cuando se genera una nueva o se completa el proceso.
	 * @param userId - Identificador único del usuario.
	 */
	async deleteByUserId(userId: string): Promise<void> {
		await this.repo.delete({ userId });
	}

	/**
	 * Realiza una limpieza masiva de tokens cuya fecha de expiración es inferior a la actual.
	 * Optimiza el almacenamiento eliminando registros obsoletos de forma atómica.
	 * @returns El número de registros afectados por la eliminación.
	 */
	async deleteExpiredTokens(): Promise<number> {
		const result = await this.repo
			.createQueryBuilder()
			.delete()
			.where("expiresAt < :now", { now: new Date() })
			.execute();
		return result.affected || 0;
	}
}
