// Página de grupo (UC-02) — standings + partidos. Server Component.
// ISR 60s + AutoRefresh: durante un partido en vivo la página se refresca sola.
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import AutoRefresh from "@/components/AutoRefresh";
import { getGroup } from "@/lib/api";
import type { Match } from "@/lib/types";

export const revalidate = 60;

export function generateStaticParams() {
  return "ABCDEFGHIJKL".split("").map((letra) => ({ letra }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ letra: string }>;
}): Promise<Metadata> {
  const { letra } = await params;
  return { title: `Grupo ${letra.toUpperCase()}` };
}

export default async function GroupPage({
  params,
}: {
  params: Promise<{ letra: string }>;
}) {
  const { letra } = await params;
  const letter = letra.toUpperCase();
  if (!/^[A-L]$/.test(letter)) notFound();

  let group;
  try {
    group = await getGroup(letter);
  } catch {
    notFound();
  }

  const hasLive = group.matches.some(
    (m) => m.status === "IN_PLAY" || m.status === "PAUSED",
  );

  // Hojear el álbum: navegación entre los 12 grupos con wrap-around
  const LETTERS = "ABCDEFGHIJKL".split("");
  const idx = LETTERS.indexOf(letter);
  const prev = LETTERS[(idx + LETTERS.length - 1) % LETTERS.length];
  const next = LETTERS[(idx + 1) % LETTERS.length];

  return (
    <div className="space-y-10">
      <AutoRefresh active={hasLive} />
      <div>
        <Link href="/" className="btn-ghost btn-ghost-back">
          <span className="ghost-arrow">←</span> El Álbum
        </Link>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <h1 className="section-title text-5xl sm:text-7xl">
            Grupo <span className="text-grass">{group.group}</span>
          </h1>
          <div className="flex gap-2">
            <Link
              href={`/grupos/${prev}`}
              aria-label={`Grupo anterior (${prev})`}
              className="hairline grid h-10 w-10 place-items-center rounded-full border font-display text-sm transition-all hover:border-grass hover:text-grass"
            >
              ←
            </Link>
            <Link
              href={`/grupos/${next}`}
              aria-label={`Grupo siguiente (${next})`}
              className="hairline grid h-10 w-10 place-items-center rounded-full border font-display text-sm transition-all hover:border-grass hover:text-grass"
            >
              →
            </Link>
          </div>
        </div>

        {/* Pager de grupos: hojear el álbum A–L */}
        <nav
          aria-label="Todos los grupos"
          className="mt-6 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]"
        >
          {LETTERS.map((l) => (
            <Link
              key={l}
              href={`/grupos/${l}`}
              aria-current={l === letter ? "page" : undefined}
              className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg font-display text-sm font-bold transition-all ${
                l === letter
                  ? "bg-grass text-pitch-950 shadow-[0_0_14px_rgba(160,255,39,0.3)]"
                  : "hairline border bg-pitch-900 text-line/60 hover:border-grass/60 hover:text-line"
              }`}
            >
              {l}
            </Link>
          ))}
        </nav>
      </div>

      {/* Standings */}
      <section>
        <h2 className="mb-3 font-display text-xl font-bold">Posiciones</h2>
        <div className="overflow-x-auto rounded-lg border hairline">
          <table className="w-full min-w-[480px] text-sm">
            <thead className="bg-pitch-900 text-left text-xs uppercase tracking-wider text-line/50">
              <tr>
                <th className="p-3">#</th>
                <th className="p-3">Selección</th>
                <th className="p-3 text-center">PJ</th>
                <th className="p-3 text-center">G</th>
                <th className="p-3 text-center">E</th>
                <th className="p-3 text-center">P</th>
                <th className="p-3 text-center">GF</th>
                <th className="p-3 text-center">GC</th>
                <th className="p-3 text-center">Pts</th>
              </tr>
            </thead>
            <tbody>
              {group.teams.map((t, i) => (
                <tr
                  key={t.team_id}
                  className={`border-t hairline ${i < 2 ? "bg-grass/5" : ""}`}
                >
                  <td className="p-3 font-display font-bold tabular-nums">
                    {t.position ?? i + 1}
                  </td>
                  <td className="p-3">
                    <Link
                      href={`/selecciones/${t.team_id}`}
                      className="flex items-center gap-2 hover:text-grass"
                    >
                      {t.crest_url && (
                        <Image
                          src={t.crest_url}
                          alt=""
                          width={20}
                          height={20}
                          style={{ height: "auto" }}
                          sizes="20px"
                        />
                      )}
                      <span className="font-medium">{t.name}</span>
                      <span className="font-display text-xs text-line/40">{t.fifa_code}</span>
                    </Link>
                  </td>
                  <td className="p-3 text-center tabular-nums">{t.played}</td>
                  <td className="p-3 text-center tabular-nums">{t.won}</td>
                  <td className="p-3 text-center tabular-nums">{t.drawn}</td>
                  <td className="p-3 text-center tabular-nums">{t.lost}</td>
                  <td className="p-3 text-center tabular-nums">{t.goals_for}</td>
                  <td className="p-3 text-center tabular-nums">{t.goals_against}</td>
                  <td className="p-3 text-center font-display font-bold tabular-nums text-grass">
                    {t.points}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-line/40">
          Los dos primeros avanzan directo; el resaltado es indicativo.
        </p>
      </section>

      {/* Partidos */}
      <section>
        <h2 className="mb-3 font-display text-xl font-bold">Partidos</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          {group.matches.map((m) => (
            <MatchRow key={m.match_id} match={m} />
          ))}
        </div>
      </section>
    </div>
  );
}

function MatchRow({ match: m }: { match: Match }) {
  const finished = m.status === "FINISHED";
  const live = m.status === "IN_PLAY" || m.status === "PAUSED";
  const kickoff = new Date(m.kickoff_utc);

  return (
    <Link
      href={`/partidos/${m.match_id}`}
      className="flex items-center justify-between rounded-lg border hairline bg-pitch-900 px-4 py-3 transition-colors hover:border-grass/50">
      <div className="flex flex-1 items-center justify-end gap-2 text-right">
        <span className="text-sm font-medium">{m.home_name ?? "Por definir"}</span>
        <span className="font-display text-xs text-line/40">{m.home_code ?? ""}</span>
      </div>
      <div className="mx-3 min-w-[72px] text-center">
        {finished || live ? (
          <span className={`font-display text-lg font-bold tabular-nums ${live ? "text-grass" : ""}`}>
            {m.score_home ?? "–"} : {m.score_away ?? "–"}
          </span>
        ) : (
          <span className="text-xs text-line/50">
            {new Intl.DateTimeFormat("es", {
              day: "numeric",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
            }).format(kickoff)}
          </span>
        )}
        {live && <p className="text-[10px] uppercase text-grass">En vivo</p>}
      </div>
      <div className="flex flex-1 items-center gap-2">
        <span className="font-display text-xs text-line/40">{m.away_code ?? ""}</span>
        <span className="text-sm font-medium">{m.away_name ?? "Por definir"}</span>
      </div>
    </Link>
  );
}
