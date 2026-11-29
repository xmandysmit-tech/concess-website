import { NextRequest, NextResponse } from "next/server";
import { veiligePad, SESSIE_COOKIE, sessieMinuten, gelijk, haal, hashCode, maakToken, schrijfLog, wis, zet } from "../../../lib/toegang";

const MAX_POGINGEN = 5;

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const email = String(body.email || "").trim().toLowerCase();
  const code = String(body.code || "").replace(/\D/g, "");
  const pagina = veiligePad(body.naar);

  const sleutel = `toegang:code:${email}`;
  const opgeslagen = await haal(sleutel);
  if (!email || !opgeslagen) {
    return NextResponse.json({ error: "Code verlopen. Vraag een nieuwe aan." }, { status: 400 });
  }

  const data = JSON.parse(opgeslagen) as { hash: string; pogingen: number };

  if (code.length !== 6 || !gelijk(hashCode(email, code), data.hash)) {
    data.pogingen += 1;
    await schrijfLog("foute_code", email, req.headers, pagina);
    if (data.pogingen >= MAX_POGINGEN) {
      await wis(sleutel);
      return NextResponse.json({ error: "Te vaak fout. Vraag een nieuwe code aan." }, { status: 400 });
    }
    await zet(sleutel, JSON.stringify(data), 600);
    return NextResponse.json({ error: "Onjuiste code." }, { status: 400 });
  }

  await wis(sleutel);
  await schrijfLog("ingelogd", email, req.headers, pagina);

  // Ingelogd voor sessieMinuten(); daarna terug naar het slot
  const seconden = sessieMinuten() * 60;
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSIE_COOKIE, maakToken(email, seconden), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: seconden,
  });
  return res;
}
