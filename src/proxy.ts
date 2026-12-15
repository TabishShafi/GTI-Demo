import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, sessionToken } from "@/lib/session";

// Pages: the sign-in session cookie (see /login).
// /api/*: the x-api-key header (GTI_API_KEY) for TrueMed Capture, or the session
// cookie so the portal's own pages can show PDFs.
export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === "/login") return NextResponse.next();
  const isApi = pathname.startsWith("/api/");
  const key = process.env.GTI_API_KEY;
  if (isApi && key && req.headers.get("x-api-key") === key) return NextResponse.next();

  const token = await sessionToken();
  if (token && req.cookies.get(SESSION_COOKIE)?.value === token) return NextResponse.next();

  if (isApi) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.redirect(new URL("/login", req.url));
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
