// Perfil de selección (UC-04) — mini-álbum del equipo: roster como cards.
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import PlayerCard from "@/components/PlayerCard";
import { getTeam } from "@/lib/api";
import type { Match, Position, SpecialCard, TeamProfile } from "@/lib/types";

export const revalidate = 600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  try {
    const team = await getTeam(Number(id));
    return { title: team.name };
  } catch {
    return { title: "Selección" };
  }
}

const POSITION_SECTIONS: { key: Position; label: string }[] = [
  { key: "Goalkeeper", label: "Porteros" },
  { key: "Defence", label: "Defensas" },
  { key: "Midfield", label: "Mediocampistas" },
  { key: "Offence", label: "Delanteros" },
  { key: "Unknown", label: "Otros" },
];

export default async function TeamPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const teamId = Number(id);
  if (!Number.isInteger(teamId)) notFound();

  let team: TeamProfile;
  try {
    team = await getTeam(teamId);
  } catch {
    notFound();
  }

  // El roster no trae datos del equipo: los inyectamos para reusar PlayerCard
  const toCard = (p: TeamProfile["roster"][number]): SpecialCard => ({
    ...p,
    team_name: team.name,
    fifa_code: team.fifa_code,
    crest_url: team.crest_url,
  });

  const specials = team.roster.filter((p) => p.tier !== "base").length;

  return (
    <div className="space-y-10">
      {/* Header */}
      <section className="flex items-center gap-5">
        {team.crest_url && (
          <Image
            src={team.crest_url}
            alt=""
            width={72}
            height={72}
            style={{ height: "auto" }}
            sizes="72px"
          />
        )}
        <div>
          <p className="section-subtitle">{team.fifa_code}</p>
          <h1 className="section-title mt-1 text-5xl sm:text-6xl">{team.name}</h1>
          <p className="mt-1 text-sm text-line/60">
            {team.coach_name && <>DT: {team.coach_name} · </>}
            {team.group_letter && (
              <Link href={`/grupos/${team.group_letter}`} className="text-grass hover:underline">
                Grupo {team.group_letter}
              </Link>
            )}
            {" · "}
            {specials} {specials === 1 ? "card especial" : "cards especiales"}
          </p>
        </div>
      </section>

      {/* Partidos */}
      <section>
        <h2 className="mb-3 font-display text-xl font-bold">Camino en el torneo</h2>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {team.matches.map((m) => (
            <TeamMatchChip key={m.match_id} match={m} teamId={team.team_id} />
          ))}
        </div>
      </section>

      {/* Roster por posición */}
      {POSITION_SECTIONS.map(({ key, label }) => {
        const players = team.roster.filter((p) => p.position === key);
        if (players.length === 0) return null;
        return (
          <section key={key}>
            <h2 className="mb-4 font-display text-xl font-bold">{label}</h2>
            <div className="flex flex-wrap justify-center gap-4 sm:justify-start">
              {players.map((p) => (
                <div key={p.player_id} className="flex flex-col items-center gap-1.5">
                  <PlayerCard card={toCard(p)} />
                  <Link href={`/cards/${p.player_id}`} className="btn-ghost">
                    Ver card completa <span className="ghost-arrow">→</span>
                  </Link>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function TeamMatchChip({ match: m, teamId }: { match: Match; teamId: number }) {
  const isHome = m.home_team_id === teamId;
  const rivalCode = isHome ? m.away_code : m.home_code;
  const finished = m.status === "FINISHED";
  let result: "G" | "E" | "P" | null = null;
  if (finished && m.score_home !== null && m.score_away !== null) {
    const own = isHome ? m.score_home : m.score_away;
    const rival = isHome ? m.score_away : m.score_home;
    result = own > rival ? "G" : own === rival ? "E" : "P";
  }
  return (
    <div
      className={`flex min-w-[110px] flex-col items-center rounded-lg border px-3 py-2 text-center ${
        result === "G"
          ? "border-grass/50 bg-grass/5"
          : result === "P"
          ? "border-red-400/40 bg-red-400/5"
          : "hairline bg-pitch-900"
      }`}
    >
      <span className="text-[10px] uppercase text-line/40">
        {isHome ? "vs" : "@"} {rivalCode ?? "Por definir"}
      </span>
      <span className="font-display font-bold tabular-nums">
        {finished ? `${m.score_home} : ${m.score_away}` : "—"}
      </span>
      {result && (
        <span
          className={`text-[10px] font-bold ${
            result === "G" ? "text-grass" : result === "P" ? "text-red-400" : "text-line/50"
          }`}
        >
          {result === "G" ? "Victoria" : result === "P" ? "Derrota" : "Empate"}
        </span>
      )}
    </div>
  );
}
