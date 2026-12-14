import { NextResponse, type NextRequest } from "next/server";

// Pages: HTTP basic auth (DEMO_USER / DEMO_PASSWORD).
// /api/*: the x-api-key header (GTI_API_KEY) for TrueMed Capture, or the same basic auth
// so the portal's own pages can show PDFs.
export function proxy(req: NextRequest) {
  const { DEMO_USER, DEMO_PASSWORD, GTI_API_KEY } = process.env;
  const isApi = req.nextUrl.pathname.startsWith("/api/");
  if (isApi && GTI_API_KEY && req.headers.get("x-api-key") === GTI_API_KEY) return NextResponse.next();

  const [scheme, encoded] = (req.headers.get("authorization") ?? "").split(" ");
  if (DEMO_PASSWORD && scheme === "Basic" && encoded && atob(encoded) === `${DEMO_USER}:${DEMO_PASSWORD}`) return NextResponse.next();

  if (isApi) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return new NextResponse("Sign in required", { status: 401, headers: { "WWW-Authenticate": 'Basic realm="GTI Demo Portal"' } });
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
