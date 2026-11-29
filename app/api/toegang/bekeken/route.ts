import { NextRequest, NextResponse } from "next/server";
import { SESSIE_COOKIE, leesToken, schrijfLog, tel, veiligePad } from "../../../lib/toegang";

// Logt een bekeken pagina voor iemand die via het slot is ingelogd
export async function POST(req: NextRequest) {
  const email = leesToken(req.cookies.get(SESSIE_COOKIE)?.value);
  if (!email) return new NextResponse(null, { status: 204 });

  // Grens tegen volspammen van het logboek
  if ((await tel(`toegang:bekeken:${email}`, 3600)) > 300) return new NextResponse(null, { status: 204 });

  const body = await req.text().then((t) => JSON.parse(t)).catch(() => ({}));
  await schrijfLog("bekeken", email, req.headers, veiligePad(body.pagina));
  return new NextResponse(null, { status: 204 });
}
