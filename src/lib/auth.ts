import { betterAuth, APIError } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { ObjectId } from "mongodb";
import { getDb, getDbSync } from "@/lib/mongodb";

const baseURL = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
const isProduction = process.env.NODE_ENV === "production";
const isBuildPhase = process.env.NEXT_PHASE === "phase-production-build";

function authSecret(): string {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (secret) return secret;
  if (isProduction && !isBuildPhase) {
    // Fail closed: never run production sessions on a known secret.
    throw new Error(
      "BETTER_AUTH_SECRET is not set. Add it to .env.local / Vercel env.",
    );
  }
  console.warn(
    "[auth] BETTER_AUTH_SECRET is not set — using a dev-only fallback. Set it in .env.local.",
  );
  return "caterpro-dev-only-secret-change-me";
}

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
const googleEnabled = Boolean(googleClientId && googleClientSecret);
if (!googleEnabled) {
  console.warn(
    "[auth] GOOGLE_CLIENT_ID/GOOGLE_CLIENT_SECRET not set — Google login disabled until configured.",
  );
}

/** Password rule shared by client zod and the server hook below. */
export const PASSWORD_RULE = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

export const auth = betterAuth({
  appName: "CaterPro",
  baseURL,
  secret: authSecret(),
  // Only this app's own origin (BETTER_AUTH_URL) is trusted. In
  // production BETTER_AUTH_URL must be the live client URL, or
  // sign-in/Google callbacks will be rejected as untrusted.
  trustedOrigins: [baseURL],
  advanced: {
    // Step 17 deploy hardening: explicit, not left to defaults.
    // Production (https) cookies are Secure + SameSite=Lax +
    // HttpOnly; local http development stays non-Secure so login
    // works on localhost. Middleware getSessionCookie() already
    // understands the __Secure- cookie prefix this produces.
    useSecureCookies: isProduction,
    defaultCookieAttributes: {
      secure: isProduction,
      sameSite: "lax",
      httpOnly: true,
      path: "/",
    },
  },
  database: mongodbAdapter(getDbSync()),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    autoSignIn: true,
  },
  socialProviders: googleEnabled
    ? {
        google: {
          clientId: googleClientId as string,
          clientSecret: googleClientSecret as string,
        },
      }
    : undefined,
  user: {
    additionalFields: {
      // Users can NEVER set their own role/status/business fields.
      role: {
        type: "string",
        required: false,
        defaultValue: "customer",
        input: false,
      },
      phone: { type: "string", required: false, input: true },
      address: { type: "string", required: false, input: true },
      isActive: {
        type: "boolean",
        required: false,
        defaultValue: true,
        input: false,
      },
      businessName: { type: "string", required: false, input: false },
      businessDescription: { type: "string", required: false, input: false },
      businessImage: { type: "string", required: false, input: false },
      businessPhone: { type: "string", required: false, input: false },
      businessAddress: { type: "string", required: false, input: false },
    },
  },
  rateLimit: {
    enabled: isProduction,
    window: 60,
    max: 100,
    customRules: {
      "/sign-in/email": { window: 60, max: 10 },
      "/sign-up/email": { window: 60, max: 10 },
    },
  },
  hooks: {
    // Server-side password strength (letter + number), not just client zod.
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") return;
      const password = (ctx.body as { password?: unknown } | undefined)
        ?.password;
      if (typeof password !== "string" || !PASSWORD_RULE.test(password)) {
        throw new APIError("BAD_REQUEST", {
          message:
            "Password must be at least 8 characters with a letter and a number.",
        });
      }
    }),
  },
  databaseHooks: {
    session: {
      create: {
        // Block login (any provider) for deactivated accounts.
        before: async (session) => {
          const db = await getDb();
          const userId = session.userId;
          const or: Record<string, unknown>[] = [{ _id: userId }];
          if (ObjectId.isValid(userId)) {
            or.push({ _id: new ObjectId(userId) });
          }
          const user = await db
            .collection("user")
            .findOne({ $or: or } as never, { projection: { isActive: 1 } });
          if (user && user.isActive === false) {
            throw new APIError("FORBIDDEN", {
              message:
                "Your account has been deactivated. Please contact CaterPro support.",
            });
          }
        },
      },
    },
  },
  plugins: [
    jwt({
      jwt: {
        issuer: baseURL,
        audience: baseURL,
        expirationTime: "15m",
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          role: (user as { role?: string }).role ?? "customer",
        }),
      },
    }),
    nextCookies(), // must stay last
  ],
});

export type Session = typeof auth.$Infer.Session;
