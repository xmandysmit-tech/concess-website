import { NextRequest, NextResponse } from "next/server";
import { randomInt } from "crypto";
import { Resend } from "resend";
import { veiligePad, bezoekerInfo, emailToegestaan, hashCode, opslagKlaar, schrijfLog, tel, zet } from "../../../lib/toegang";

const GELDIG_MINUTEN = 10;

export async function POST(req: NextRequest) {
  if (!opslagKlaar()) {
    return NextResponse.json({ error: "Toegang is nog niet ingesteld." }, { status: 503 });
  }

  const body = await req.json().catch(() => ({}));
  const email = String(body.email || "").trim().toLowerCase();
  const pagina = veiligePad(body.naar);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) {
    return NextResponse.json({ error: "Vul een geldig e-mailadres in." }, { status: 400 });
  }

  const { ip } = bezoekerInfo(req.headers);
  const perEmail = await tel(`toegang:aanvraag:email:${email}`, 3600);
  const perIp = await tel(`toegang:aanvraag:ip:${ip}`, 3600);
  if (perEmail > 5 || perIp > 20) {
    return NextResponse.json({ error: "Te veel aanvragen. Probeer het over een uur opnieuw." }, { status: 429 });
  }

  if (!emailToegestaan(email)) {
    await schrijfLog("geweigerd", email, req.headers, pagina);
    return NextResponse.json({ error: "Dit e-mailadres heeft geen toegang." }, { status: 403 });
  }

  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  await zet(`toegang:code:${email}`, JSON.stringify({ hash: hashCode(email, code), pogingen: 0 }), GELDIG_MINUTEN * 60);

  if (process.env.RESEND_API_KEY) {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error } = await resend.emails.send({
      from: "Concess <noreply@concess.nl>",
      to: email,
      subject: `Je inlogcode: ${code}`,
      text: `Je code voor concess.nl is ${code}\n\nDe code is ${GELDIG_MINUTEN} minuten geldig. Heb je dit niet aangevraagd? Dan kun je deze mail negeren.`,
      html: `
        <div style="font-family:Georgia,serif;max-width:440px;margin:0 auto;padding:40px 24px;color:#1E1C1A;background:#F4F3F1">
          <p style="font-size:22px;letter-spacing:-0.5px;margin:0 0 32px">CONCESS.</p>
          <p style="font-family:Arial,sans-serif;font-size:14px;color:#6E6259;margin:0 0 12px">Je code om de website te bekijken:</p>
          <p style="font-size:36px;letter-spacing:8px;margin:0 0 24px;font-family:Arial,sans-serif;font-weight:bold">${code}</p>
          <p style="font-family:Arial,sans-serif;font-size:12px;color:#96897F;margin:0">De code is ${GELDIG_MINUTEN} minuten geldig. Heb je dit niet aangevraagd? Dan kun je deze mail negeren.</p>
        </div>`,
    });
    if (error) {
      console.error("Resend fout", error);
      return NextResponse.json({ error: "Mail versturen lukte niet. Probeer het opnieuw." }, { status: 502 });
    }
  } else if (process.env.NODE_ENV !== "production") {
    console.log(`[toegang] Code voor ${email}: ${code}`);
  } else {
    return NextResponse.json({ error: "Mail is nog niet ingesteld." }, { status: 503 });
  }

  await schrijfLog("code_aangevraagd", email, req.headers, pagina);
  return NextResponse.json({ ok: true });
}
