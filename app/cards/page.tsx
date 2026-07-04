// Vitrina de cards especiales (UC-07) — Server Component, ISR 600s.
// PlayerCard es client (flip/holo); el fetch queda en el servidor.
import Link from "next/link";
import PlayerCard from "@/components/PlayerCard";
import { getSpecialCards } from "@/lib/api";
import type { Tier } from "@/lib/types";

export const revalidate = 600;

export const metadata = {
  title: "Vitrina",
  description: "Las cards más raras del Mundial 2026 — la rareza se gana en cancha.",
};

const TIER_FILTERS: { value: Tier | undefined; label: string }[] = [
  { value: undefined, label: "Todas" },
  { value: "holo", label: "Holo" },
  { value: "gold", label: "Oro" },
  { value: "silver", label: "Plata" },
];

export default async function CardsPage({
  searchParams,
}: {
  searchParams: Promise<{ tier?: string }>;
}) {
  const { tier } = await searchParams;
  const activeTier = (["holo", "gold", "silver"] as const).find((t) => t === tier);
  const { cards } = await getSpecialCards(activeTier, 48);

  return (
    <div className="space-y-8">
      <div>
        <p className="section-subtitle">Cards especiales</p>
        <h1 className="section-title mt-2 text-5xl sm:text-7xl">Vitrina</h1>
        <p className="mt-4 max-w-md text-line/60">
          Las cards más raras del torneo. La rareza no se compra: se gana en cancha.
        </p>
      </div>

      <div className="flex gap-2">
        {TIER_FILTERS.map((f) => {
          const active = f.value === activeTier;
          return (
            <Link
              key={f.label}
              href={f.value ? `/cards?tier=${f.value}` : "/cards"}
              className={`chip-glow rounded-full px-4 py-1.5 font-display text-sm font-bold ${
                active
                  ? "bg-grass text-pitch-950 shadow-[0_0_18px_rgba(160,255,39,0.35)]"
                  : "border hairline bg-pitch-900 text-line/70 hover:text-line"
              }`}
            >
              {f.label}
            </Link>
          );
        })}
      </div>

      {cards.length === 0 ? (
        <p className="py-16 text-center text-line/50">
          Aún no hay cards de este tier — el torneo las irá revelando.
        </p>
      ) : (
        <div className="flex flex-wrap justify-center gap-4 sm:justify-start">
          {cards.map((card) => (
            <div key={card.player_id} className="flex flex-col items-center gap-1.5">
              <PlayerCard card={card} />
              <Link href={`/cards/${card.player_id}`} className="btn-ghost">
                Ver card completa <span className="ghost-arrow">→</span>
              </Link>
            </div>
          ))}
        </div>
      )}

      <p className="text-center text-xs text-line/40">
        Tocá una card para ver el reverso.
      </p>
    </div>
  );
}
