"use client";

interface MetricCardProps {
  label: string;
  value: string | number;
  sub?: string;
  color?: "default" | "red" | "green" | "blue" | "yellow";
}

const colorMap = {
  default: "bg-gray-900 border-gray-800",
  red: "bg-red-950/50 border-red-800",
  green: "bg-green-950/50 border-green-800",
  blue: "bg-blue-950/50 border-blue-800",
  yellow: "bg-yellow-950/50 border-yellow-800",
};

export default function MetricCard({
  label,
  value,
  sub,
  color = "default",
}: MetricCardProps) {
  return (
    <div className={`rounded-lg border p-4 ${colorMap[color]}`}>
      <div className="text-sm text-gray-400">{label}</div>
      <div className="mt-1 text-2xl font-bold text-gray-100">{value}</div>
      {sub && <div className="mt-1 text-xs text-gray-500">{sub}</div>}
    </div>
  );
}
