import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { env } from "../../../../shared/infrastructure/config/env.js";

export function configureGooglePassport() {
	passport.use(
		new GoogleStrategy(
			{
				clientID: env.GOOGLE_CLIENT_ID,
				clientSecret: env.GOOGLE_CLIENT_SECRET,
				callbackURL: env.GOOGLE_CALLBACK_URL,
			},
			async (_accessToken, _refreshToken, profile, done) => {
				try {
					const googleUser = {
						provider: "google",
						providerId: profile.id,
						email: profile.emails?.[0]?.value,
						name: profile.displayName,
						avatarUrl: profile.photos?.[0]?.value,
					};

					return done(null, googleUser as any);
				} catch (error) {
					return done(error as Error);
				}
			},
		),
	);
}
