import {
	Column,
	CreateDateColumn,
	Entity,
	PrimaryGeneratedColumn,
} from "typeorm";

@Entity("password_reset_tokens")
export class PasswordResetTokenOrmEntity {
	@PrimaryGeneratedColumn("uuid")
	id!: string;

	@Column({ type: "uuid" })
	userId!: string;

	@Column({ type: "varchar", unique: true })
	token!: string;

	@Column({ type: "timestamp" })
	expiresAt!: Date;

	@CreateDateColumn({ type: "timestamp" })
	createdAt!: Date;
}
