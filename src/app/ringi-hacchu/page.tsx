"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  closestCorners,
  pointerWithin,
  rectIntersection,
  useSensor,
  useSensors,
  type CollisionDetection,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import KanbanSection from "@/components/kanban/KanbanSection";
import KanbanCard from "@/components/kanban/KanbanCard";
import Sidebar, { type SelectedMonth } from "@/components/kanban/Sidebar";
import type { KanbanItem, KanbanSection as KanbanSectionType } from "@/components/kanban/types";

// ---- Initial Data ----
const initialSections: KanbanSectionType[] = [
  {
    id: "approval",
    title: "稟議申請",
    titleEn: "Approval Requests",
    columns: [
      {
        id: "approval-pending",
        label: "未申請",
        color: "#6b7280",
        items: [
          {
            id: "a1",
            title: "×フジフィルムスーパーカップ",
            columnId: "approval-pending",
            period: 69,
            month: 2,
          },
          {
            id: "a2",
            title: "×スポーツ新聞記事キャスト費・撮影費",
            columnId: "approval-pending",
            period: 69,
            month: 3,
          },
        ],
      },
      { id: "approval-in-progress", label: "申請中", color: "#3b82f6", items: [] },
      { id: "approval-approved",    label: "承認済",  color: "#22c55e", items: [] },
    ],
  },
  {
    id: "purchase",
    title: "発注書",
    titleEn: "Purchase Orders",
    columns: [
      { id: "purchase-circulating", label: "回覧中",           color: "#f59e0b", items: [] },
      { id: "purchase-circulated",  label: "回覧済",            color: "#60a5fa", items: [] },
      { id: "purchase-emailed",     label: "取引先へメール完了", color: "#22c55e", items: [] },
    ],
  },
  {
    id: "billing",
    title: "請求処理",
    titleEn: "Billing Processing",
    columns: [
      { id: "billing-unprocessed", label: "未処理", color: "#ef4444", items: [] },
      {
        id: "billing-processed",
        label: "処理済",
        color: "#22c55e",
        items: [
          {
            id: "b1",
            title: "2月【68-052】【電通】5-3月ラジオ時報スポット",
            columnId: "billing-processed",
            period: 69,
            month: 2,
          },
        ],
      },
    ],
  },
  {
    id: "store-billing",
    title: "店舗請求",
    titleEn: "Store Billing",
    columns: [
      { id: "store-billing-unprocessed", label: "未処理", color: "#ef4444", items: [] },
      { id: "store-billing-processed",   label: "処理済", color: "#22c55e", items: [] },
    ],
  },
];

// ---- FilterBar ----
type FilterBarProps = {
  availablePeriods: number[];
  availableMonths: number[];
  filterPeriod: number | null;
  filterMonth: number | null;
  onPeriodChange: (v: number | null) => void;
  onMonthChange: (v: number | null) => void;
  onClearAll: () => void;
};

function PillButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`text-xs px-2.5 py-1 rounded-full border transition-colors whitespace-nowrap ${
        active
          ? "bg-[#2a3f5f] border-[#4a7abf] text-[#8abfff]"
          : "bg-transparent border-[#2e2e2e] text-[#666] hover:border-[#444] hover:text-[#999]"
      }`}
    >
      {children}
    </button>
  );
}

function FilterBar({
  availablePeriods,
  availableMonths,
  filterPeriod,
  filterMonth,
  onPeriodChange,
  onMonthChange,
  onClearAll,
}: FilterBarProps) {
  const hasFilter = filterPeriod !== null || filterMonth !== null;

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 py-3 px-4 bg-[#1c1c1c] border border-[#252525] rounded-lg mb-6">
      <div className="flex items-center gap-2">
        <span className="text-xs text-[#aaa] font-medium min-w-[20px]">期</span>
        <div className="flex items-center gap-1.5 flex-wrap">
          {availablePeriods.map((p) => (
            <PillButton
              key={p}
              active={filterPeriod === p}
              onClick={() => onPeriodChange(filterPeriod === p ? null : p)}
            >
              第{p}期
            </PillButton>
          ))}
        </div>
      </div>

      <div className="w-px h-4 bg-[#2a2a2a] hidden sm:block" />

      <div className="flex items-center gap-2">
        <span className="text-xs text-[#aaa] font-medium min-w-[20px]">月</span>
        <div className="flex items-center gap-1.5 flex-wrap">
          {availableMonths.map((m) => (
            <PillButton
              key={m}
              active={filterMonth === m}
              onClick={() => onMonthChange(filterMonth === m ? null : m)}
            >
              {m}月
            </PillButton>
          ))}
        </div>
      </div>

      {hasFilter && (
        <button
          onClick={onClearAll}
          className="ml-auto flex items-center gap-1 text-xs text-[#555] hover:text-[#aaa] transition-colors"
        >
          <X size={12} />
          フィルター解除
        </button>
      )}
    </div>
  );
}

// ---- localStorage key ----
const STORAGE_KEY = "ringi-hacchu-sections";

