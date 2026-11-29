"use client";
import { useState } from "react";

const serif = { fontFamily: "'DM Serif Display', Georgia, serif" };

export default function ToegangPage() {
  const [stap, setStap] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [fout, setFout] = useState("");
  const [bezig, setBezig] = useState(false);

  async function post(url: string, data: object) {
    const naar = new URLSearchParams(window.location.search).get("naar") || "/";
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, naar }) });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error || "Er ging iets mis.");
    return json;
  }

  async function vraagCode(e?: React.FormEvent) {
    e?.preventDefault();
    setBezig(true);
    setFout("");
    try {
      await post("/api/toegang/code", { email });
      setStap("code");
      setCode("");
    } catch (err) {
      setFout((err as Error).message);
    } finally {
      setBezig(false);
    }
  }

  async function controleer(e: React.FormEvent) {
    e.preventDefault();
    setBezig(true);
    setFout("");
    try {
      await post("/api/toegang/verify", { email, code });
      const naar = new URLSearchParams(window.location.search).get("naar");
      window.location.href = naar && naar.startsWith("/") && !naar.startsWith("//") ? naar : "/";
    } catch (err) {
      setFout((err as Error).message);
      setBezig(false);
    }
  }

  const veld = "w-full px-5 py-3 rounded-full text-sm text-dark-900 outline-none text-center";
  const knop = "w-full px-5 py-3 rounded-full text-xs tracking-widest uppercase transition-opacity disabled:opacity-50";

  return (
    <main className="fixed inset-0 z-[100] flex flex-col items-center justify-center px-6" style={{ background: "var(--color-dark-900)" }}>
      <p className="text-linen-200 text-3xl mb-3 tracking-tight" style={serif}>
        CONCESS.
      </p>
      <p className="text-xs tracking-wide mb-10 text-center max-w-xs" style={{ color: "var(--color-taupe-400)", fontFamily: "var(--font-sans)" }}>
        {stap === "email"
          ? "Deze website is tijdelijk alleen te bekijken met een code. Vul je e-mail in en je ontvangt er direct een."
          : `We hebben een code van 6 cijfers gestuurd naar ${email}.`}
      </p>

      {stap === "email" ? (
        <form onSubmit={vraagCode} className="flex flex-col items-center gap-3 w-72" style={{ fontFamily: "var(--font-sans)" }}>
          <input
            type="email"
            required
            autoFocus
            autoComplete="email"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setFout(""); }}
            placeholder="E-mail"
            className={veld}
            style={{ background: "var(--color-linen-200)" }}
          />
          <button type="submit" disabled={bezig} className={knop} style={{ background: "var(--color-taupe-500)", color: "white" }}>
            {bezig ? "Versturen..." : "Stuur code →"}
          </button>
        </form>
      ) : (
        <form onSubmit={controleer} className="flex flex-col items-center gap-3 w-72" style={{ fontFamily: "var(--font-sans)" }}>
          <input
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            maxLength={6}
            value={code}
            onChange={(e) => { setCode(e.target.value.replace(/\D/g, "")); setFout(""); }}
            placeholder="000000"
            className={`${veld} tracking-[0.5em] text-lg`}
            style={{ background: "var(--color-linen-200)" }}
          />
          <button type="submit" disabled={bezig || code.length !== 6} className={knop} style={{ background: "var(--color-taupe-500)", color: "white" }}>
            {bezig ? "Controleren..." : "Inloggen →"}
          </button>
          <div className="flex gap-4 mt-2 text-xs" style={{ color: "var(--color-taupe-400)" }}>
            <button type="button" onClick={() => vraagCode()} disabled={bezig} className="underline underline-offset-4">
              Nieuwe code
            </button>
            <button type="button" onClick={() => { setStap("email"); setFout(""); }} className="underline underline-offset-4">
              Ander e-mailadres
            </button>
          </div>
        </form>
      )}

      {fout && <p className="text-red-400 text-xs tracking-wide mt-4" style={{ fontFamily: "var(--font-sans)" }}>{fout}</p>}
    </main>
  );
}
