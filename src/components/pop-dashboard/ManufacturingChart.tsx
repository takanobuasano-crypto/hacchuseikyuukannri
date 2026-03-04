"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
} from "recharts";
import type { PopRecord } from "@/lib/excel-parser";

interface ManufacturingChartProps {
  records: PopRecord[];
}

function isNaisei(memo: string): boolean {
  return memo.includes("内製");
}

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

const TOOLTIP_STYLE = {
  backgroundColor: "#1f2937",
  border: "1px solid #374151",
  borderRadius: "8px",
  color: "#e5e7eb",
};

export default function ManufacturingChart({ records }: ManufacturingChartProps) {
  // ── 内製キャパシティ：完了済み内製データの日別平均個数 ──────────
  const completedNaisei = records.filter(
    (r) => r.完了日時 && isNaisei(r.ショップ用メモ欄)
  );
  const dailyTotals = new Map<string, number>();
  for (const r of completedNaisei) {
    const key = startOfDay(new Date(r.完了日時!)).toISOString().slice(0, 10);
    dailyTotals.set(key, (dailyTotals.get(key) ?? 0) + r.個数);
  }
  const capacity =
    dailyTotals.size > 0
      ? Math.round(
          (Array.from(dailyTotals.values()).reduce((a, b) => a + b, 0) /
            dailyTotals.size) *
            10
        ) / 10
      : 0;

  // ── 未完了データを 納期目安 × 製作区分 で集計 ──────────────────
  const pending = records.filter((r) => !r.完了日時 && r.納期目安);
  const aggMap = new Map<string, { 内製: number; 外注: number }>();
  for (const r of pending) {
    const key = r.納期目安!.slice(0, 10);
    if (!aggMap.has(key)) aggMap.set(key, { 内製: 0, 外注: 0 });
    const bucket = aggMap.get(key)!;
    if (isNaisei(r.ショップ用メモ欄)) {
      bucket.内製 += r.個数;
    } else {
      bucket.外注 += r.個数;
    }
  }

  const chartData = Array.from(aggMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, vals]) => ({
      date: date.slice(5).replace("-", "/"), // "MM/DD"
      内製: vals.内製,
      外注: vals.外注,
    }));

  if (chartData.length === 0) {
    return (
      <p className="text-gray-500 text-sm py-6 text-center">
        未完了データがありません。
      </p>
    );
  }

  return (
    <div>
      {/* キャパシティ説明 */}
      <div className="flex flex-wrap items-center gap-4 mb-4 text-sm">
        <span className="text-gray-400">
          内製キャパシティ（完了実績の日別平均）:{" "}
          <span className="font-bold text-white text-base">{capacity} 個/日</span>
        </span>
        <span className="text-gray-600">
          完了実績 {completedNaisei.length} 件 / {dailyTotals.size} 日間
        </span>
        <span className="flex items-center gap-1.5 text-red-400 text-xs">
          <svg width="28" height="8">
            <line x1="0" y1="4" x2="28" y2="4" stroke="#ef4444" strokeWidth="2" strokeDasharray="5 3" />
          </svg>
          赤点線 = 内製キャパシティ閾値
        </span>
      </div>

      <ResponsiveContainer width="100%" height={400}>
        <BarChart
          data={chartData}
          margin={{ top: 24, right: 40, left: 10, bottom: 64 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fill: "#9ca3af", fontSize: 11 }}
            angle={-45}
            textAnchor="end"
            interval={0}
            stroke="#4b5563"
          />
          <YAxis
            tick={{ fill: "#9ca3af", fontSize: 11 }}
            stroke="#4b5563"
            label={{
              value: "個数",
              angle: -90,
              position: "insideLeft",
              offset: 10,
              style: { fill: "#6b7280", fontSize: 12 },
            }}
          />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            cursor={{ fill: "rgba(255,255,255,0.04)" }}
          />
          <Legend
            wrapperStyle={{ color: "#d1d5db", paddingTop: "20px" }}
            formatter={(value) =>
              value === "内製" ? "🟢 内製" : "🟠 外注"
            }
          />
          {capacity > 0 && (
            <ReferenceLine
              y={capacity}
              stroke="#ef4444"
              strokeDasharray="6 3"
              strokeWidth={2.5}
              label={{
                value: `内製キャパ ${capacity}個/日`,
                fill: "#f87171",
                fontSize: 11,
                position: "insideTopRight",
              }}
            />
          )}
          <Bar dataKey="内製" stackId="a" fill="#22c55e" name="内製" />
          <Bar
            dataKey="外注"
            stackId="a"
            fill="#f97316"
            name="外注"
            radius={[3, 3, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>

      <p className="text-xs text-gray-500 mt-1">
        ※ 赤点線を超えるバー（内製＋外注の合計）は内製処理能力超過を示します。
        外注への振り分けが適切か確認してください。
      </p>
    </div>
  );
}
