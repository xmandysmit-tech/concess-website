import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, gelijk, leesLog, leesToken, maakToken, tel, bezoekerInfo } from "../../lib/toegang";

const wachtwoord = () => process.env.LOGBOEK_WACHTWOORD || (process.env.NODE_ENV !== "production" ? "test" : "");

// Inloggen op het logboek
export async function POST(req: NextRequest) {
  const { ip } = bezoekerInfo(req.headers);
  if ((await tel(`toegang:logboek-poging:${ip}`, 900)) > 10) {
    return NextResponse.json({ error: "Te veel pogingen, probeer het later opnieuw." }, { status: 429 });
  }
  const body = await req.json().catch(() => ({}));
  const ww = wachtwoord();
  if (!ww || !gelijk(String(body.wachtwoord || ""), ww)) {
    return NextResponse.json({ error: "Onjuist wachtwoord." }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, maakToken("admin", 12 * 3600), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 12 * 3600,
  });
  return res;
}

// Logboek ophalen
export async function GET(req: NextRequest) {
  if (leesToken(req.cookies.get(ADMIN_COOKIE)?.value) !== "admin") {
    return NextResponse.json({ error: "Niet ingelogd." }, { status: 401 });
  }
  try {
    return NextResponse.json({ regels: await leesLog() }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Logboek kon niet worden geladen." }, { status: 500 });
  }
}
