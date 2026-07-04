"use client";

// Error boundary global — la API puede estar fría o caída; ofrecer retry
// en vez de la pantalla técnica de Next.
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[50dvh] flex-col items-center justify-center gap-6 text-center">
      <p className="section-subtitle">Se nos escapó el balón</p>
      <h1 className="section-title text-4xl sm:text-6xl">
        Algo salió <span className="text-signal">mal</span>
      </h1>
      <p className="max-w-sm text-sm text-line/60">
        No pudimos traer los datos del torneo. Suele ser pasajero — probá de
        nuevo en unos segundos.
      </p>
      <button onClick={reset} className="btn-pill">
        <span className="pill-label" data-text="Reintentar">
          <span>Reintentar</span>
        </span>
        <span className="pill-icon" aria-hidden>
          ↻
        </span>
      </button>
      {error.digest && (
        <p className="text-[10px] text-line/30">ref: {error.digest}</p>
      )}
    </div>
  );
}
