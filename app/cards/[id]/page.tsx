// Detalle de player card (UC-03): card en grande + radar + historia del tier.
import Link from "next/link";
import { notFound } from "next/navigation";
import PlayerCard from "@/components/PlayerCard";
import RadarStats from "@/components/RadarStats";
import { getPlayerCard } from "@/lib/api";
import type { PlayerCardData, Tier } from "@/lib/types";

export const revalidate = 600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  try {
    const p = await getPlayerCard(Number(id));
    return { title: `${p.name} · Card ${p.tier}` };
  } catch {
    return { title: "Card" };
  }
}

const TIER_LABEL: Record<Tier, string> = {
  base: "Base",
  silver: "Plata",
  gold: "Oro",
  holo: "Holo",
};

const REASON_LABEL: Record<string, string> = {
  hat_trick: "Hat-trick",
  tournament_top_scorer_pace: "Ritmo de goleador histórico",
  multi_goal: "Multigoleador del torneo",
  clean_sheet_streak: "Racha de vallas invictas",
  goal_contribution: "Gol o asistencia",
  consistent_presence: "Presencia constante",
};

export default async function CardDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const playerId = Number(id);
  if (!Number.isInteger(playerId)) notFound();

  let player: PlayerCardData;
  try {
    player = await getPlayerCard(playerId);
  } catch {
    notFound();
  }

  const hasRadar =
    player.radar_stats && Object.keys(player.radar_stats).length > 0;

  return (
    <div className="space-y-10">
      <Link
        href={`/selecciones/${player.team_id}`}
        className="btn-ghost btn-ghost-back"
      >
        <span className="ghost-arrow">←</span> {player.team_name}
      </Link>

      <div className="flex flex-col items-center gap-10 lg:flex-row lg:items-start">
        {/* Card en tamaño detalle */}
        <div className="shrink-0">
          <PlayerCard card={player} size="detail" />
          <p className="mt-2 text-center text-xs text-line/40">
            Tocá la card para voltearla
          </p>
        </div>

        <div className="w-full max-w-xl space-y-8">
          <div>
            <h1 className="font-display text-3xl font-bold">{player.name}</h1>
            <p className="mt-1 text-sm text-line/60">
              {player.nationality ?? player.team_name}
              {player.date_of_birth && (
                <> · {new Intl.DateTimeFormat("es", { dateStyle: "long" }).format(new Date(player.date_of_birth))}</>
              )}
            </p>
          </div>

          {/* Radar */}
          {hasRadar ? (
            <RadarStats stats={player.radar_stats} />
          ) : (
            <p className="rounded-lg border border-dashed hairline p-6 text-center text-sm text-line/40">
              Sin atributos aún — esta card despierta cuando el jugador pise la cancha.
            </p>
          )}

          {/* Historia del tier */}
          <section>
            <h2 className="mb-3 font-display text-lg font-bold">
              Historia de la card
            </h2>
            {player.tier_history.length === 0 ? (
              <p className="text-sm text-line/50">
                Card base — todavía no gana rareza. Se promueve sola con goles,
                asistencias o vallas invictas.
              </p>
            ) : (
              <ol className="space-y-2 border-l hairline pl-4">
                {player.tier_history.map((h, i) => (
                  <li key={i} className="relative">
                    <span className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-gold-soft" />
                    <p className="text-sm">
                      <span className="font-display font-bold text-gold-soft">
                        ⬆ {TIER_LABEL[h.tier]}
                      </span>{" "}
                      · {REASON_LABEL[h.reason] ?? h.reason}
                    </p>
                    <p className="text-xs text-line/40">
                      {new Intl.DateTimeFormat("es", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      }).format(new Date(h.at))}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
