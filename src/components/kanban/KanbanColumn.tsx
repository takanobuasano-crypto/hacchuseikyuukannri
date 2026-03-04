"use client";

import { useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Plus } from "lucide-react";
import KanbanCard from "./KanbanCard";
import KanbanCardModal from "./KanbanCardModal";
import type { KanbanColumn as KanbanColumnType, KanbanItem } from "./types";

type Props = {
  column: KanbanColumnType;
  onAddItem: (columnId: string, updates: Pick<KanbanItem, "title" | "period" | "month">) => void;
  onUpdateItem: (itemId: string, updates: Pick<KanbanItem, "title" | "period" | "month">) => void;
  onDeleteItem: (itemId: string) => void;
  onDuplicateItem: (itemId: string) => void;
  filterPeriod: number | null;
  filterMonth: number | null;
};

export default function KanbanColumn({ column, onAddItem, onUpdateItem, onDeleteItem, onDuplicateItem, filterPeriod, filterMonth }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });
  const [addModalOpen, setAddModalOpen] = useState(false);

  const displayItems = column.items.filter((item) => {
    if (filterPeriod !== null && item.period !== filterPeriod) return false;
    if (filterMonth !== null && item.month !== filterMonth) return false;
    return true;
  });

  const newItemTemplate: KanbanItem = {
    id: "",
    title: "",
    columnId: column.id,
    period: filterPeriod ?? 69,
    month: filterMonth ?? undefined,
  };

  return (
    <div className="flex-shrink-0 w-60 flex flex-col">
      {/* Column Header */}
      <div
        className="flex items-center gap-2 mb-2 px-2 py-1.5 rounded-md"
        style={{ backgroundColor: `${column.color}12` }}
      >
        {/* 色付きドット */}
        <span
          className="flex-shrink-0 w-2 h-2 rounded-full"
          style={{ backgroundColor: column.color }}
        />
        <span
          className="text-xs font-semibold tracking-wide flex-1"
          style={{ color: column.color }}
        >
          {column.label}
        </span>
        {/* 件数バッジ */}
        <span
          className="text-[11px] font-mono px-1.5 py-0.5 rounded"
          style={{
            backgroundColor: `${column.color}22`,
            color: column.color,
          }}
        >
          {displayItems.length}
        </span>
        {(filterPeriod !== null || filterMonth !== null) && displayItems.length !== column.items.length && (
          <span className="text-[10px] text-[#444]">/ {column.items.length}</span>
        )}
      </div>

      {/* Cards Area */}
      <div
        ref={setNodeRef}
        className={`flex-1 flex flex-col gap-1.5 min-h-[120px] rounded-md p-1.5 pb-6 transition-colors ${
          isOver ? "bg-[#1e2a1e] border border-dashed border-[#3a5a3a]" : "bg-[#1c1c1c]"
        }`}
      >
        <SortableContext
          items={displayItems.map((i) => i.id)}
          strategy={verticalListSortingStrategy}
        >
          {displayItems.map((item) => (
            <KanbanCard
              key={item.id}
              item={item}
              onUpdate={(updates) => onUpdateItem(item.id, updates)}
              onDelete={() => onDeleteItem(item.id)}
              onDuplicate={() => onDuplicateItem(item.id)}
            />
          ))}
        </SortableContext>
      </div>

      {/* Add New Item Button */}
      <button
        onClick={() => setAddModalOpen(true)}
        className="mt-1.5 flex items-center gap-1 px-2 py-1.5 text-xs text-[#888] hover:text-white hover:bg-[#222] rounded-md transition-colors group"
      >
        <Plus size={13} className="group-hover:text-[#aaa]" />
        <span>新規ページ</span>
      </button>

      {addModalOpen && (
        <KanbanCardModal
          item={newItemTemplate}
          mode="add"
          onSave={(updates) => {
            onAddItem(column.id, updates);
            setAddModalOpen(false);
          }}
          onClose={() => setAddModalOpen(false)}
        />
      )}
    </div>
  );
}
