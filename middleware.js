import { NextResponse } from "next/server";
import { verifyToken, COOKIE } from "./lib/auth";

export async function middleware(req) {
  const { pathname } = req.nextUrl;

  // Load allowed IP addresses
  const allow = (process.env.ADMIN_ALLOWED_IPS || "")
    .split(",")
    .map(s => s.trim())
    .filter(Boolean);

  // Read IP address: prefer x-forwarded-for (set by a trusted reverse proxy),
  // fall back to x-real-ip, then to the raw connection IP.
  const ip =
    (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() ||
    req.headers.get("x-real-ip") ||
    req.ip ||
    "";

  console.log("[MIDDLEWARE] incoming IP:", ip);

  // IP restriction
  if (allow.length && !allow.includes(ip)) {
    console.warn("[ACCESS DENIED] IP check failed for:", ip);
    return new NextResponse("Forbidden", { status: 403 });
  }

  // Public routes: landing page and login
  if (
    pathname === "/" ||
    pathname === "/login" ||
    pathname === "/api/login"
  ) {
    return NextResponse.next();
  }

  // Existing ingestion API
  if (pathname === "/api/ingest") {
    return NextResponse.next();
  }

  // Server monitoring API (API key verified inside the route handler)
  if (pathname === "/api/server-monitor" && req.method === "POST") {
    return NextResponse.next();
  }

  // SQLi monitoring API (x-ingest-key verified inside the route handler)
  if (pathname === "/api/sqli-monitor" && req.method === "POST") {
    return NextResponse.next();
  }

  // Verify administrator authentication
  const admin = await verifyToken(req.cookies.get(COOKIE)?.value);

  if (!admin) {
    if (pathname.startsWith("/api")) {
      return NextResponse.json(
        { error: "Admin authentication required" },
        { status: 401 }
      );
    }
    return NextResponse.redirect(new URL("/login", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next|favicon.ico).*)"]
};