"use client";

import { createPortal } from "react-dom";
import { useState } from "react";
import { X, Trash2 } from "lucide-react";
import type { KanbanItem } from "./types";

type Props = {
  item: KanbanItem;
  onSave: (updates: Pick<KanbanItem, "title" | "period" | "month">) => void;
  onDelete?: () => void;
  onClose: () => void;
  mode?: "edit" | "add";
};

export default function KanbanCardModal({ item, onSave, onDelete, onClose, mode = "edit" }: Props) {
  const [title, setTitle] = useState(item.title);
  const [period, setPeriod] = useState(item.period?.toString() ?? "69");
  const [month, setMonth] = useState(item.month?.toString() ?? "");

  const handleSave = () => {
    if (!title.trim()) return;
    const p = parseInt(period, 10);
    const m = parseInt(month, 10);
    onSave({
      title: title.trim(),
      period: period.trim() && !isNaN(p) && p > 0 ? p : undefined,
      month: month.trim() && !isNaN(m) && m >= 1 && m <= 12 ? m : undefined,
    });
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) handleSave();
    if (e.key === "Escape") onClose();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
      onClick={onClose}
    >
      <div
        className="bg-[#252525] border border-[#3a3a3a] rounded-xl shadow-2xl w-full max-w-md mx-4 p-6"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-sm font-semibold text-white">{mode === "add" ? "カードを追加" : "カードを編集"}</h3>
          <button
            onClick={onClose}
            className="text-[#555] hover:text-[#aaa] transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        <div className="space-y-4">
          {/* タイトル */}
          <div>
            <label className="block text-xs text-[#aaa] mb-1.5">タイトル</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-[#1c1c1c] border border-[#333] rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-[#4a7abf] transition-colors"
              autoFocus
            />
          </div>

          {/* 期・月 */}
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="block text-xs text-[#aaa] mb-1.5">期</label>
              <div className="relative">
                <input
                  type="number"
                  min={1}
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                  placeholder="未設定"
                  className="w-full bg-[#1c1c1c] border border-[#333] rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-[#4a7abf] placeholder:text-[#3a3a3a] transition-colors"
                />
              </div>
              {period.trim() && !isNaN(parseInt(period)) && parseInt(period) > 0 && (
                <p className="text-[10px] text-[#4a8abf] mt-1">→ 第{period}期</p>
              )}
            </div>

            <div className="flex-1">
              <label className="block text-xs text-[#aaa] mb-1.5">月</label>
              <select
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="w-full bg-[#1c1c1c] border border-[#333] rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-[#4a7abf] transition-colors"
              >
                <option value="">未設定</option>
                {[4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3].map((m) => (
                  <option key={m} value={m}>
                    {m}月
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between mt-6">
          {onDelete ? (
            <button
              onClick={() => { onDelete(); onClose(); }}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-[#555] hover:text-[#e05555] transition-colors"
            >
              <Trash2 size={13} />
              削除
            </button>
          ) : <span />}
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-3 py-1.5 text-sm text-[#555] hover:text-[#999] transition-colors"
            >
              キャンセル
            </button>
            <button
              onClick={handleSave}
              disabled={!title.trim()}
              className="px-4 py-1.5 text-sm bg-[#2a3f5f] hover:bg-[#354e75] disabled:opacity-40 disabled:cursor-not-allowed text-[#8abfff] rounded-md transition-colors"
            >
              保存
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