// ---- Main Page ----
export default function RingiHacchuPage() {
  const [sections, setSections] = useState<KanbanSectionType[]>(initialSections);
  const hasLoadedRef = useRef(false);
  const [filterPeriod, setFilterPeriod] = useState<number | null>(null);
  const [filterMonth, setFilterMonth] = useState<number | null>(null);
  const [activeItem, setActiveItem] = useState<KanbanItem | null>(null);

  // サイドバー選択中の月（将来的にボードデータの切り替えに使用）
  const [selectedMonth, setSelectedMonth] = useState<SelectedMonth | null>(null);
  const [showStoreBilling, setShowStoreBilling] = useState(false);

  // マウント後にlocalStorageからロード
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setSections(JSON.parse(saved) as KanbanSectionType[]);
    } catch {
      // 無視
    }
    hasLoadedRef.current = true;
  }, []);

  // sectionsが変化したとき、ロード完了後のみ保存（初期値での上書きを防ぐ）
  useEffect(() => {
    if (!hasLoadedRef.current) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sections));
    } catch {
      // localStorage が使えない環境では無視
    }
  }, [sections]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  // カラム空白エリアへのドロップも確実に反応させるコリジョン検出
  const collisionDetection: CollisionDetection = (args) => {
    // ポインタが直接重なっているもの（空白エリア含む）を優先
    const pointerCollisions = pointerWithin(args);
    if (pointerCollisions.length > 0) return pointerCollisions;
    // ポインタが外れている場合は矩形交差 → 最近傍コーナーの順でフォールバック
    const rectCollisions = rectIntersection(args);
    return rectCollisions.length > 0 ? rectCollisions : closestCorners(args);
  };

  // 全セクションからアイテム位置を検索
  const findLocation = (id: string, secs: KanbanSectionType[]) => {
    for (const section of secs) {
      for (const col of section.columns) {
        if (col.items.some((i) => i.id === id)) return { section, col };
      }
    }
    return null;
  };

  const findColLocation = (colId: string, secs: KanbanSectionType[]) => {
    for (const section of secs) {
      const col = section.columns.find((c) => c.id === colId);
      if (col) return { section, col };
    }
    return null;
  };

  const handleDragStart = (event: DragStartEvent) => {
    const loc = findLocation(String(event.active.id), sections);
    setActiveItem(loc?.col.items.find((i) => i.id === event.active.id) ?? null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveItem(null);
    const { active, over } = event;
    if (!over) return;

    const activeId = String(active.id);
    const overId   = String(over.id);
    if (activeId === overId) return;

    setSections((prev) => {
      const srcLoc = findLocation(activeId, prev);
      if (!srcLoc) return prev;

      const dstLoc = findColLocation(overId, prev) ?? findLocation(overId, prev);
      if (!dstLoc) return prev;

      const { section: srcSection, col: srcCol } = srcLoc;
      const { section: dstSection, col: dstCol } = dstLoc;
      const movingItem = srcCol.items.find((i) => i.id === activeId)!;

      // 同カラム内の並び替え
      if (srcSection.id === dstSection.id && srcCol.id === dstCol.id) {
        const oldIdx = srcCol.items.findIndex((i) => i.id === activeId);
        const newIdx = srcCol.items.findIndex((i) => i.id === overId);
        if (oldIdx === newIdx) return prev;
        return prev.map((s) =>
          s.id === srcSection.id
            ? { ...s, columns: s.columns.map((c) => c.id === srcCol.id ? { ...c, items: arrayMove(c.items, oldIdx, newIdx) } : c) }
            : s
        );
      }

      // 別カラム or 別セクションへ移動
      const overIdx  = dstCol.items.findIndex((i) => i.id === overId);
      const insertAt = overIdx >= 0 ? overIdx : dstCol.items.length;

      return prev.map((s) => {
        if (s.id === srcSection.id && s.id === dstSection.id) {
          // 同セクション・別カラム
          return {
            ...s,
            columns: s.columns.map((c) => {
              if (c.id === srcCol.id) return { ...c, items: c.items.filter((i) => i.id !== activeId) };
              if (c.id === dstCol.id) {
                const items = [...c.items];
                items.splice(insertAt, 0, { ...movingItem, columnId: c.id });
                return { ...c, items };
              }
              return c;
            }),
          };
        }
        if (s.id === srcSection.id) {
          return { ...s, columns: s.columns.map((c) => c.id === srcCol.id ? { ...c, items: c.items.filter((i) => i.id !== activeId) } : c) };
        }
        if (s.id === dstSection.id) {
          return {
            ...s,
            columns: s.columns.map((c) => {
              if (c.id !== dstCol.id) return c;
              const items = [...c.items];
              items.splice(insertAt, 0, { ...movingItem, columnId: c.id });
              return { ...c, items };
            }),
          };
        }
        return s;
      });
    });
  };

  const handleSectionUpdate = (updated: KanbanSectionType) => {
    setSections((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
  };

  // サイドバーの月選択 → フィルターも連動して更新
  const handleSelectMonth = (m: SelectedMonth | null) => {
    setSelectedMonth(m);
    setFilterPeriod(m?.period ?? null);
    setFilterMonth(m?.month ?? null);
  };

  // フィルターバーの「フィルター解除」→ サイドバー選択もリセット
  const handleClearAll = () => {
    setFilterPeriod(null);
    setFilterMonth(null);
    setSelectedMonth(null);
  };

  const FISCAL_MONTHS = [4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3];

  const availablePeriods = useMemo(() => {
    const periods = new Set<number>();
    for (const section of sections) {
      for (const col of section.columns) {
        for (const item of col.items) {
          if (item.period !== undefined) periods.add(item.period);
        }
      }
    }
    return Array.from(periods).sort((a, b) => a - b);
  }, [sections]);

  const storeBillingCount = useMemo(() => {
    const s = sections.find((sec) => sec.id === "store-billing");
    if (!s) return 0;
    return s.columns.reduce((sum, col) => sum + col.items.length, 0);
  }, [sections]);

  // 現在表示中の月ラベル（トップバーに表示）
  const currentLabel = selectedMonth
    ? `第${selectedMonth.period}期 ${selectedMonth.year}年${selectedMonth.month}月`
    : "稟議・発注・請求ボード";

  return (
    <div
      className="h-screen flex overflow-hidden"
      style={{ backgroundColor: "#191919", color: "#e0e0e0" }}
    >
      {/* ── Left Sidebar ── */}
      <Sidebar selectedMonth={selectedMonth} onSelectMonth={handleSelectMonth} />

      {/* ── Right: Top bar + Scrollable board ── */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="h-[48px] flex-shrink-0 border-b border-[#252525] px-6 flex items-center gap-2">
          <span className="text-xs text-[#aaa]">稟議・発注・請求ボード</span>
          {selectedMonth && (
            <>
              <span className="text-[#555] text-xs">/</span>
              <span className="text-xs text-white">{currentLabel}</span>
            </>
          )}
          <button
            onClick={() => setShowStoreBilling((v) => !v)}
            className={`ml-auto relative text-xs px-3 py-1 rounded border transition-colors ${
              showStoreBilling
                ? "bg-[#2a3f5f] border-[#4a7abf] text-[#8abfff]"
                : "bg-transparent border-[#2e2e2e] text-[#666] hover:border-[#444] hover:text-[#999]"
            }`}
          >
            店舗請求
            {!showStoreBilling && storeBillingCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#ef4444] text-white text-[10px] leading-4 text-center">
                {storeBillingCount}
              </span>
            )}
          </button>
        </header>

        {/* Content: Main board (left) + Store billing (right) */}
        <DndContext
          id="main-board"
          sensors={sensors}
          collisionDetection={collisionDetection}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
        <div className="flex-1 flex overflow-hidden">

          {/* ── Main Board (left) ── */}
          <main className="flex-1 overflow-y-auto px-8 py-6">
            <div className="mb-6">
              <h1 className="text-xl font-bold text-white tracking-tight mb-1">
                業務ステータス管理
              </h1>
              <p className="text-xs text-[#888]">
                稟議申請・発注書・請求処理のフローを一元管理します
              </p>
            </div>

            <FilterBar
              availablePeriods={availablePeriods}
              availableMonths={FISCAL_MONTHS}
              filterPeriod={filterPeriod}
              filterMonth={filterMonth}
              onPeriodChange={setFilterPeriod}
              onMonthChange={setFilterMonth}
              onClearAll={handleClearAll}
            />

            <div className="border-t border-[#252525] mb-6" />

            {sections
              .filter((s) => s.id !== "store-billing")
              .map((section) => (
                <KanbanSection
                  key={section.id}
                  section={section}
                  onUpdate={handleSectionUpdate}
                  filterPeriod={filterPeriod}
                  filterMonth={filterMonth}
                />
              ))}
          </main>

          {/* ── Store Billing Panel (right) ── */}
          {showStoreBilling && (
            <aside
              className="w-[540px] flex-shrink-0 overflow-y-auto border-l border-[#252525] px-5 py-6"
              style={{ backgroundColor: "#161616" }}
            >
              <div className="mb-4">
                <h2 className="text-sm font-semibold text-white tracking-tight">店舗請求</h2>
                <p className="text-[10px] text-[#666] mt-0.5">Store Billing</p>
              </div>
              <div className="border-t border-[#222] mb-4" />
              {sections
                .filter((s) => s.id === "store-billing")
                .map((section) => (
                  <KanbanSection
                    key={section.id}
                    section={section}
                    onUpdate={handleSectionUpdate}
                    filterPeriod={filterPeriod}
                    filterMonth={filterMonth}
                    hideTitle
                  />
                ))}
            </aside>
          )}

        </div>

        <DragOverlay>
          {activeItem && <KanbanCard item={activeItem} onUpdate={() => {}} />}
        </DragOverlay>
        </DndContext>
      </div>
    </div>
  );
}
