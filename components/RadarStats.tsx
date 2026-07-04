"use client";

// Radar de 5 ejes del reverso de la card (radar_stats precalculado por la API).
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from "recharts";

const AXIS_LABEL: Record<string, string> = {
  ataque: "Ataque",
  creacion: "Creación",
  presencia: "Presencia",
  disciplina: "Disciplina",
  porteria: "Portería",
};

export default function RadarStats({ stats }: { stats: Record<string, number> }) {
  const data = Object.entries(AXIS_LABEL).map(([key, label]) => ({
    axis: label,
    value: stats[key] ?? 0,
  }));

  return (
    <div className="h-64 w-full" role="img" aria-label="Radar de atributos del jugador">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data} outerRadius="75%">
          <PolarGrid stroke="rgba(255,255,255,0.12)" />
          <PolarAngleAxis
            dataKey="axis"
            tick={{ fill: "#f9f4e8", fontSize: 12, opacity: 0.7 }}
          />
          <Radar
            dataKey="value"
            stroke="#a0ff27"
            fill="#a0ff27"
            fillOpacity={0.35}
            isAnimationActive={false}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
