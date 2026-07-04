// Match center (UC-06) — scrollytelling + protagonistas.
// Server Component: fetch aquí; MatchScrolly (client) anima con GSAP.
// ISR 60s + AutoRefresh cuando el partido está en vivo.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AutoRefresh from "@/components/AutoRefresh";
import MatchScrolly from "@/components/MatchScrolly";
import PlayerCard from "@/components/PlayerCard";
import { getMatch, getTeam } from "@/lib/api";
import type { MatchCenter, SpecialCard, TeamProfile } from "@/lib/types";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  try {
    const m = await getMatch(Number(id));
    const title = `${m.home_code ?? "?"} ${m.score_home ?? ""}${
      m.status === "FINISHED" ? ":" : "vs"
    }${m.score_away ?? ""} ${m.away_code ?? "?"}`.replace(/\s+/g, " ");
    return { title };
  } catch {
    return { title: "Partido" };
  }
}

export default async function MatchPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const matchId = Number(id);
  if (!Number.isInteger(matchId)) notFound();

  let match: MatchCenter;
  try {
    match = await getMatch(matchId);
  } catch {
    notFound();
  }

  // Protagonistas: cards especiales de ambos planteles (degradación
  // elegante: si un cruce no tiene equipos aún, simplemente no hay cards)
  const rosters = await Promise.all(
    [match.home_team_id, match.away_team_id]
      .filter((tid): tid is number => tid !== null)
      .map((tid) => getTeam(tid).catch(() => null)),
  );

  const protagonists: SpecialCard[] = rosters
    .filter((t): t is TeamProfile => t !== null)
    .flatMap((team) =>
      team.roster
        .filter((p) => p.tier === "gold" || p.tier === "holo")
        .map((p) => ({
          ...p,
          team_name: team.name,
          fifa_code: team.fifa_code,
          crest_url: team.crest_url,
        })),
    )
    .sort((a, b) => (b.stats.goals ?? 0) - (a.stats.goals ?? 0))
    .slice(0, 8);

  const isLive = match.status === "IN_PLAY" || match.status === "PAUSED";

  return (
    <div>
      <AutoRefresh active={isLive} />
      <MatchScrolly match={match} />

      {protagonists.length > 0 && (
        <section className="mx-auto max-w-4xl border-t hairline py-16">
          <h2 className="mb-8 text-center font-display text-2xl font-bold">
            Protagonistas
          </h2>
          <div className="flex flex-wrap justify-center gap-4">
            {protagonists.map((card) => (
              <div key={card.player_id} className="flex flex-col items-center gap-1.5">
                <PlayerCard card={card} />
                <Link href={`/cards/${card.player_id}`} className="btn-ghost">
                  Ver card completa <span className="ghost-arrow">→</span>
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
