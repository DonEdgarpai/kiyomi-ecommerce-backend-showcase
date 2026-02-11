import {
	Column,
	CreateDateColumn,
	Entity,
	PrimaryColumn,
	UpdateDateColumn,
} from "typeorm";

@Entity("users")
export class UserOrmEntity {
	@PrimaryColumn({ type: "uuid" })
	id!: string;

	@Column({ type: "varchar", unique: true })
	email!: string;

	@Column({ type: "varchar", nullable: true })
	passwordHash!: string | null;

	@Column({ type: "varchar" })
	provider!: "local" | "google";

	@Column({ type: "varchar", nullable: true })
	providerId!: string | null;

	@Column({ type: "varchar" })
	role!: "user" | "admin";

	@Column({ type: "boolean", default: false })
	isVerified!: boolean;

	@Column({ type: "varchar" }) // 🆕 Enterprise
	name!: string;

	@Column({ type: "varchar", nullable: true }) // 🆕 Enterprise
	avatarUrl!: string | null;

	@Column({ type: "varchar", nullable: true })
	phoneNumber!: string | null;

	@CreateDateColumn({ type: "timestamp" })
	createdAt!: Date;

	@UpdateDateColumn({ type: "timestamp" })
	updatedAt!: Date;
}
