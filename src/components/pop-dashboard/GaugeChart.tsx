"use client";

interface GaugeChartProps {
  value: number;
  max?: number;
}

export default function GaugeChart({ value, max = 7 }: GaugeChartProps) {
  const clamped = Math.min(value, max);
  const angle = (clamped / max) * 180;

  let color: string;
  let label: string;
  if (value > 5) {
    color = "#ef4444";
    label = "過負荷";
  } else if (value > 3) {
    color = "#f97316";
    label = "やや高負荷";
  } else {
    color = "#22c55e";
    label = "適正";
  }

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 200 120" className="w-full max-w-[280px]">
        {/* Background arcs */}
        <path
          d="M 20 100 A 80 80 0 0 1 97.14 20.06"
          fill="none"
          stroke="#16532d"
          strokeWidth="16"
          strokeLinecap="round"
        />
        <path
          d="M 97.14 20.06 A 80 80 0 0 1 148.28 28.94"
          fill="none"
          stroke="#5c3a10"
          strokeWidth="16"
        />
        <path
          d="M 148.28 28.94 A 80 80 0 0 1 180 100"
          fill="none"
          stroke="#5c1a1a"
          strokeWidth="16"
          strokeLinecap="round"
        />
        {/* Needle */}
        <line
          x1="100"
          y1="100"
          x2={100 + 70 * Math.cos(((180 - angle) * Math.PI) / 180)}
          y2={100 - 70 * Math.sin(((180 - angle) * Math.PI) / 180)}
          stroke={color}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="100" cy="100" r="5" fill={color} />
        {/* Tick labels */}
        <text x="16" y="115" fontSize="10" fill="#9ca3af" textAnchor="middle">
          0
        </text>
        <text x="69" y="28" fontSize="10" fill="#9ca3af" textAnchor="middle">
          3
        </text>
        <text x="137" y="28" fontSize="10" fill="#9ca3af" textAnchor="middle">
          5
        </text>
        <text x="185" y="115" fontSize="10" fill="#9ca3af" textAnchor="middle">
          7+
        </text>
      </svg>
      <div className="text-center -mt-2">
        <div className="text-3xl font-bold" style={{ color }}>
          {value}日
        </div>
        <div className="text-sm font-semibold mt-1" style={{ color }}>
          {label}
        </div>
      </div>
    </div>
  );
}
