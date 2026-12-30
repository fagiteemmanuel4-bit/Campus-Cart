import { createRemoteJWKSet, jwtVerify } from "jose";

const jwksUrl = process.env.NEON_AUTH_JWKS_URL;
const authBaseUrl = process.env.NEON_AUTH_BASE_URL;
const jwks = jwksUrl ? createRemoteJWKSet(new URL(jwksUrl)) : null;
const issuer = authBaseUrl ? new URL(authBaseUrl).origin : null;

export async function requireUser(req, database) {
  const header = req.headers.authorization || "";
  if (!header.toLowerCase().startsWith("bearer ")) throw new Error("Unauthorized");
  if (!jwks || !issuer) throw new Error("Auth is not configured");
  const { payload } = await jwtVerify(header.slice(7), jwks, {
    issuer,
    audience: issuer,
    algorithms: ["EdDSA"],
  });
  if (!payload.sub || typeof payload.email !== "string" || payload.email_verified !== true) {
    throw new Error("Unauthorized");
  }
  const name = typeof payload.name === "string" && payload.name.trim()
    ? payload.name.trim().slice(0, 100)
    : payload.email.split("@")[0].slice(0, 100);
  const result = await database.query(
    `INSERT INTO users(email, full_name, email_verified_at)
     VALUES($1, $2, now())
     ON CONFLICT(email) DO UPDATE SET
       email_verified_at = COALESCE(users.email_verified_at, now()),
       updated_at = now()
     RETURNING id, full_name, email, role`,
    [payload.email.toLowerCase(), name],
  );
  return { ...result.rows[0], authId: String(payload.sub) };
}
