"use client";

import { useState } from "react";
import { ChevronRight, ChevronDown, FileText, LayoutDashboard } from "lucide-react";

// ---- Types ----
export type SelectedMonth = {
  period: number;
  year: number;
  month: number;
};

type SidebarMonth = { year: number; month: number };
type SidebarPeriod = { period: number; months: SidebarMonth[] };

// ---- Static data ----
const SIDEBAR_DATA: SidebarPeriod[] = [
  {
    period: 69,
    months: [
      { year: 2026, month: 4 },
      { year: 2026, month: 5 },
      { year: 2026, month: 6 },
      { year: 2026, month: 7 },
      { year: 2026, month: 8 },
      { year: 2026, month: 9 },
      { year: 2026, month: 10 },
      { year: 2026, month: 11 },
      { year: 2026, month: 12 },
      { year: 2027, month: 1 },
      { year: 2027, month: 2 },
      { year: 2027, month: 3 },
    ],
  },
];

// ---- Props ----
type Props = {
  selectedMonth: SelectedMonth | null;
  onSelectMonth: (m: SelectedMonth | null) => void;
};

// ---- Component ----
export default function Sidebar({ selectedMonth, onSelectMonth }: Props) {
  const [openPeriods, setOpenPeriods] = useState<Set<number>>(new Set([69]));

  const togglePeriod = (period: number) => {
    setOpenPeriods((prev) => {
      const next = new Set(prev);
      next.has(period) ? next.delete(period) : next.add(period);
      return next;
    });
  };

  const isActive = (period: number, year: number, month: number) =>
    selectedMonth?.period === period &&
    selectedMonth?.year === year &&
    selectedMonth?.month === month;

  const handleMonthClick = (period: number, year: number, month: number) => {
    onSelectMonth(isActive(period, year, month) ? null : { period, year, month });
  };

  return (
    <aside
      className="w-[240px] flex-shrink-0 flex flex-col overflow-hidden border-r border-[#1e1e1e]"
      style={{ backgroundColor: "#111111" }}
    >
      {/* Workspace Header */}
      <div className="flex items-center gap-2.5 px-4 h-[48px] border-b border-[#1e1e1e] flex-shrink-0">
        <div className="w-5 h-5 rounded bg-[#2a2a2a] flex items-center justify-center flex-shrink-0">
          <span className="text-[11px]">📋</span>
        </div>
        <span className="text-sm font-semibold text-white truncate">業務フロー管理</span>
      </div>

      {/* Board Nav Item */}
      <div className="px-2 pt-3 pb-1">
        <div className="flex items-center gap-2 px-2 py-1.5 rounded-md bg-[#1c1c1c]">
          <LayoutDashboard size={14} className="text-[#5b9bd5] flex-shrink-0" />
          <span className="text-xs font-medium text-white truncate">稟議・発注・請求ボード</span>
        </div>
      </div>

      {/* Section Label */}
      <div className="px-4 pt-4 pb-1">
        <span className="text-[10px] font-semibold text-[#3a3a3a] uppercase tracking-widest">
          月次管理
        </span>
      </div>

      {/* Period / Month Tree */}
      <nav className="flex-1 overflow-y-auto pb-4">
        {SIDEBAR_DATA.map(({ period, months }) => {
          const isOpen = openPeriods.has(period);
          return (
            <div key={period}>
              {/* Period Row */}
              <button
                onClick={() => togglePeriod(period)}
                className="w-full flex items-center gap-1.5 px-3 py-1.5 text-left hover:bg-[#191919] transition-colors group"
              >
                <span className="text-[#666] group-hover:text-white transition-colors flex-shrink-0">
                  {isOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                </span>
                <span className="text-[12px] font-medium text-white group-hover:text-white transition-colors">
                  第{period}期
                </span>
              </button>

              {/* Month Rows */}
              {isOpen && (
                <div>
                  {months.map(({ year, month }) => {
                    const active = isActive(period, year, month);
                    return (
                      <button
                        key={`${year}-${month}`}
                        onClick={() => handleMonthClick(period, year, month)}
                        className={`w-full flex items-center gap-2 pl-7 pr-3 py-1.5 text-left transition-colors ${
                          active
                            ? "bg-[#1e2d3d] text-[#6aabf7]"
                            : "text-[#ccc] hover:bg-[#191919] hover:text-white"
                        }`}
                      >
                        <FileText
                          size={12}
                          className={`flex-shrink-0 ${active ? "text-[#6aabf7]" : "text-[#777]"}`}
                        />
                        <span className="text-[12px]">
                          {year}年{month}月
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
