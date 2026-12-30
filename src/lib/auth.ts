import { createAuthClient } from "@neon/auth";
import { BetterAuthReactAdapter } from "@neon/auth/react/adapters";

const authUrl = import.meta.env.VITE_NEON_AUTH_URL;
if (!authUrl) {
  console.error("VITE_NEON_AUTH_URL is missing; Neon authentication is unavailable.");
}

export const authClient = createAuthClient(authUrl, {
  adapter: BetterAuthReactAdapter(),
});

export async function apiFetch(input: RequestInfo | URL, init: RequestInit = {}) {
  const { data, error } = await authClient.token();
  if (error || !data?.token) throw new Error("Please sign in with a verified email to continue.");
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${data.token}`);
  if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  return fetch(input, { ...init, headers });
}
