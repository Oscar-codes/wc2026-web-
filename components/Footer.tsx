// Footer editorial (patrón creative-footer Agntix): CTA + columnas con
// datos vivos del álbum + marquee + texto gigante recortado + bottom bar.
// Server Component — el progreso se lee con el mismo ISR que la portada.
import Link from "next/link";
import Pill from "@/components/Pill";
import { getAlbum } from "@/lib/api";

const NAV = [
  { href: "/", label: "Álbum" },
  { href: "/cards", label: "Vitrina" },
  { href: "/bracket", label: "Bracket" },
  { href: "/estadisticas", label: "Stats" },
] as const;

const TORNEO = [
  { href: "/grupos/A", label: "Fase de grupos" },
  { href: "/bracket", label: "Eliminatorias" },
  { href: "/cards?tier=holo", label: "Cards holo" },
  { href: "/estadisticas", label: "Goleadores" },
] as const;

export default async function Footer() {
  // Degradación elegante: si la API no responde, el footer vive sin números
  let pct: number | null = null;
  let filled = 0;
  let total = 104;
  try {
    const album = await getAlbum();
    pct = Math.round(album.completion.completion_ratio * 100);
    filled = album.completion.filled;
    total = album.completion.total;
  } catch {
    /* footer sin progreso */
  }

  const marqueeItems = [
    "La rareza se gana en cancha",
    "El álbum se completa solo",
    "Mundial 2026",
    "La final: 19 de julio",
  ];

  return (
    <footer className="p-3 sm:p-5">
      <div className="hairline relative overflow-hidden rounded-[20px] border bg-pitch-900">
        {/* ---------- CTA ---------- */}
        <div className="flex flex-col items-start justify-between gap-6 px-6 pb-10 pt-12 sm:flex-row sm:items-end sm:px-10">
          <div>
            <p className="section-subtitle">¿Hasta dónde llega tu selección?</p>
            <p className="section-title mt-3 text-3xl sm:text-5xl">
              El torneo se juega —<br />
              <span className="text-grass">el álbum se llena solo.</span>
            </p>
          </div>
          <Pill href="/cards" solid className="shrink-0">
            Abrir la vitrina
          </Pill>
        </div>

        {/* ---------- Marquee ---------- */}
        <div className="hairline marquee border-y py-3" aria-hidden>
          {[0, 1].map((track) => (
            <div key={track} className="marquee-track">
              {marqueeItems.map((item, i) => (
                <span
                  key={i}
                  className="mx-5 font-display text-xs font-semibold uppercase tracking-[0.18em] text-line/40"
                >
                  {item} <span className="ml-8 text-grass">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>

        {/* ---------- Columnas ---------- */}
        <div className="grid gap-10 px-6 py-10 sm:grid-cols-2 sm:px-10 lg:grid-cols-4">
          <div>
            <p className="font-display text-lg font-bold uppercase">
              El Álbum<span className="text-grass">*</span>
            </p>
            <p className="mt-2 max-w-[240px] text-xs leading-relaxed text-line/50">
              Estadísticas del Mundial 2026 con lógica de álbum de cromos: las
              cards ganan rareza con rendimiento real.
            </p>
            {pct !== null && (
              <div className="mt-4 max-w-[240px]">
                <div className="flex items-baseline justify-between text-[10px] uppercase tracking-wider text-line/40">
                  <span>Progreso del álbum</span>
                  <span className="font-display text-sm font-bold text-grass">{pct}%</span>
                </div>
                <div className="mt-1.5 h-1 overflow-hidden rounded bg-line/10">
                  <div className="h-full bg-grass" style={{ width: `${pct}%` }} />
                </div>
                <p className="mt-1 text-[10px] text-line/30">
                  {filled} de {total} partidos pegados
                </p>
              </div>
            )}
          </div>

          <FooterColumn title="Explorar" links={NAV} />
          <FooterColumn title="El torneo" links={TORNEO} />

          <div>
            <p className="section-subtitle mb-3 !text-[10px]">Detrás del álbum</p>
            <ul className="space-y-2 text-xs text-line/50">
              <li>Datos: football-data.org</li>
              <li>Fotos: Wikipedia</li>
              <li>Crónicas generadas con IA</li>
              <li>Diseño y código: Oscar Lemus</li>
            </ul>
          </div>
        </div>

        {/* ---------- Texto gigante recortado ---------- */}
        <p
          aria-hidden
          className="pointer-events-none -mb-[0.42em] select-none whitespace-nowrap text-center font-display text-[clamp(2.8rem,11vw,8.5rem)] font-bold uppercase leading-none tracking-[-0.03em] text-line/[0.06]"
        >
          WC2026 ✦ EL ÁLBUM
        </p>

        {/* ---------- Bottom bar ---------- */}
        <div className="hairline relative z-10 flex items-center justify-between gap-3 border-t px-6 py-3 sm:px-10">
          <span className="text-[10px] uppercase tracking-wider text-line/30">
            Diseño original · Sin afiliación con FIFA ni Panini
          </span>
          <a
            href="#top"
            aria-label="Volver arriba"
            className="hairline grid h-8 w-8 shrink-0 place-items-center rounded-full border text-sm text-line/50 transition-all hover:-translate-y-0.5 hover:border-grass hover:text-grass"
          >
            ↑
          </a>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: readonly { href: string; label: string }[];
}) {
  return (
    <div>
      <p className="section-subtitle mb-3 !text-[10px]">{title}</p>
      <ul className="space-y-2">
        {links.map((l) => (
          <li key={l.label}>
            <Link href={l.href} className="btn-ghost !text-[11px]">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
