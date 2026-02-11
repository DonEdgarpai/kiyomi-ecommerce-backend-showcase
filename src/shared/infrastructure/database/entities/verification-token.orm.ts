import {
	Column,
	CreateDateColumn,
	Entity,
	PrimaryGeneratedColumn,
} from "typeorm";

@Entity("verification_tokens")
export class VerificationTokenORM {
	@PrimaryGeneratedColumn("uuid")
	id!: string;

	@Column({ type: "uuid" })
	userId!: string;

	@Column({ type: "varchar", length: 6 })
	token!: string;

	@Column({ type: "timestamp" })
	expiresAt!: Date;

	@CreateDateColumn({ type: "timestamp" })
	createdAt!: Date;
}
