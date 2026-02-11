import bcrypt from "bcrypt";
import type { PasswordHasher } from "../../domain/security/password-hasher.js";

export class BcryptPasswordHasher implements PasswordHasher {
	private readonly saltRounds: number;

	constructor() {
		this.saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS ?? 12);
	}

	async hash(password: string): Promise<string> {
		return bcrypt.hash(password, this.saltRounds);
	}

	async compare(password: string, hash: string): Promise<boolean> {
		return bcrypt.compare(password, hash);
	}
}
