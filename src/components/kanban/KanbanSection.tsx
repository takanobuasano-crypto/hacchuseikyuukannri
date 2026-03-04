"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import KanbanColumn from "./KanbanColumn";
import type { KanbanItem, KanbanSection as KanbanSectionType } from "./types";

type Props = {
  section: KanbanSectionType;
  onUpdate: (updated: KanbanSectionType) => void;
  filterPeriod: number | null;
  filterMonth: number | null;
  hideTitle?: boolean;
};

export default function KanbanSection({
  section,
  onUpdate,
  filterPeriod,
  filterMonth,
  hideTitle = false,
}: Props) {
  const [collapsed, setCollapsed] = useState(false);

  const handleUpdateItem = (
    itemId: string,
    updates: Pick<KanbanItem, "title" | "period" | "month">
  ) => {
    onUpdate({
      ...section,
      columns: section.columns.map((col) => ({
        ...col,
        items: col.items.map((item) =>
          item.id === itemId ? { ...item, ...updates } : item
        ),
      })),
    });
  };

  const handleDuplicateItem = (itemId: string) => {
    onUpdate({
      ...section,
      columns: section.columns.map((col) => {
        const idx = col.items.findIndex((i) => i.id === itemId);
        if (idx === -1) return col;
        const copy = { ...col.items[idx], id: `item-${Date.now()}` };
        const items = [...col.items];
        items.splice(idx + 1, 0, copy);
        return { ...col, items };
      }),
    });
  };

  const handleDeleteItem = (itemId: string) => {
    onUpdate({
      ...section,
      columns: section.columns.map((col) => ({
        ...col,
        items: col.items.filter((item) => item.id !== itemId),
      })),
    });
  };

  const handleAddItem = (columnId: string, updates: Pick<KanbanItem, "title" | "period" | "month">) => {
    const newItem: KanbanItem = {
      id: `item-${Date.now()}`,
      title: updates.title,
      columnId,
      ...(updates.period !== undefined ? { period: updates.period } : {}),
      ...(updates.month !== undefined ? { month: updates.month } : {}),
    };

    onUpdate({
      ...section,
      columns: section.columns.map((col) =>
        col.id === columnId ? { ...col, items: [...col.items, newItem] } : col
      ),
    });
  };

  const show = hideTitle ? true : !collapsed;

  return (
    <div className="mb-8">
      {!hideTitle && (
        <button
          onClick={() => setCollapsed((v) => !v)}
          className="flex items-center gap-2 mb-4 group"
        >
          <span className="text-[#777] group-hover:text-white transition-colors">
            {collapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
          </span>
          <h2 className="text-base font-semibold text-white tracking-tight">
            {section.title}
          </h2>
          <span className="text-xs text-[#444] ml-1">{section.titleEn}</span>
        </button>
      )}

      {show && (
        <div className="flex gap-3 overflow-x-auto pb-2">
          {section.columns.map((col) => (
            <KanbanColumn
              key={col.id}
              column={col}
              onAddItem={handleAddItem}
              onUpdateItem={handleUpdateItem}
              onDeleteItem={handleDeleteItem}
              onDuplicateItem={handleDuplicateItem}
              filterPeriod={filterPeriod}
              filterMonth={filterMonth}
            />
          ))}
        </div>
      )}
    </div>
  );
}
