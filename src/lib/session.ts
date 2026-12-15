// The demo has one login (DEMO_USER / DEMO_PASSWORD). The session cookie is a
// hash of those credentials, so changing the password signs everyone out.
// Web Crypto, so the same code runs in proxy.ts and in the sign-in action.
export const SESSION_COOKIE = "gti_session";

export async function sessionToken(): Promise<string | null> {
  const { DEMO_USER, DEMO_PASSWORD } = process.env;
  if (!DEMO_USER || !DEMO_PASSWORD) return null;
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`gti-demo-session:${DEMO_USER}:${DEMO_PASSWORD}`));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}
