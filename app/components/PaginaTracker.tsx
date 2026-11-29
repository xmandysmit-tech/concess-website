"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Meldt elke bekeken pagina aan het logboek (alleen actief als de site op slot staat)
export default function PaginaTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname === "/toegang" || pathname === "/logboek") return;
    fetch("/api/toegang/bekeken", {
      method: "POST",
      body: JSON.stringify({ pagina: pathname }),
      headers: { "Content-Type": "text/plain" },
      credentials: "same-origin",
      keepalive: true,
    }).catch(() => {});
  }, [pathname]);

  return null;
}
