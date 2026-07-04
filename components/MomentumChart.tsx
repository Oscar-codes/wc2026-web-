"use client";

// Curva de momentum por ventanas de 5 min (grass=local, signal=visitante).
// Hoy el free tier no da eventos → la API devuelve momentum vacío y este
// componente no se monta. Queda listo para cuando haya fuente de eventos.
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { MomentumPoint } from "@/lib/types";

interface MomentumChartProps {
  momentum: MomentumPoint[];
  homeCode: string;
  awayCode: string;
}

export default function MomentumChart({ momentum, homeCode, awayCode }: MomentumChartProps) {
  const data = momentum.map((p) => ({
    minuto: `${p.minute_bucket}'`,
    [homeCode]: p.home_score,
    [awayCode]: -p.away_score, // espejo: visitante hacia abajo
  }));

  return (
    <div className="h-56 w-full" role="img" aria-label="Curva de momentum del partido">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <XAxis dataKey="minuto" tick={{ fill: "#e8e4d8", fontSize: 11, opacity: 0.5 }} />
          <YAxis hide />
          <Tooltip
            contentStyle={{
              background: "#141414",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: 8,
              color: "#f9f4e8",
            }}
            formatter={(value, name) => [
              Math.abs(Number(value ?? 0)).toFixed(1),
              String(name),
            ]}
          />
          <Area dataKey={homeCode} stroke="#a0ff27" fill="#a0ff27" fillOpacity={0.3} isAnimationActive={false} />
          <Area dataKey={awayCode} stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.3} isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
