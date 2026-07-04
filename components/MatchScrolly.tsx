"use client";

// MatchScrolly — el scrollytelling del match center (feature insignia).
// GSAP + ScrollTrigger SOLO aquí, vía dynamic import (no entra al bundle
// global). Beats degradados sin eventos (marcador + contexto); si el payload
// trae events/momentum (fuente futura), se insertan como beats automáticamente.
import { useEffect, useRef } from "react";
import MomentumChart from "@/components/MomentumChart";
import type { EventType, MatchCenter, Stage } from "@/lib/types";

const STAGE_LABEL: Record<Stage, string> = {
  GROUP_STAGE: "Fase de grupos",
  LAST_32: "Dieciseisavos de final",
  LAST_16: "Octavos de final",
  QUARTER_FINALS: "Cuartos de final",
  SEMI_FINALS: "Semifinal",
  THIRD_PLACE: "Tercer lugar",
  FINAL: "La Final",
};

const EVENT_ICON: Record<EventType, string> = {
  GOAL: "⚽",
  PENALTY_GOAL: "⚽ (pen)",
  OWN_GOAL: "⚽ (og)",
  YELLOW: "🟨",
  RED: "🟥",
  SUBSTITUTION: "🔁",
  VAR: "📺",
  PENALTY_MISSED: "❌",
};

export default function MatchScrolly({ match }: { match: MatchCenter }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let ctx: { revert: () => void } | undefined;
    let cancelled = false;

    (async () => {
      const gsap = (await import("gsap")).default;
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (cancelled || !rootRef.current) return;

      gsap.registerPlugin(ScrollTrigger);
      // Patrón oficial Lenis + ScrollTrigger
      window.__lenis?.on("scroll", ScrollTrigger.update);

      ctx = gsap.context(() => {
        // Hero pineado con fade del marcador
        gsap.fromTo(
          "[data-scrolly='score']",
          { scale: 0.6, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: "[data-scrolly='hero']",
              start: "top top",
              end: "+=40%",
              scrub: 1,
              pin: true,
            },
          },
        );
        // Beats: cada uno con su propio trigger. fromTo + toggleActions
        // reproduce de inmediato si el punto de disparo ya pasó (p. ej.
        // llegada por ancla) — un beat jamás queda invisible.
        gsap.utils.toArray<HTMLElement>("[data-scrolly='beat']").forEach((el) => {
          gsap.fromTo(
            el,
            { y: 40, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.6,
              ease: "power2.out",
              scrollTrigger: { trigger: el, start: "top 85%", toggleActions: "play none none none" },
            },
          );
        });
      }, rootRef);
    })();

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  const finished = match.status === "FINISHED";
  const hadPens = match.penalties_home !== null || match.penalties_away !== null;
  const kickoff = new Date(match.kickoff_utc);

  return (
    <div ref={rootRef}>
      {/* ---------- HERO pineado ---------- */}
      <section
        data-scrolly="hero"
        className="flex min-h-[85dvh] flex-col items-center justify-center text-center"
      >
        <p className="font-display text-sm uppercase tracking-[0.3em] text-signal">
          {STAGE_LABEL[match.stage]}
        </p>
        <div className="mt-6 flex items-center gap-6 sm:gap-10">
          <TeamSide code={match.home_code} name={match.home_name} />
          <div data-scrolly="score" className="min-w-[120px]">
            {finished ? (
              <p className="font-display text-6xl font-bold tabular-nums sm:text-7xl">
                {match.score_home}
                <span className="text-line/30"> : </span>
                {match.score_away}
              </p>
            ) : (
              <p className="font-display text-2xl text-line/50">vs</p>
            )}
            {hadPens && (
              <p className="mt-1 text-sm text-signal">
                ({match.penalties_home} : {match.penalties_away}) pen
              </p>
            )}
          </div>
          <TeamSide code={match.away_code} name={match.away_name} />
        </div>
        <p className="mt-8 text-sm text-line/40">
          {new Intl.DateTimeFormat("es", { dateStyle: "full", timeStyle: "short" }).format(kickoff)}
          {match.venue && <> · {match.venue}</>}
        </p>
        {finished && (
          <p className="mt-16 animate-bounce text-line/30" aria-hidden>
            ↓ deslizá para revivirlo
          </p>
        )}
      </section>

      {/* ---------- BEATS ---------- */}
      <div className="mx-auto max-w-2xl space-y-24 py-24">
        {/* Timeline de eventos reales (cuando exista fuente de eventos) */}
        {match.events.length > 0 ? (
          match.events.map((e) => (
            <section key={e.event_id} data-scrolly="beat" className="flex items-start gap-4">
              <span className="font-display text-2xl font-bold tabular-nums text-signal">
                {e.minute}&apos;
              </span>
              <div>
                <p className="text-lg">
                  {EVENT_ICON[e.event_type]}{" "}
                  <span className="font-bold">{e.player_name ?? "—"}</span>
                  <span className="ml-2 font-display text-xs text-line/40">{e.team_code}</span>
                </p>
              </div>
            </section>
          ))
        ) : (
          /* Beats degradados: sin eventos minuto a minuto en free tier */
          <>
            <section data-scrolly="beat" className="text-center">
              <p className="text-2xl leading-relaxed text-line/80">
                {beatIntro(match)}
              </p>
            </section>
            {finished && !hadPens && (
              <section data-scrolly="beat" className="text-center">
                <p className="text-2xl leading-relaxed text-line/80">{beatResult(match)}</p>
              </section>
            )}
            {hadPens && (
              <section data-scrolly="beat" className="text-center">
                <p className="text-2xl leading-relaxed text-line/80">
                  Los 90 minutos no alcanzaron. Desde los once pasos:{" "}
                  <span className="font-display font-bold text-signal">
                    {match.penalties_home} : {match.penalties_away}
                  </span>
                  . {penWinner(match)} sigue con vida.
                </p>
              </section>
            )}
          </>
        )}

        {/* Momentum (se monta solo si hay curva) */}
        {match.momentum.length > 0 && (
          <section data-scrolly="beat">
            <h2 className="mb-4 text-center font-display text-lg font-bold">
              La marea del partido
            </h2>
            <MomentumChart
              momentum={match.momentum}
              homeCode={match.home_code ?? "LOC"}
              awayCode={match.away_code ?? "VIS"}
            />
          </section>
        )}

        {/* La crónica (generada por IA con datos verificados de la DB) */}
        {match.narrative && (
          <section data-scrolly="beat" className="mx-auto max-w-prose">
            <h2 className="mb-6 text-center font-display text-lg font-bold uppercase tracking-[0.25em] text-signal">
              La crónica
            </h2>
            <div className="border-l-2 border-signal/40 pl-6">
              <p className="whitespace-pre-line text-lg leading-relaxed text-line/80">
                {match.narrative.story_md}
              </p>
            </div>
            <p className="mt-4 text-right text-[10px] uppercase tracking-wider text-line/30">
              Crónica generada con IA a partir de datos del partido
            </p>
          </section>
        )}
      </div>
    </div>
  );
}

