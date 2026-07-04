// Estadísticas del torneo (líderes + mejores por posición).
// Server Component, ISR 600s. Nota de datos: el free tier no da atajadas —
// para porteros usamos vallas invictas (calculadas del marcador).
import Image from "next/image";
import Link from "next/link";
import PlayerCard from "@/components/PlayerCard";
import { getStatLeaders } from "@/lib/api";
import type { LeaderEntry, Position, PositionLeader } from "@/lib/types";

export const revalidate = 600;

export const metadata = {
  title: "Estadísticas",
  description: "Goleadores, asistidores, vallas invictas y los mejores por posición del Mundial 2026.",
};

const LEADER_BOARDS: { key: "goals" | "assists" | "clean_sheets"; title: string; unit: string }[] = [
  { key: "goals", title: "Goles", unit: "goles" },
  { key: "assists", title: "Asistencias", unit: "asist." },
  { key: "clean_sheets", title: "Vallas invictas", unit: "vallas" },
];

const POSITION_BLOCKS: { key: Position; title: string; formula: string }[] = [
  { key: "Offence", title: "El mejor delantero", formula: "goles ×3 + asistencias ×2" },
  { key: "Midfield", title: "El mejor mediocampista", formula: "asistencias ×3 + goles ×2" },
  { key: "Defence", title: "El mejor defensa", formula: "goles ×4 + asistencias ×3" },
  { key: "Goalkeeper", title: "El mejor portero", formula: "vallas invictas ×5" },
];

export default async function StatsPage() {
  const { leaders, by_position } = await getStatLeaders();

  return (
    <div className="space-y-16">
      <div>
        <p className="section-subtitle">Números del torneo</p>
        <h1 className="section-title mt-2 text-5xl sm:text-7xl">
          Estadísticas
        </h1>
        <p className="mt-4 max-w-lg text-line/60">
          Los que mandan en el Mundial, con datos reales acumulados partido a
          partido.
        </p>
      </div>

      {/* ---------- Leaderboards ---------- */}
      <section className="grid gap-4 lg:grid-cols-3">
        {LEADER_BOARDS.map(({ key, title, unit }) => (
          <div key={key} className="hairline rounded-2xl border bg-pitch-900 p-5">
            <h2 className="section-subtitle mb-4 !text-xs">{title}</h2>
            {leaders[key].length === 0 ? (
              <p className="py-6 text-center text-sm text-line/40">
                Aún sin datos — el torneo los irá revelando.
              </p>
            ) : (
              <ol className="space-y-1">
                {leaders[key].map((p, i) => (
                  <LeaderRow key={p.player_id} entry={p} rank={i + 1} unit={unit} />
                ))}
              </ol>
            )}
          </div>
        ))}
      </section>

      {/* ---------- Mejores por posición ---------- */}
      <section className="hairline border-t pt-16">
        <p className="section-subtitle">El once ideal empieza acá</p>
        <h2 className="section-title mb-10 mt-2 text-4xl sm:text-5xl">
          Los mejores por posición
        </h2>
        <div className="grid gap-8 sm:grid-cols-2 xl:grid-cols-4">
          {POSITION_BLOCKS.map(({ key, title, formula }) => {
            const podium = by_position[key] ?? [];
            const [winner, ...runners] = podium;
            return (
              <div key={key} className="flex flex-col items-center gap-4">
                <div className="text-center">
                  <h3 className="font-display text-lg font-bold uppercase">{title}</h3>
                  <p className="text-[10px] uppercase tracking-wider text-line/40">
                    {formula}
                  </p>
                </div>
                {winner ? (
                  <>
                    <PlayerCard card={winner} />
                    <Link href={`/cards/${winner.player_id}`} className="btn-ghost">
                      Ver card completa <span className="ghost-arrow">→</span>
                    </Link>
                    {runners.length > 0 && (
                      <ol className="w-full max-w-[220px] space-y-1" start={2}>
                        {runners.map((p, i) => (
                          <li
                            key={p.player_id}
                            className="flex items-center justify-between gap-2 text-xs text-line/60"
                          >
                            <span className="truncate">
                              <span className="font-display font-bold text-line/40">
                                {i + 2}.
                              </span>{" "}
                              {p.name}
                              <span className="ml-1 font-display text-[10px] text-line/40">
                                {p.fifa_code}
                              </span>
                            </span>
                            <span className="font-display font-bold tabular-nums text-grass">
                              {p.score}
                            </span>
                          </li>
                        ))}
                      </ol>
                    )}
                  </>
                ) : (
                  <p className="py-10 text-center text-sm text-line/40">Aún sin datos</p>
                )}
              </div>
            );
          })}
        </div>
        <p className="mt-12 text-center text-xs text-line/40">
          La fuente gratuita no publica atajadas ni alineaciones — para porteros
          usamos vallas invictas calculadas del marcador, un portero por selección.
        </p>
      </section>
    </div>
  );
}

function LeaderRow({ entry, rank, unit }: { entry: LeaderEntry | PositionLeader; rank: number; unit: string }) {
  const value = "value" in entry ? entry.value : 0;
  return (
    <li className="flex items-center gap-3 rounded-lg px-2 py-1.5 transition-colors hover:bg-line/5">
      <span
        className={`w-6 text-right font-display text-sm font-bold tabular-nums ${
          rank <= 3 ? "text-grass" : "text-line/30"
        }`}
      >
        {rank}
      </span>
      <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full bg-pitch-800">
        {entry.photo_url ? (
          <Image
            src={entry.photo_url}
            alt=""
            fill
            className="object-cover object-top"
            sizes="32px"
            unoptimized
          />
        ) : (
          <span className="grid h-full w-full place-items-center font-display text-[10px] font-bold text-line/40">
            {entry.fifa_code}
          </span>
        )}
      </span>
      <Link
        href={`/cards/${entry.player_id}`}
        className="min-w-0 flex-1 truncate text-sm hover:text-grass"
      >
        {entry.name}
        <span className="ml-1.5 font-display text-[10px] uppercase text-line/40">
          {entry.fifa_code}
        </span>
      </Link>
      <span className="font-display text-sm font-bold tabular-nums text-grass">
        {value}
        <span className="ml-1 text-[9px] font-normal uppercase text-line/40">{unit}</span>
      </span>
    </li>
  );
}
