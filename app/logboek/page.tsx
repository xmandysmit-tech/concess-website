"use client";
import { useCallback, useEffect, useMemo, useState } from "react";

type Regel = {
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

const PROVINCIE: Record<string, string> = {
  DR: "Drenthe", FL: "Flevoland", FR: "Friesland", GE: "Gelderland", GR: "Groningen", LI: "Limburg",
  NB: "Noord-Brabant", NH: "Noord-Holland", OV: "Overijssel", UT: "Utrecht", ZE: "Zeeland", ZH: "Zuid-Holland",
};

function locatie(r: Regel) {
  const regio = r.land === "NL" && r.regio ? PROVINCIE[r.regio] || r.regio : r.regio;
  return [r.postcode, r.stad, regio, r.land].filter(Boolean).join(", ");
}

const TYPE_LABEL: Record<Regel["type"], { tekst: string; kleur: string }> = {
  ingelogd: { tekst: "Ingelogd", kleur: "#3f7a4f" },
  code_aangevraagd: { tekst: "Code aangevraagd", kleur: "#96897F" },
  foute_code: { tekst: "Foute code", kleur: "#b5543c" },
  geweigerd: { tekst: "Geweigerd", kleur: "#b5543c" },
  bekeken: { tekst: "Pagina bekeken", kleur: "#5b7a99" },
  geblokkeerd: { tekst: "Geblokkeerd", kleur: "#c9a227" },
  slotpagina: { tekst: "Slotpagina bezocht", kleur: "#B8B3AD" },
};

const PAGINA_NAAM: Record<string, string> = { "/": "Home", "/over-ons": "Over ons" };
function paginaNaam(p?: string) {
  if (!p) return "";
  if (PAGINA_NAAM[p]) return PAGINA_NAAM[p];
  const delen = p.split("/").filter(Boolean).map((d) => decodeURIComponent(d).replace(/-/g, " "));
  return delen.map((d) => d.charAt(0).toUpperCase() + d.slice(1)).join(" › ");
}

const sans = { fontFamily: "var(--font-sans)" };
const serif = { fontFamily: "'DM Serif Display', Georgia, serif" };

function datum(iso: string) {
  return new Date(iso).toLocaleString("nl-NL", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

function apparaat(ua: string) {
  const os = /iPhone|iPad/.test(ua) ? "iOS" : /Android/.test(ua) ? "Android" : /Mac OS/.test(ua) ? "Mac" : /Windows/.test(ua) ? "Windows" : /Linux/.test(ua) ? "Linux" : "";
  const br = /Edg\//.test(ua) ? "Edge" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "";
  return [br, os].filter(Boolean).join(" op ") || "Onbekend";
}

export default function LogboekPage() {
  const [status, setStatus] = useState<"laden" | "login" | "klaar">("laden");
  const [regels, setRegels] = useState<Regel[]>([]);
  const [ww, setWw] = useState("");
  const [fout, setFout] = useState("");
  const [filter, setFilter] = useState<"alles" | "ingelogd" | "bekeken" | "slotpagina" | "mislukt">("ingelogd");
  const [zoek, setZoek] = useState("");

  const laad = useCallback(async () => {
    const res = await fetch("/api/logboek", { cache: "no-store" });
    if (res.status === 401) return setStatus("login");
    const json = await res.json();
    if (!res.ok) {
      setFout(json.error || "Laden mislukt.");
      return setStatus("klaar");
    }
    setRegels(json.regels);
    setStatus("klaar");
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- data ophalen bij openen
    laad();
  }, [laad]);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setFout("");
    const res = await fetch("/api/logboek", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ wachtwoord: ww }) });
    if (!res.ok) return setFout((await res.json().catch(() => ({}))).error || "Onjuist wachtwoord.");
    setWw("");
    laad();
  }

  const zichtbaar = useMemo(() => {
    const q = zoek.trim().toLowerCase();
    return regels.filter((r) => {
      if (filter === "ingelogd" && r.type !== "ingelogd") return false;
      if (filter === "bekeken" && r.type !== "bekeken") return false;
      if (filter === "slotpagina" && r.type !== "slotpagina") return false;
      if (filter === "mislukt" && r.type !== "foute_code" && r.type !== "geweigerd" && r.type !== "geblokkeerd") return false;
      return !q || r.email.includes(q) || r.ip.includes(q) || locatie(r).toLowerCase().includes(q) || (r.pagina || "").includes(q);
    });
  }, [regels, filter, zoek]);

  const personen = useMemo(() => {
    const map = new Map<string, { email: string; keer: number; laatst: string }>();
    for (const r of regels) {
      if (r.type !== "ingelogd") continue;
      const p = map.get(r.email);
      if (p) p.keer += 1;
      else map.set(r.email, { email: r.email, keer: 1, laatst: r.tijd });
    }
    return [...map.values()];
  }, [regels]);

  function exporteer() {
    const kop = ["Tijd", "Type", "E-mail", "Pagina", "IP-adres", "Land", "Provincie/regio", "Stad", "Postcode", "Breedtegraad", "Lengtegraad", "Browser"];
    const rijen = zichtbaar.map((r) => [datum(r.tijd), TYPE_LABEL[r.type].tekst, r.email, r.pagina || "", r.ip, r.land, r.regio || "", r.stad, r.postcode || "", r.lat || "", r.lon || "", r.browser]);
    const csv = [kop, ...rijen].map((rij) => rij.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\n");
    const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `concess-logboek-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (status === "laden") return <main className="min-h-screen" style={{ background: "var(--color-linen-100)" }} />;

  if (status === "login") {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center px-6" style={{ background: "var(--color-dark-900)" }}>
        <p className="text-linen-200 text-3xl mb-2 tracking-tight" style={serif}>CONCESS.</p>
        <p className="text-xs tracking-widest uppercase mb-10" style={{ color: "var(--color-taupe-400)", ...sans }}>Logboek</p>
        <form onSubmit={login} className="flex flex-col gap-3 w-72" style={sans}>
          <input
            type="password"
            autoFocus
            value={ww}
            onChange={(e) => { setWw(e.target.value); setFout(""); }}
            placeholder="Wachtwoord"
            className="w-full px-5 py-3 rounded-full text-sm text-dark-900 outline-none text-center"
            style={{ background: "var(--color-linen-200)" }}
          />
          <button type="submit" className="w-full px-5 py-3 rounded-full text-xs tracking-widest uppercase" style={{ background: "var(--color-taupe-500)", color: "white" }}>
            Openen →
          </button>
          {fout && <p className="text-red-400 text-xs text-center">{fout}</p>}
        </form>
      </main>
    );
  }

  const tab = (id: typeof filter, tekst: string) => (
    <button
      onClick={() => setFilter(id)}
      className="px-4 py-2 rounded-full text-xs tracking-wide transition-colors"
      style={filter === id ? { background: "var(--color-dark-900)", color: "white" } : { background: "white", color: "var(--color-dark-700)", border: "1px solid var(--color-linen-300)" }}
    >
      {tekst}
    </button>
  );

  return (
    <main className="min-h-screen px-6 pt-12 pb-20" style={{ background: "var(--color-linen-100)", ...sans }}>
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs tracking-widest uppercase mb-2" style={{ color: "var(--color-taupe-500)" }}>Concess</p>
            <h1 className="text-4xl" style={{ ...serif, color: "var(--color-dark-900)" }}>Logboek</h1>
          </div>
          <div className="flex gap-2">
            <button onClick={laad} className="px-4 py-2 rounded-full text-xs tracking-wide" style={{ background: "white", border: "1px solid var(--color-linen-300)", color: "var(--color-dark-700)" }}>
              Vernieuwen
            </button>
            <button onClick={exporteer} className="px-4 py-2 rounded-full text-xs tracking-wide" style={{ background: "var(--color-taupe-500)", color: "white" }}>
              Exporteer CSV
            </button>
          </div>
        </div>

        {fout && <p className="text-red-500 text-sm mb-6">{fout}</p>}

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-10">
          {[
            ["Personen ingelogd", personen.length],
            ["Keer ingelogd", regels.filter((r) => r.type === "ingelogd").length],
            ["Pagina's bekeken", regels.filter((r) => r.type === "bekeken").length],
            ["Bezoekers slotpagina", new Set(regels.filter((r) => r.type === "slotpagina").map((r) => r.ip)).size],
            ["Geblokkeerd of mislukt", regels.filter((r) => r.type === "foute_code" || r.type === "geweigerd" || r.type === "geblokkeerd").length],
          ].map(([label, waarde]) => (
            <div key={label} className="bg-white rounded-2xl px-5 py-4" style={{ border: "1px solid var(--color-linen-300)" }}>
              <p className="text-2xl" style={{ color: "var(--color-dark-900)" }}>{waarde}</p>
              <p className="text-xs mt-1" style={{ color: "var(--color-taupe-500)" }}>{label}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-4">
          {tab("ingelogd", "Ingelogd")}
          {tab("bekeken", "Bekeken")}
          {tab("slotpagina", "Bezoeken slotpagina")}
          {tab("mislukt", "Geblokkeerd / mislukt")}
          {tab("alles", "Alles")}
          <input
            value={zoek}
            onChange={(e) => setZoek(e.target.value)}
            placeholder="Zoek op e-mail, pagina, IP, stad of postcode"
            className="ml-auto px-4 py-2 rounded-full text-xs outline-none w-64 max-w-full bg-white"
            style={{ border: "1px solid var(--color-linen-300)" }}
          />
        </div>

        <div className="bg-white rounded-2xl overflow-x-auto" style={{ border: "1px solid var(--color-linen-300)" }}>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs" style={{ color: "var(--color-taupe-500)", borderBottom: "1px solid var(--color-linen-300)" }}>
                {["Tijd", "Wat", "E-mail", "Pagina", "IP-adres", "Locatie", "Apparaat"].map((k) => (
                  <th key={k} className="font-normal px-5 py-3 whitespace-nowrap">{k}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {zichtbaar.length === 0 && (
                <tr><td colSpan={7} className="px-5 py-10 text-center" style={{ color: "var(--color-taupe-500)" }}>Nog niks te zien.</td></tr>
              )}
              {zichtbaar.map((r, i) => (
                <tr key={i} style={{ borderBottom: "1px solid var(--color-linen-100)", color: "var(--color-dark-800)" }}>
                  <td className="px-5 py-3 whitespace-nowrap">{datum(r.tijd)}</td>
                  <td className="px-5 py-3 whitespace-nowrap">
                    <span className="inline-flex items-center gap-2 text-xs">
                      <span className="w-1.5 h-1.5 rounded-full" style={{ background: TYPE_LABEL[r.type].kleur }} />
                      {TYPE_LABEL[r.type].tekst}
                    </span>
                  </td>
                  <td className="px-5 py-3">{r.email || <span style={{ color: "var(--color-taupe-400)" }}>Onbekend</span>}</td>
                  <td className="px-5 py-3 whitespace-nowrap" title={r.pagina}>{paginaNaam(r.pagina)}</td>
                  <td className="px-5 py-3 whitespace-nowrap font-mono text-xs">{r.ip}</td>
                  <td className="px-5 py-3 whitespace-nowrap">
                    {locatie(r) || "Onbekend"}
                    {r.lat && r.lon && (
                      <a
                        href={`https://www.google.com/maps?q=${r.lat},${r.lon}`}
                        target="_blank"
                        rel="noreferrer"
                        className="ml-2 text-xs underline underline-offset-2"
                        style={{ color: "var(--color-taupe-500)" }}
                      >
                        kaart
                      </a>
                    )}
                  </td>
                  <td className="px-5 py-3 whitespace-nowrap" title={r.browser}>{apparaat(r.browser)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