function TeamSide({ code, name }: { code: string | null | undefined; name: string | null | undefined }) {
  return (
    <div className="w-28 sm:w-36">
      <p className="font-display text-3xl font-bold sm:text-4xl">{code ?? "?"}</p>
      <p className="mt-1 text-sm text-line/60">{name ?? "Por definir"}</p>
    </div>
  );
}

function beatIntro(m: MatchCenter): string {
  const stage = STAGE_LABEL[m.stage].toLowerCase();
  if (m.stage === "GROUP_STAGE")
    return `${m.home_name} y ${m.away_name} se cruzaron en la ${stage}, grupo ${m.group_letter}.`;
  return `${m.home_name ?? "?"} contra ${m.away_name ?? "?"} — ${stage}: ganar o volver a casa.`;
}

function beatResult(m: MatchCenter): string {
  const sh = m.score_home ?? 0;
  const sa = m.score_away ?? 0;
  if (sh === sa && m.penalties_home === null)
    return `Reparto de puntos: ${sh}–${sa}. Nadie cedió.`;
  if (sh === sa) return `${sh}–${sa} en los 90. La historia se decidió desde el punto penal.`;
  const winner = sh > sa ? m.home_name : m.away_name;
  const diff = Math.abs(sh - sa);
  return diff >= 3
    ? `Goleada: ${winner} lo aplastó ${Math.max(sh, sa)}–${Math.min(sh, sa)}.`
    : `${winner} se lo llevó ${Math.max(sh, sa)}–${Math.min(sh, sa)}.`;
}

function penWinner(m: MatchCenter): string {
  return (m.penalties_home ?? 0) > (m.penalties_away ?? 0)
    ? m.home_name ?? "El local"
    : m.away_name ?? "El visitante";
}
