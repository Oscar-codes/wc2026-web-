// Portada del álbum (UC-01) — rediseño editorial Agntix.
// Server Component, ISR 300s vía lib/api.
import Link from "next/link";
import Pill from "@/components/Pill";
import { getAlbum, getSpecialCards } from "@/lib/api";
import type { Stage } from "@/lib/types";

export const revalidate = 300;

const STAGE_LABEL: Record<Stage, string> = {
  GROUP_STAGE: "Fase de grupos",
  LAST_32: "Dieciseisavos",
  LAST_16: "Octavos",
  QUARTER_FINALS: "Cuartos",
  SEMI_FINALS: "Semifinales",
  THIRD_PLACE: "Tercer lugar",
  FINAL: "Final",
};

const STAGE_ORDER: Stage[] = [
  "GROUP_STAGE", "LAST_32", "LAST_16", "QUARTER_FINALS",
  "SEMI_FINALS", "THIRD_PLACE", "FINAL",
];

export default async function AlbumPage() {
  const [album, holos] = await Promise.all([
    getAlbum(),
    getSpecialCards("holo", 100),
  ]);
  const pct = Math.round(album.completion.completion_ratio * 100);
  const stages = [...album.stages].sort(
    (a, b) => STAGE_ORDER.indexOf(a.stage) - STAGE_ORDER.indexOf(b.stage),
  );

  const marqueeItems = [
    `${album.completion.filled}/${album.completion.total} partidos`,
    `Álbum al ${pct}%`,
    `${holos.cards.length} cards holo`,
    "12 grupos",
    "48 selecciones",
    "La final: 19 de julio",
    "La rareza se gana en cancha",
  ];

  return (
    <div>
      {/* ---------- HERO editorial ---------- */}
      <section className="py-14 sm:py-20">
        <p className="section-subtitle">Mundial 2026 · Álbum vivo</p>
        <h1 className="section-title mt-4 text-[clamp(3rem,11vw,9rem)]">
          El Álbum
          <br />
          <span className="text-grass">del Mundial</span>
        </h1>
        <div className="mt-10 flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <p className="max-w-md text-lg leading-relaxed text-line/60">
            Las cards ganan rareza con rendimiento real en cancha — el álbum se
            completa solo conforme avanza el torneo.
          </p>
          <div className="flex items-center gap-6">
            <ProgressRing pct={pct} />
            <Pill href="/cards" solid>
              Ver la vitrina
            </Pill>
          </div>
        </div>
      </section>

      {/* ---------- Marquee de stats ---------- */}
      <div className="hairline marquee border-y py-4" aria-hidden>
        {[0, 1].map((track) => (
          <div key={track} className="marquee-track">
            {marqueeItems.map((item, i) => (
              <span
                key={i}
                className="mx-6 font-display text-sm font-semibold uppercase tracking-[0.15em] text-line/50"
              >
                {item} <span className="ml-10 text-grass">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>

      {/* ---------- Etapas ---------- */}
      <section className="py-16 sm:py-24">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="section-subtitle">Progreso</p>
            <h2 className="section-title mt-2 text-4xl sm:text-5xl">
              Etapas del torneo
            </h2>
          </div>
          <Pill href="/bracket">Bracket</Pill>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {stages.map((st) => {
            const done = st.filled_slots === st.total_slots && st.total_slots > 0;
            return (
              <div
                key={st.stage}
                className={`hairline rounded-2xl border p-5 transition-colors ${
                  done ? "bg-grass/5" : "bg-pitch-900"
                }`}
              >
                <p className="section-subtitle !text-[10px]">{STAGE_LABEL[st.stage]}</p>
                <p className="mt-2 font-display text-3xl font-bold tabular-nums">
                  {st.filled_slots}
                  <span className="text-line/30">/{st.total_slots}</span>
                  {done && <span className="ml-2 text-xl text-grass">✓</span>}
                </p>
                <div className="mt-3 h-1 overflow-hidden rounded bg-line/10">
                  <div
                    className="h-full bg-grass"
                    style={{ width: `${(st.filled_slots / st.total_slots) * 100}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ---------- Grupos ---------- */}
      <section className="hairline border-t py-16 sm:py-24">
        <p className="section-subtitle">Páginas del álbum</p>
        <h2 className="section-title mb-10 mt-2 text-4xl sm:text-5xl">
          Los 12 grupos
        </h2>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {album.groups.map((g) => (
            <Link
              key={g.group_letter}
              href={`/grupos/${g.group_letter}`}
              className="hairline group rounded-2xl border bg-pitch-900 p-6 text-center transition-all hover:-translate-y-1 hover:border-grass/60"
            >
              <p className="font-display text-4xl font-bold transition-colors group-hover:text-grass">
                {g.group_letter}
              </p>
              <p className="section-subtitle mt-1 !text-[9px]">Grupo</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function ProgressRing({ pct }: { pct: number }) {
  const r = 42;
  const c = 2 * Math.PI * r;
  return (
    <svg width="110" height="110" viewBox="0 0 110 110" role="img" aria-label={`Álbum al ${pct}%`}>
      <circle cx="55" cy="55" r={r} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8" />
      <circle
        cx="55" cy="55" r={r} fill="none"
        stroke="var(--color-grass)" strokeWidth="8" strokeLinecap="round"
        strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)}
        transform="rotate(-90 55 55)"
      />
      <text
        x="55" y="61" textAnchor="middle"
        className="fill-line font-display"
        fontSize="22" fontWeight="bold"
      >
        {pct}%
      </text>
    </svg>
  );
}
