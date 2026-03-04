"use client";

import { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Copy } from "lucide-react";
import KanbanCardModal from "./KanbanCardModal";
import type { KanbanItem } from "./types";

type Props = {
  item: KanbanItem;
  onUpdate: (updates: Pick<KanbanItem, "title" | "period" | "month">) => void;
  onDelete?: () => void;
  onDuplicate?: () => void;
};

export default function KanbanCard({ item, onUpdate, onDelete, onDuplicate }: Props) {
  const [modalOpen, setModalOpen] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const hasMeta = item.period !== undefined || item.month !== undefined;

  return (
    <>
      <div
        ref={setNodeRef}
        style={style}
        {...attributes}
        {...listeners}
        onClick={() => setModalOpen(true)}
        className="group flex items-start gap-1.5 rounded-md px-2 py-2 bg-[#252525] hover:bg-[#2e2e2e] border border-transparent hover:border-[#3a3a3a] cursor-grab active:cursor-grabbing transition-colors"
      >
        {/* グリップアイコン（視覚ヒント） */}
        <GripVertical size={14} className="mt-0.5 flex-shrink-0 opacity-0 group-hover:opacity-40 text-[#aaa] transition-opacity" />

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-1">
            <span className="text-sm text-white leading-5 break-all flex-1">
              {item.title}
            </span>
            {onDuplicate && (
              <button
                onClick={(e) => { e.stopPropagation(); onDuplicate(); }}
                className="flex-shrink-0 opacity-0 group-hover:opacity-100 text-[#555] hover:text-[#aaa] transition-all mt-0.5"
                title="複製"
              >
                <Copy size={12} />
              </button>
            )}
          </div>
          {hasMeta && (
            <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
              {item.period !== undefined && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#1e3a5f] text-[#6aabf7] font-medium">
                  第{item.period}期
                </span>
              )}
              {item.month !== undefined && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#2a2010] text-[#c89b4a] font-medium">
                  {item.month}月
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {modalOpen && (
        <KanbanCardModal
          item={item}
          onSave={onUpdate}
          onDelete={() => onDelete?.()}
          onClose={() => setModalOpen(false)}
        />
      )}
    </>
  );
}
