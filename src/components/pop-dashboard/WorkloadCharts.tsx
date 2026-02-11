"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Legend,
} from "recharts";
import type { DailyPoint, DailyFlowPoint } from "@/lib/pop-calculations";

const tooltipStyle = {
  backgroundColor: "#1f2937",
  border: "1px solid #374151",
  borderRadius: "8px",
  color: "#e5e7eb",
};

interface BacklogChartProps {
  data: DailyPoint[];
}

export function BacklogChart({ data }: BacklogChartProps) {
  return (
    <div>
      <h3 className="text-lg font-semibold mb-3 text-gray-200">日別 残工数推移（30日間）</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <XAxis dataKey="date" fontSize={11} stroke="#6b7280" />
          <YAxis fontSize={11} stroke="#6b7280" />
          <Tooltip contentStyle={tooltipStyle} />
          <Bar dataKey="backlog" fill="#ef4444" name="残工数" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

interface FlowChartProps {
  data: DailyFlowPoint[];
  dailyCapacity: number;
}

export function FlowChart({ data, dailyCapacity }: FlowChartProps) {
  return (
    <div>
      <h3 className="text-lg font-semibold mb-3 text-gray-200">
        日別 受注・完了工数推移
      </h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <XAxis dataKey="date" fontSize={11} stroke="#6b7280" />
          <YAxis fontSize={11} stroke="#6b7280" />
          <Tooltip contentStyle={tooltipStyle} />
          <Legend wrapperStyle={{ color: "#9ca3af" }} />
          <Bar dataKey="ordered" fill="#818cf8" name="受注工数" />
          <Bar dataKey="completed" fill="#34d399" name="完了工数" />
          <ReferenceLine
            y={dailyCapacity}
            stroke="#ef4444"
            strokeDasharray="6 3"
            label={{
              value: `1日キャパ ${dailyCapacity}`,
              position: "insideTopLeft",
              fontSize: 11,
              fill: "#f87171",
            }}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
