import type { Repository } from "typeorm";
import { AppDataSource } from "../../../../shared/infrastructure/database/data-source.js";
import { VerificationTokenORM } from "../../../../shared/infrastructure/database/entities/verification-token.orm.js";
import type {
	VerificationToken,
	VerificationTokenRepository,
} from "../../domain/repositories/verification-token.repository.js";

export class TypeOrmVerificationTokenRepository
	implements VerificationTokenRepository
{
	private readonly repo: Repository<VerificationTokenORM>;

	constructor() {
		this.repo = AppDataSource.getRepository(VerificationTokenORM);
	}

	async save(data: VerificationToken): Promise<void> {
		const tokenRecord = this.repo.create(data);
		await this.repo.save(tokenRecord);
	}

	async findByToken(token: string): Promise<VerificationToken | null> {
		return await this.repo.findOne({ where: { token } });
	}

	async deleteByUserId(userId: string): Promise<void> {
		await this.repo.delete({ userId });
	}

	async delete(id: string): Promise<void> {
		await this.repo.delete(id);
	}

	async deleteExpiredTokens(): Promise<number> {
		const result = await this.repo
			.createQueryBuilder()
			.delete()
			.where("expiresAt < :now", { now: new Date() })
			.execute();

		return result.affected || 0;
	}
}
