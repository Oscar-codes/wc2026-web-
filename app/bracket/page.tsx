// Bracket de eliminatorias (UC-05) — los cruces son slots del álbum:
// los no definidos se muestran como silueta punteada "Por definir".
import type { Metadata } from "next";
import Link from "next/link";
import AutoRefresh from "@/components/AutoRefresh";
import { getMatches } from "@/lib/api";
import type { Match, Stage } from "@/lib/types";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Bracket",
  description: "El camino a la final del Mundial 2026 — cruces, resultados y slots por definir.",
};

const KNOCKOUT_COLUMNS: { stage: Stage; label: string }[] = [
  { stage: "LAST_32", label: "Dieciseisavos" },
  { stage: "LAST_16", label: "Octavos" },
  { stage: "QUARTER_FINALS", label: "Cuartos" },
  { stage: "SEMI_FINALS", label: "Semifinales" },
  { stage: "FINAL", label: "Final" },
];

export default async function BracketPage() {
  const { matches } = await getMatches();
  const byStage = (stage: Stage) =>
    matches
      .filter((m) => m.stage === stage)
      .sort((a, b) => a.kickoff_utc.localeCompare(b.kickoff_utc));
  const thirdPlace = byStage("THIRD_PLACE");

  const hasLive = matches.some(
    (m) => m.status === "IN_PLAY" || m.status === "PAUSED",
  );

  return (
    <div className="space-y-8">
      <AutoRefresh active={hasLive} />
      <div>
        <p className="section-subtitle">Eliminatorias</p>
        <h1 className="section-title mt-2 text-5xl sm:text-7xl">Bracket</h1>
        <p className="mt-4 max-w-md text-line/60">
          El camino a la final. Los slots vacíos se llenan solos conforme avanza el torneo.
        </p>
      </div>

      {/* Columnas con scroll horizontal — cada etapa centra sus cruces */}
      <div className="overflow-x-auto pb-4">
        <div className="flex min-w-max gap-6">
          {KNOCKOUT_COLUMNS.map(({ stage, label }) => {
            const stageMatches = byStage(stage);
            return (
              <div key={stage} className="flex w-52 flex-col">
                <h2 className="mb-3 text-center font-display text-sm font-bold uppercase tracking-wider text-line/60">
                  {label}
                </h2>
                <div className="flex flex-1 flex-col justify-around gap-3">
                  {stageMatches.map((m) => (
                    <BracketSlot key={m.match_id} match={m} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {thirdPlace.length > 0 && (
        <section className="max-w-xs">
          <h2 className="mb-3 font-display text-sm font-bold uppercase tracking-wider text-line/60">
            Tercer lugar
          </h2>
          {thirdPlace.map((m) => (
            <BracketSlot key={m.match_id} match={m} />
          ))}
        </section>
      )}
    </div>
  );
}

function BracketSlot({ match: m }: { match: Match }) {
  const defined = m.home_team_id !== null || m.away_team_id !== null;
  const finished = m.status === "FINISHED";
  const live = m.status === "IN_PLAY" || m.status === "PAUSED";

  if (!defined) {
    // Slot vacío del álbum: silueta punteada
    return (
      <div className="rounded-lg border border-dashed border-tier-base/40 px-3 py-2.5 text-center">
        <p className="text-xs text-line/30">Por definir</p>
        <p className="mt-0.5 text-[10px] text-line/20">
          {new Intl.DateTimeFormat("es", { day: "numeric", month: "short" }).format(
            new Date(m.kickoff_utc),
          )}
        </p>
      </div>
    );
  }

  const winnerHome =
    finished &&
    m.score_home !== null &&
    m.score_away !== null &&
    (m.score_home > m.score_away ||
      (m.score_home === m.score_away &&
        (m.penalties_home ?? 0) > (m.penalties_away ?? 0)));
  const winnerAway =
    finished &&
    m.score_home !== null &&
    m.score_away !== null &&
    (m.score_away > m.score_home ||
      (m.score_home === m.score_away &&
        (m.penalties_away ?? 0) > (m.penalties_home ?? 0)));

  return (
    <Link
      href={`/partidos/${m.match_id}`}
      className={`block rounded-lg border bg-pitch-900 px-3 py-2 transition-colors hover:border-grass/50 ${
        live ? "border-grass/60" : "hairline"
      }`}
    >
      <SlotRow
        code={m.home_code}
        name={m.home_name}
        score={m.score_home}
        pens={m.penalties_home}
        winner={winnerHome}
      />
      <SlotRow
        code={m.away_code}
        name={m.away_name}
        score={m.score_away}
        pens={m.penalties_away}
        winner={winnerAway}
      />
      {live && <p className="mt-1 text-center text-[10px] uppercase text-grass">En vivo</p>}
      {!finished && !live && (
        <p className="mt-1 text-center text-[10px] text-line/30">
          {new Intl.DateTimeFormat("es", {
            day: "numeric",
            month: "short",
            hour: "2-digit",
            minute: "2-digit",
          }).format(new Date(m.kickoff_utc))}
        </p>
      )}
    </Link>
  );
}

function SlotRow({
  code,
  name,
  score,
  pens,
  winner,
}: {
  code: string | null | undefined;
  name: string | null | undefined;
  score: number | null;
  pens: number | null;
  winner: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between gap-2 py-0.5 text-sm ${
        winner ? "font-bold text-line" : "text-line/60"
      }`}
    >
      <span className="truncate">
        <span className="font-display text-xs">{code ?? "—"}</span>{" "}
        <span className="text-xs">{name ?? "Por definir"}</span>
      </span>
      <span className="font-display tabular-nums">
        {score ?? ""}
        {pens !== null && <span className="text-[10px] text-line/40"> ({pens})</span>}
      </span>
    </div>
  );
}
