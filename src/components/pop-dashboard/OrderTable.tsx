"use client";

import { useState, useMemo } from "react";
import type { OrderRow, FilterOptions } from "@/lib/pop-calculations";

interface OrderTableProps {
  orders: OrderRow[];
  filterOptions: FilterOptions;
}

export default function OrderTable({ orders, filterOptions }: OrderTableProps) {
  const [search, setSearch] = useState("");
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedStore, setSelectedStore] = useState<string>("");

  const filtered = useMemo(() => {
    let result = orders;
    if (overdueOnly) result = result.filter((o) => o.isOverdue);
    if (selectedCategory)
      result = result.filter((o) => o.受注区分 === selectedCategory);
    if (selectedStore)
      result = result.filter((o) => o["お名前(名)"] === selectedStore);
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (o) =>
          o["お名前(名)"].toLowerCase().includes(q) ||
          o.商品名.toLowerCase().includes(q)
      );
    }
    return result;
  }, [orders, search, overdueOnly, selectedCategory, selectedStore]);

  function downloadCSV() {
    const headers = [
      "受注日",
      "納期目安",
      "受注区分",
      "お名前(名)",
      "企業名",
      "商品名",
      "個数",
      "ショップ用メモ欄",
    ];
    const rows = filtered.map((o) =>
      headers.map((h) => {
        const v = o[h as keyof OrderRow];
        return typeof v === "string" && v.includes(",") ? `"${v}"` : String(v ?? "");
      })
    );
    const bom = "\uFEFF";
    const csv = bom + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "pop_orders.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-4">
        <select
          className="rounded border border-gray-700 bg-gray-800 px-3 py-1.5 text-sm text-gray-200"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <option value="">受注区分: すべて</option>
          {filterOptions.categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          className="rounded border border-gray-700 bg-gray-800 px-3 py-1.5 text-sm text-gray-200"
          value={selectedStore}
          onChange={(e) => setSelectedStore(e.target.value)}
        >
          <option value="">店舗: すべて</option>
          {filterOptions.stores.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-1.5 text-sm text-gray-300">
          <input
            type="checkbox"
            checked={overdueOnly}
            onChange={(e) => setOverdueOnly(e.target.checked)}
            className="accent-red-500"
          />
          遅延のみ
        </label>
        <input
          type="text"
          placeholder="検索（店舗名・商品名）"
          className="rounded border border-gray-700 bg-gray-800 px-3 py-1.5 text-sm text-gray-200 placeholder-gray-500 w-48"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button
          onClick={downloadCSV}
          className="rounded bg-gray-700 px-4 py-1.5 text-sm text-gray-200 hover:bg-gray-600"
        >
          CSV
        </button>
      </div>

      {/* Table */}
      <div className="overflow-auto rounded-lg border border-gray-800 max-h-[400px]">
        <table className="w-full text-sm">
          <thead className="bg-gray-800 sticky top-0">
            <tr>
              <th className="px-3 py-2 text-left text-gray-300">受注日</th>
              <th className="px-3 py-2 text-left text-gray-300">納期目安</th>
              <th className="px-3 py-2 text-left text-gray-300">受注区分</th>
              <th className="px-3 py-2 text-left text-gray-300">店舗名</th>
              <th className="px-3 py-2 text-left text-gray-300">企業名</th>
              <th className="px-3 py-2 text-left text-gray-300">商品名</th>
              <th className="px-3 py-2 text-right text-gray-300">個数</th>
              <th className="px-3 py-2 text-left text-gray-300">メモ</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((o, i) => (
              <tr
                key={i}
                className={`border-t border-gray-800 ${o.isOverdue ? "bg-red-950/40" : "bg-gray-900"}`}
              >
                <td className="px-3 py-2 whitespace-nowrap text-gray-300">{o.受注日}</td>
                <td className="px-3 py-2 whitespace-nowrap text-gray-300">{o.納期目安}</td>
                <td className="px-3 py-2 text-gray-300">{o.受注区分}</td>
                <td className="px-3 py-2 text-gray-300">{o["お名前(名)"]}</td>
                <td className="px-3 py-2 text-gray-300">{o.企業名}</td>
                <td className="px-3 py-2 max-w-[200px] truncate text-gray-300">{o.商品名}</td>
                <td className="px-3 py-2 text-right text-gray-300">{o.個数}</td>
                <td className="px-3 py-2 max-w-[150px] truncate text-gray-400">
                  {o.ショップ用メモ欄}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-2 text-sm text-gray-500">{filtered.length}件</div>
    </div>
  );
}
