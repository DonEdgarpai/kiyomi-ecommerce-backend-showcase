import jwt from "jsonwebtoken";
import type {
	AccessTokenPayload,
	RefreshTokenPayload,
	TokenService,
} from "../../domain/security/token-service.js";
import { env } from "../config/env.js";

export class JwtTokenService implements TokenService {
	private readonly accessSecret = env.JWT_ACCESS_SECRET;
	private readonly refreshSecret = env.JWT_REFRESH_SECRET;

	generateAccessToken(payload: AccessTokenPayload): string {
		return jwt.sign(payload, this.accessSecret, {
			expiresIn: "15m",
		});
	}

	generateRefreshToken(payload: RefreshTokenPayload): string {
		return jwt.sign(payload, this.refreshSecret, {
			expiresIn: "7d",
		});
	}

	verifyAccessToken(token: string): AccessTokenPayload {
		const decoded = jwt.verify(token, this.accessSecret);

		if (typeof decoded !== "object" || !decoded.userId || !decoded.role) {
			throw new Error("Invalid access token");
		}

		return {
			userId: decoded.userId as string,
			role: decoded.role as string,
		};
	}

	verifyRefreshToken(token: string): RefreshTokenPayload {
		const decoded = jwt.verify(token, this.refreshSecret);

		if (typeof decoded !== "object" || !decoded.userId) {
			throw new Error("Invalid refresh token");
		}

		return {
			userId: decoded.userId as string,
		};
	}
}
