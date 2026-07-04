"use client";

// Refresco automático para páginas con partidos EN VIVO (convención:
// polling 60s in-play). router.refresh() re-renderiza los Server
// Components sin perder estado de UI. Pausado si la pestaña está oculta
// o el usuario prefiere reducir movimiento de datos... (no aplica: datos ≠ motion).
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function AutoRefresh({
  active,
  seconds = 60,
}: {
  active: boolean;
  seconds?: number;
}) {
  const router = useRouter();

  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => {
      if (document.visibilityState === "visible") {
        router.refresh();
      }
    }, seconds * 1000);
    return () => clearInterval(id);
  }, [active, seconds, router]);

  return null;
}
