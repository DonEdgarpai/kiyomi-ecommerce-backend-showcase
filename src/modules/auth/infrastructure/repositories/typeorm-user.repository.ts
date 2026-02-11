import type { Repository } from "typeorm";
import type { QueryDeepPartialEntity } from "typeorm/query-builder/QueryPartialEntity.js";
import { AppDataSource } from "../../../../shared/infrastructure/database/data-source.js";
import { UserOrmEntity } from "../../../../shared/infrastructure/database/entities/user.orm-entity.js";
import { User } from "../../domain/entitites/user.entity.js";
import type { UserRepository } from "../../domain/repositories/user.repository.js";

/**
 * Repositorio: TypeOrmUserRepository
 * Implementación de persistencia para la entidad User utilizando TypeORM.
 * Gestiona el ciclo de vida de los usuarios, incluyendo la creación, actualización,
 * búsqueda y procesos de mantenimiento como la eliminación de cuentas no verificadas.
 */
export class TypeOrmUserRepository implements UserRepository {
	private readonly repo: Repository<UserOrmEntity>;

	constructor() {
		this.repo = AppDataSource.getRepository(UserOrmEntity);
	}

	/**
	 * Busca un usuario por su dirección de correo electrónico.
	 * @param email - Correo electrónico a consultar.
	 * @returns Instancia de dominio User o null si no se encuentra el registro.
	 */
	async findByEmail(email: string): Promise<User | null> {
		const record = await this.repo.findOne({ where: { email } });
		return record ? this.toDomain(record) : null;
	}

	/**
	 * Busca un usuario por su identificador único.
	 * @param id - UUID del usuario.
	 * @returns Instancia de dominio User o null si no existe.
	 */
	async findById(id: string): Promise<User | null> {
		const record = await this.repo.findOne({ where: { id } });
		return record ? this.toDomain(record) : null;
	}

	/**
	 * Actualiza los datos de un usuario existente en la base de datos.
	 * Realiza un mapeo selectivo de campos para asegurar la integridad de la información.
	 * @param user - Entidad de dominio con los datos actualizados.
	 */
	async update(user: User): Promise<void> {
		const updateData: QueryDeepPartialEntity<UserOrmEntity> = {
			email: user.email,
			passwordHash: user.passwordHash ?? null,
			provider: user.provider,
			providerId: user.providerId ?? null,
			role: user.role,
			isVerified: user.isVerified,
			updatedAt: new Date(),
		};

		// Actualización condicional de campos opcionales
		if (user.name !== undefined) updateData.name = user.name;
		if (user.avatarUrl !== undefined) updateData.avatarUrl = user.avatarUrl;
		if (user.phoneNumber !== undefined)
			updateData.phoneNumber = user.phoneNumber;

		await this.repo.update({ id: user.id }, updateData);
	}

	/**
	 * Registra un nuevo usuario en la persistencia.
	 * @param user - Entidad de dominio User a persistir.
	 * @returns La instancia de dominio del usuario guardado.
	 */
	async create(user: User): Promise<User> {
		const ormUser = this.repo.create({
			id: user.id,
			email: user.email,
			passwordHash: user.passwordHash,
			provider: user.provider,
			providerId: user.providerId,
			role: user.role,
			isVerified: user.isVerified,
			name: user.name,
			avatarUrl: user.avatarUrl ?? null,
			phoneNumber: user.phoneNumber ?? null,
			createdAt: user.createdAt,
			updatedAt: user.updatedAt,
		});

		const saved = await this.repo.save(ormUser);
		return this.toDomain(saved);
	}

	/**
	 * Mantenimiento: Elimina usuarios que no han verificado su correo
	 * después de un periodo de gracia (24 horas).
	 * @returns El número de registros eliminados.
	 */
	async deleteUnverifiedOldUsers(): Promise<number> {
		const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);

		const result = await this.repo
			.createQueryBuilder()
			.delete()
			.where("isVerified = :isVerified", { isVerified: false })
			.andWhere("createdAt < :yesterday", { yesterday })
			.execute();

		return result.affected || 0;
	}

	/**
	 * Método privado de mapeo (Mapper): Transforma el registro de la base de datos
	 * (ORM Entity) a la entidad de dominio pura.
	 * @param record - Registro proveniente de TypeORM.
	 * @returns Instancia de dominio User.
	 */
	private toDomain(record: UserOrmEntity): User {
		return new User(
			record.id,
			record.email,
			record.passwordHash,
			record.provider,
			record.providerId,
			record.role,
			record.isVerified,
			record.createdAt,
			record.updatedAt,
			record.name,
			record.avatarUrl,
			record.phoneNumber,
		);
	}
}
