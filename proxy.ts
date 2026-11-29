import { NextRequest, NextResponse } from "next/server";
import { SLOT_AAN, PAS_COOKIE, SESSIE_COOKIE, leesToken, maakToken } from "./app/lib/toegang";

// Paden die altijd bereikbaar zijn, ook als de site op slot staat
const VRIJ = ["/toegang", "/api/toegang", "/logboek", "/api/logboek", "/robots.txt"];

const SESSIE_SECONDEN = 12 * 3600;

// Een volledige paginalading (eerste bezoek, verversen, nieuw tabblad) of
// een verzoek van binnen de site (doorklikken, data ophalen)?
function isPaginaLading(req: NextRequest) {
  if (req.headers.get("rsc") || req.headers.get("next-router-prefetch")) return false;
  const dest = req.headers.get("sec-fetch-dest");
  if (dest) return dest === "document" || dest === "iframe";
  return req.method === "GET" && (req.headers.get("accept") || "").includes("text/html");
}

function cookieOpties(maxAge?: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    ...(maxAge ? { maxAge } : {}),
  };
}

export function proxy(req: NextRequest) {
  if (!SLOT_AAN()) return NextResponse.next();

  const pad = req.nextUrl.pathname;
  if (VRIJ.some((v) => pad === v || pad.startsWith(v + "/"))) return NextResponse.next();

  if (isPaginaLading(req)) {
    // Alleen toegestaan met de eenmalige pas van net ingelogd. Die wordt meteen
    // verbruikt, dus verversen of een nieuw tabblad stuurt je terug naar het slot.
    const email = leesToken(req.cookies.get(PAS_COOKIE)?.value);
    if (email) {
      const res = NextResponse.next();
      res.cookies.set(PAS_COOKIE, "", { ...cookieOpties(), maxAge: 0 });
      // Sessiecookie zonder vervaldatum: alleen voor doorklikken binnen deze paginalading
      res.cookies.set(SESSIE_COOKIE, maakToken(email, SESSIE_SECONDEN), cookieOpties());
      res.headers.set("X-Robots-Tag", "noindex, nofollow");
      res.headers.set("Cache-Control", "private, no-store");
      return res;
    }
  } else if (leesToken(req.cookies.get(SESSIE_COOKIE)?.value)) {
    const res = NextResponse.next();
    res.headers.set("Cache-Control", "private, no-store");
    return res;
  }

  if (pad.startsWith("/api/") || !isPaginaLading(req)) {
    return NextResponse.json({ error: "Geen toegang" }, { status: 401 });
  }

  const url = req.nextUrl.clone();
  url.pathname = "/toegang";
  url.search = "";
  if (pad !== "/") url.searchParams.set("naar", pad + req.nextUrl.search);
  const res = NextResponse.redirect(url);
  res.cookies.set(SESSIE_COOKIE, "", { ...cookieOpties(), maxAge: 0 });
  return res;
}

export const config = {
  matcher: ["/((?!_next|favicon.ico|favicon.png|icon.png|apple-icon.png|images|logos).*)"],
};
