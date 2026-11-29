import { NextRequest, NextResponse } from "next/server";
import type { NextFetchEvent } from "next/server";
import { SLOT_AAN, SESSIE_COOKIE, isBot, leesToken, schrijfLog } from "./app/lib/toegang";

// Paden die altijd bereikbaar zijn, ook als de site op slot staat
const VRIJ = ["/toegang", "/api/toegang", "/logboek", "/api/logboek", "/robots.txt"];

// Een volledige paginalading (eerste bezoek, verversen, nieuw tabblad)?
function isPaginaLading(req: NextRequest) {
  if (req.headers.get("rsc") || req.headers.get("next-router-prefetch")) return false;
  const dest = req.headers.get("sec-fetch-dest");
  if (dest) return dest === "document" || dest === "iframe";
  return req.method === "GET" && (req.headers.get("accept") || "").includes("text/html");
}

export function proxy(req: NextRequest, event: NextFetchEvent) {
  if (!SLOT_AAN()) return NextResponse.next();

  const pad = req.nextUrl.pathname;

  // Elk bezoek aan de slotpagina komt in het logboek (alleen IP en locatie)
  if (pad === "/toegang" && isPaginaLading(req) && !isBot(req.headers)) {
    const naar = req.nextUrl.searchParams.get("naar") || "/";
    event.waitUntil(schrijfLog("slotpagina", "", req.headers, naar.split("?")[0]));
  }

  if (VRIJ.some((v) => pad === v || pad.startsWith(v + "/"))) return NextResponse.next();

  // Ingelogd (sessie verloopt vanzelf na TOEGANG_MINUTEN)
  if (leesToken(req.cookies.get(SESSIE_COOKIE)?.value)) {
    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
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
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next|favicon.ico|favicon.png|icon.png|apple-icon.png|images|logos).*)"],
};
