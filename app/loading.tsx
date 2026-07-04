// Skeleton global — se muestra mientras un Server Component espera datos.
export default function Loading() {
  return (
    <div className="animate-pulse space-y-10 py-8" aria-label="Cargando…" role="status">
      <div className="space-y-4">
        <div className="h-3 w-40 rounded bg-line/10" />
        <div className="h-14 w-2/3 max-w-xl rounded-lg bg-line/10" />
        <div className="h-4 w-80 max-w-full rounded bg-line/5" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="hairline h-28 rounded-2xl border bg-pitch-900" />
        ))}
      </div>
      <div className="flex flex-wrap gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="hairline h-[224px] w-[160px] rounded-[14px] border bg-pitch-900" />
        ))}
      </div>
    </div>
  );
}
