"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Meldt elke bekeken pagina aan het logboek (alleen actief als de site op slot staat)
export default function PaginaTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname === "/toegang" || pathname === "/logboek") return;
    const data = JSON.stringify({ pagina: pathname });
    if (!navigator.sendBeacon?.("/api/toegang/bekeken", new Blob([data], { type: "application/json" }))) {
      fetch("/api/toegang/bekeken", { method: "POST", body: data, headers: { "Content-Type": "application/json" }, keepalive: true }).catch(() => {});
    }
  }, [pathname]);

  return null;
}
