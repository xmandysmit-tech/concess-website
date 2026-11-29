import { createHmac, createHash, randomBytes, timingSafeEqual } from "crypto";

// Tijdelijk slot op de site. Aan/uit via env-variabele SITE_SLOT=aan.
export const SLOT_AAN = () => process.env.SITE_SLOT === "aan";

export const SESSIE_COOKIE = "concess_review";
export const ADMIN_COOKIE = "concess_logboek";

// Zonder TOEGANG_GEHEIM in productie: willekeurige sleutel, dan werkt geen enkele
// cookie en blijft het slot dicht (nooit terugvallen op een bekende sleutel).
// Hoelang iemand ingelogd blijft na het invullen van de code (standaard 5 minuten)
export function sessieMinuten() {
  const m = Number(process.env.TOEGANG_MINUTEN);
  return Number.isFinite(m) && m > 0 ? m : 5;
}

const NOODSLEUTEL = randomBytes(32).toString("hex");
const GEHEIM = () =>
  process.env.TOEGANG_GEHEIM || (process.env.NODE_ENV === "production" ? NOODSLEUTEL : "dev-geheim-alleen-lokaal");

// ---------- Ondertekende tokens (cookie) ----------

function hmac(data: string) {
  return createHmac("sha256", GEHEIM()).update(data).digest("base64url");
}

export function maakToken(onderwerp: string, geldigSeconden: number) {
  const payload = Buffer.from(`${onderwerp}|${Date.now() + geldigSeconden * 1000}`).toString("base64url");
  return `${payload}.${hmac(payload)}`;
}

export function leesToken(token: string | undefined): string | null {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const verwacht = hmac(payload);
  if (sig.length !== verwacht.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(verwacht))) return null;
  const tekst = Buffer.from(payload, "base64url").toString();
  const scheiding = tekst.lastIndexOf("|");
  const onderwerp = tekst.slice(0, scheiding);
  const verloopt = Number(tekst.slice(scheiding + 1));
  if (!onderwerp || !Number.isFinite(verloopt) || verloopt < Date.now()) return null;
  return onderwerp;
}

export function hashCode(email: string, code: string) {
  return createHash("sha256").update(`${GEHEIM()}|${email}|${code}`).digest("hex");
}

export function gelijk(a: string, b: string) {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

// ---------- Opslag (Upstash Redis via Vercel, lokaal in geheugen) ----------

const REDIS_URL = () => process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN = () => process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

export const opslagKlaar = () => Boolean(REDIS_URL() && REDIS_TOKEN()) || process.env.NODE_ENV !== "production";

type Geheugen = { kv: Map<string, { v: string; tot: number }>; lijst: string[] };
const g = globalThis as unknown as { __toegang?: Geheugen };
const geheugen: Geheugen = (g.__toegang ??= { kv: new Map(), lijst: [] } as Geheugen);

async function redis(cmd: (string | number)[]) {
  const res = await fetch(REDIS_URL()!, {
    method: "POST",
    headers: { Authorization: `Bearer ${REDIS_TOKEN()}`, "Content-Type": "application/json" },
    body: JSON.stringify(cmd),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Redis ${res.status}`);
  return (await res.json()).result;
}

const gebruikRedis = () => Boolean(REDIS_URL() && REDIS_TOKEN());

export async function zet(sleutel: string, waarde: string, seconden: number) {
  if (gebruikRedis()) return void (await redis(["SET", sleutel, waarde, "EX", seconden]));
  geheugen.kv.set(sleutel, { v: waarde, tot: Date.now() + seconden * 1000 });
}

export async function haal(sleutel: string): Promise<string | null> {
  if (gebruikRedis()) return (await redis(["GET", sleutel])) ?? null;
  const item = geheugen.kv.get(sleutel);
  if (!item || item.tot < Date.now()) return null;
  return item.v;
}

export async function wis(sleutel: string) {
  if (gebruikRedis()) return void (await redis(["DEL", sleutel]));
  geheugen.kv.delete(sleutel);
}

// Teller met vervaltijd, voor het beperken van pogingen
export async function tel(sleutel: string, seconden: number): Promise<number> {
  if (gebruikRedis()) {
    const n = await redis(["INCR", sleutel]);
    if (n === 1) await redis(["EXPIRE", sleutel, seconden]);
    return n;
  }
  const huidig = Number(await haal(sleutel)) || 0;
  const item = geheugen.kv.get(sleutel);
  geheugen.kv.set(sleutel, { v: String(huidig + 1), tot: item && item.tot > Date.now() ? item.tot : Date.now() + seconden * 1000 });
  return huidig + 1;
}

// ---------- Logboek ----------

export type LogRegel = {
  tijd: string;
  type: "code_aangevraagd" | "ingelogd" | "foute_code" | "geweigerd" | "bekeken" | "geblokkeerd" | "slotpagina";
  email: string;
  pagina?: string;
  ip: string;
  land: string;
  regio?: string;
  postcode?: string;
  stad: string;
  lat?: string;
  lon?: string;
  browser: string;
};

const LOG_SLEUTEL = "toegang:logboek";
const MAX_REGELS = 5000;

export function bezoekerInfo(headers: Headers) {
  const ip = (headers.get("x-forwarded-for") || "").split(",")[0].trim() || headers.get("x-real-ip") || "onbekend";
  const stad = headers.get("x-vercel-ip-city");
  return {
    ip,
    land: headers.get("x-vercel-ip-country") || "",
    regio: headers.get("x-vercel-ip-country-region") || "",
    postcode: headers.get("x-vercel-ip-postal-code") || "",
    stad: stad ? decodeURIComponent(stad) : "",
    lat: headers.get("x-vercel-ip-latitude") || "",
    lon: headers.get("x-vercel-ip-longitude") || "",
    browser: headers.get("user-agent") || "",
  };
}

export async function schrijfLog(type: LogRegel["type"], email: string, headers: Headers, pagina?: string) {
  const regel: LogRegel = { tijd: new Date().toISOString(), type, email, pagina: pagina ? pagina.slice(0, 200) : undefined, ...bezoekerInfo(headers) };
  try {
    if (gebruikRedis()) {
      await redis(["LPUSH", LOG_SLEUTEL, JSON.stringify(regel)]);
      await redis(["LTRIM", LOG_SLEUTEL, 0, MAX_REGELS - 1]);
    } else {
      geheugen.lijst.unshift(JSON.stringify(regel));
      geheugen.lijst.length = Math.min(geheugen.lijst.length, MAX_REGELS);
    }
  } catch (e) {
    console.error("Logboek schrijven mislukt", e);
  }
}

export async function leesLog(): Promise<LogRegel[]> {
  const ruw: string[] = gebruikRedis() ? await redis(["LRANGE", LOG_SLEUTEL, 0, MAX_REGELS - 1]) : geheugen.lijst;
  return ruw.map((r) => JSON.parse(r));
}

// ---------- Wie mag erin ----------

// TOEGESTANE_EMAILS leeg = iedereen. Anders komma-lijst met adressen en/of @domeinen.
export function emailToegestaan(email: string) {
  const lijst = (process.env.TOEGESTANE_EMAILS || "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  if (lijst.length === 0) return true;
  return lijst.some((r) => (r.startsWith("@") ? email.endsWith(r) : email === r));
}

export const isBot = (headers: Headers) => /bot|crawl|spider|slurp|preview|facebookexternalhit|curl|wget|python|headless/i.test(headers.get("user-agent") || "");

export function veiligePad(pad: unknown) {
  return typeof pad === "string" && pad.startsWith("/") && !pad.startsWith("//") && !pad.startsWith("/\\") ? pad : "/";
}
