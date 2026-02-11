"use client";

import type { UrgentOrder } from "@/lib/pop-calculations";

interface DeadlineTableProps {
  orders: UrgentOrder[];
}

export default function DeadlineTable({ orders }: DeadlineTableProps) {
  if (orders.length === 0) {
    return (
      <div className="rounded-lg bg-green-900/30 border border-green-800 p-4 text-center text-green-400">
        期限間近の案件はありません
      </div>
    );
  }

  return (
    <div className="overflow-auto rounded-lg border border-gray-800 max-h-[320px]">
      <table className="w-full text-sm">
        <thead className="bg-gray-800 sticky top-0">
          <tr>
            <th className="px-3 py-2 text-left text-gray-300">状態</th>
            <th className="px-3 py-2 text-left text-gray-300">納期目安</th>
            <th className="px-3 py-2 text-left text-gray-300">注文ID</th>
            <th className="px-3 py-2 text-left text-gray-300">店舗名</th>
            <th className="px-3 py-2 text-left text-gray-300">商品名</th>
            <th className="px-3 py-2 text-right text-gray-300">個数</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o, i) => {
            let rowClass = "bg-gray-900";
            if (o.daysUntilDeadline < 0) rowClass = "bg-red-950/60";
            else if (o.daysUntilDeadline === 0) rowClass = "bg-yellow-950/60";

            return (
              <tr key={i} className={`border-t border-gray-800 ${rowClass}`}>
                <td className="px-3 py-2 font-semibold whitespace-nowrap text-gray-200">
                  {o.daysUntilDeadline < 0 && "🔴 "}
                  {o.daysUntilDeadline === 0 && "🟡 "}
                  {o.status}
                </td>
                <td className="px-3 py-2 whitespace-nowrap text-gray-300">{o.納期目安?.slice(5)}</td>
                <td className="px-3 py-2 text-gray-300">{o.注文ID}</td>
                <td className="px-3 py-2 text-gray-300">{o["お名前(名)"]}</td>
                <td className="px-3 py-2 max-w-[200px] truncate text-gray-300">{o.商品名}</td>
                <td className="px-3 py-2 text-right text-gray-300">{o.個数}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
