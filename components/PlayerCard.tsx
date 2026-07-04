"use client";

// PlayerCard — el componente insignia del álbum.
// Frente: identidad del jugador con marco según tier.
// Reverso (flip 3D): stats del torneo. Holo: capa conic-gradient
// guiada por pointermove. Sin fotos en free tier → dorsal + crest.
import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { SpecialCard, Tier } from "@/lib/types";

const TIER_LABEL: Record<Tier, string> = {
  base: "Base",
  silver: "Plata",
  gold: "Oro",
  holo: "Holo",
};

const POSITION_LABEL: Record<string, string> = {
  Goalkeeper: "Portero",
  Defence: "Defensa",
  Midfield: "Mediocampo",
  Offence: "Delantero",
  Unknown: "—",
};

const FRAME_CLASS: Record<Tier, string> = {
  base: "card-frame-base",
  silver: "card-frame-silver card-shine card-shine-hover",
  gold: "card-frame-gold card-shine card-shine-auto",
  holo: "card-frame-holo card-holo card-shine card-shine-auto",
};

interface PlayerCardProps {
  card: SpecialCard;
  size?: "grid" | "detail";
}

export default function PlayerCard({ card, size = "grid" }: PlayerCardProps) {
  const [flipped, setFlipped] = useState(false);
  // Wikimedia puede devolver 429 en ráfagas → caer al diseño dorsal+crest
  const [photoFailed, setPhotoFailed] = useState(false);
  const reducedMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  // Holo: el ángulo del conic-gradient sigue al cursor
  const onPointerMove = useCallback((e: React.PointerEvent) => {
    if (card.tier !== "holo" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    const angle = Math.atan2(y, x) * (180 / Math.PI) + 90;
    ref.current.style.setProperty("--holo-angle", `${angle}deg`);
  }, [card.tier]);

  const dims =
    size === "detail"
      ? "w-[300px] h-[420px]"
      : "w-[160px] h-[224px]";

  const s = card.stats;
  const lastUpgradeLabel =
    card.tier === "base" ? null : `Card ${TIER_LABEL[card.tier]}`;

  return (
    <div
      className={`${dims} card-lift [perspective:1000px] cursor-pointer select-none`}
      onClick={() => setFlipped((f) => !f)}
      onKeyDown={(e) => e.key === "Enter" && setFlipped((f) => !f)}
      role="button"
      tabIndex={0}
      aria-label={`Card de ${card.name}, tier ${TIER_LABEL[card.tier]}. Enter para voltear.`}
    >
      <motion.div
        className="relative h-full w-full [transform-style:preserve-3d]"
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={
          reducedMotion
            ? { duration: 0 }
            : { duration: 0.6, ease: [0.4, 0, 0.2, 1] }
        }
      >
        {/* ---------- FRENTE ---------- */}
        <div
          ref={ref}
          onPointerMove={onPointerMove}
          className={`absolute inset-0 flex flex-col overflow-hidden rounded-[14px] bg-pitch-900 shadow-card [backface-visibility:hidden] ${FRAME_CLASS[card.tier]}`}
        >
          <div className="flex items-start justify-between p-2">
            <span className="font-display text-[10px] font-bold uppercase tracking-widest text-line/60">
              {card.fifa_code}
            </span>
            <span
              className={`rounded px-1.5 py-0.5 font-display text-[9px] font-bold uppercase tracking-wider ${
                card.tier === "holo"
                  ? "bg-gradient-to-r from-pink-500/30 via-amber-400/30 to-cyan-400/30 text-line"
                  : card.tier === "gold"
                  ? "bg-tier-gold/20 text-tier-gold"
                  : card.tier === "silver"
                  ? "bg-tier-silver/20 text-tier-silver"
                  : "bg-tier-base/20 text-tier-base"
              }`}
            >
              {TIER_LABEL[card.tier]}
            </span>
          </div>

          {/* Zona visual: foto (Wikipedia) o fallback dorsal + crest */}
          <div className="relative flex flex-1 items-center justify-center overflow-hidden">
            {card.photo_url && !photoFailed ? (
              <>
                <Image
                  src={card.photo_url}
                  alt=""
                  fill
                  className="object-cover object-top"
                  sizes={size === "detail" ? "300px" : "160px"}
                  // Directo del CDN de Wikimedia: el optimizador de Next recibe
                  // 429 al pedir 30 thumbs en ráfaga; ya guardamos 330px justos
                  unoptimized
                  onError={() => setPhotoFailed(true)}
                />
                {/* Degradado para que la franja del nombre respire */}
                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-pitch-950/90 to-transparent" />
                {card.crest_url && (
                  <Image
                    src={card.crest_url}
                    alt=""
                    width={size === "detail" ? 34 : 22}
                    height={size === "detail" ? 34 : 22}
                    className="absolute bottom-1.5 right-1.5 drop-shadow"
                    style={{ height: "auto" }}
                    sizes="34px"
                  />
                )}
              </>
            ) : (
              <>
                <span className="font-display text-6xl font-bold text-line/10 tabular-nums">
                  {card.shirt_number ?? "–"}
                </span>
                {card.crest_url && (
                  <Image
                    src={card.crest_url}
                    alt=""
                    width={size === "detail" ? 72 : 44}
                    height={size === "detail" ? 72 : 44}
                    className="absolute opacity-90"
                    style={{ height: "auto" }}
                    sizes="72px"
                  />
                )}
              </>
            )}
          </div>

          <div className="border-t hairline bg-pitch-950/60 p-2">
            <p className="truncate font-display text-sm font-bold leading-tight">
              {card.name}
            </p>
            <p className="text-[10px] text-line/50">
              {POSITION_LABEL[card.position] ?? card.position} · {card.team_name}
            </p>
          </div>
        </div>

        {/* ---------- REVERSO ---------- */}
        <div
          className={`absolute inset-0 flex flex-col overflow-hidden rounded-[14px] bg-pitch-900 p-3 shadow-card [backface-visibility:hidden] [transform:rotateY(180deg)] ${FRAME_CLASS[card.tier]}`}
        >
          <p className="truncate font-display text-xs font-bold">{card.name}</p>
          <p className="mb-2 text-[10px] text-line/50">{card.team_name}</p>

          <dl className="grid flex-1 grid-cols-2 content-start gap-x-2 gap-y-1.5 text-[11px]">
            <StatRow label="Goles" value={s.goals} accent />
            <StatRow label="Asistencias" value={s.assists} />
            <StatRow label="Penales" value={s.penalties} />
            <StatRow label="Partidos" value={s.played_matches} />
            {card.position === "Goalkeeper" && (
              <StatRow label="Vallas invictas" value={s.clean_sheets} accent />
            )}
          </dl>

          {lastUpgradeLabel && (
            <p className="hairline mt-auto border-t pt-1.5 text-[10px] text-gold-soft">
              ⬆ {lastUpgradeLabel} · ganada en cancha
            </p>
          )}
        </div>
      </motion.div>
    </div>
  );
}

function StatRow({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: number | undefined;
  accent?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-1 col-span-2">
      <dt className="text-line/50">{label}</dt>
      <dd
        className={`font-display font-bold tabular-nums ${
          accent ? "text-grass" : "text-line"
        }`}
      >
        {value ?? 0}
      </dd>
    </div>
  );
}
