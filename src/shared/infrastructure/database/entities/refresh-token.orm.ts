import { Column, CreateDateColumn, Entity, PrimaryColumn } from "typeorm";

@Entity("refresh_tokens")
export class RefreshTokenORM {
	@PrimaryColumn({ type: "uuid" })
	id!: string;

	@Column({ type: "uuid" })
	userId!: string;

	@Column({ type: "varchar", unique: true })
	tokenHash!: string;

	@Column({ type: "boolean", default: false })
	isRevoked!: boolean;

	@Column({ type: "timestamp" })
	expiresAt!: Date;

	@CreateDateColumn({ type: "timestamp" })
	createdAt!: Date;

	@Column({ type: "varchar" })
	ipAddress!: string;

	@Column({ type: "varchar" })
	userAgent!: string;

	@Column({ type: "timestamp" })
	lastUsedAt!: Date;
}
