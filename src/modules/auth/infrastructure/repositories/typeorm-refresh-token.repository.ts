// infrastructure/database/repositories/typeorm-refresh-token.repository.ts
import { randomUUID } from "node:crypto";
import type { Repository } from "typeorm";
import type { RefreshTokenORM } from "../../../../shared/infrastructure/database/entities/refresh-token.orm.js";
import { RefreshToken } from "../../domain/entitites/refresh-token.entity.js";
import type { CreateRefreshToken } from "../../domain/entitites/refresh-token.types.js";
import type { RefreshTokenRepository } from "../../domain/repositories/refresh-token.repository.js";

/**
 * Repositorio: TypeORMRefreshTokenRepository
 * Implementación de persistencia para la gestión de tokens de refresco y sesiones de usuario.
 * Se encarga de transformar los modelos de datos de la base de datos (ORM) a entidades
 * de dominio, asegurando la integridad de la lógica de negocio.
 */
export class TypeORMRefreshTokenRepository implements RefreshTokenRepository {
	constructor(private readonly repo: Repository<RefreshTokenORM>) {}

	/**
	 * Mapea un objeto de persistencia (ORM) a una entidad de dominio.
	 * @param orm - Entidad de TypeORM recuperada de la base de datos.
	 * @returns Instancia de la entidad de dominio RefreshToken.
	 */
	private toDomain(orm: RefreshTokenORM): RefreshToken {
		return new RefreshToken(
			orm.id,
			orm.userId,
			orm.tokenHash,
			orm.isRevoked,
			orm.expiresAt,
			orm.createdAt,
			orm.ipAddress,
			orm.userAgent,
			orm.lastUsedAt,
		);
	}

	/**
	 * Registra un nuevo token de refresco en la base de datos.
	 * @param data - Datos necesarios para la creación del token de sesión.
	 */
	async save(data: CreateRefreshToken): Promise<void> {
		const ormToken = this.repo.create({
			id: randomUUID(),
			userId: data.userId,
			tokenHash: data.tokenHash,
			isRevoked: false,
			expiresAt: data.expiresAt,
			createdAt: new Date(),
			lastUsedAt: new Date(),
			ipAddress: data.ipAddress,
			userAgent: data.userAgent,
		});

		await this.repo.save(ormToken);
	}

	/**
	 * Recupera una sesión activa o inactiva mediante el hash del token.
	 * @param hash - Hash SHA-256 del token de refresco proporcionado por el cliente.
	 * @returns La entidad de dominio correspondiente o null si no se encuentra.
	 */
	async findByTokenHash(hash: string): Promise<RefreshToken | null> {
		const found = await this.repo.findOne({
			where: { tokenHash: hash },
		});

		return found ? this.toDomain(found) : null;
	}

	/**
	 * Invalida de forma lógica una sesión específica.
	 * @param tokenId - Identificador único de la sesión (UUID).
	 */
	async revoke(tokenId: string): Promise<void> {
		await this.repo.update(tokenId, {
			isRevoked: true,
		});
	}

	/**
	 * Invalida todas las sesiones activas de un usuario.
	 * Utilizado en cierres de sesión globales o ante la detección de reuso de tokens.
	 * @param userId - ID del usuario cuyas sesiones serán revocadas.
	 */
	async revokeAllForUser(userId: string): Promise<void> {
		await this.repo.update({ userId }, { isRevoked: true });
	}

	/**
	 * Busca una sesión por su identificador único.
	 * @param id - Identificador de la sesión.
	 */
	async findById(id: string): Promise<RefreshToken | null> {
		const found = await this.repo.findOne({ where: { id } });
		return found ? this.toDomain(found) : null;
	}

	/**
	 * Recupera todas las sesiones que no han sido revocadas para un usuario.
	 * Los resultados se ordenan por fecha de último uso para facilitar la auditoría.
	 * @param userId - ID del usuario propietario de las sesiones.
	 * @returns Arreglo de entidades de dominio RefreshToken activas.
	 */
	async findAllActiveForUser(userId: string): Promise<RefreshToken[]> {
		const sessions = await this.repo.find({
			where: {
				userId,
				isRevoked: false,
			},
			order: { lastUsedAt: "DESC" },
		});

		return sessions.map((s) => this.toDomain(s));
	}
}
