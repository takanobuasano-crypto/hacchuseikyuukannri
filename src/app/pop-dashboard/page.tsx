"use client";

import { useState, useEffect, useCallback } from "react";
import type { DashboardData } from "@/lib/pop-calculations";
import AlertBanner from "@/components/pop-dashboard/AlertBanner";
import MetricCard from "@/components/pop-dashboard/MetricCard";
import GaugeChart from "@/components/pop-dashboard/GaugeChart";
import DeadlineTable from "@/components/pop-dashboard/DeadlineTable";
import { BacklogChart, FlowChart } from "@/components/pop-dashboard/WorkloadCharts";
import OrderTable from "@/components/pop-dashboard/OrderTable";

export default function PopDashboardPage() {
  const [workers, setWorkers] = useState(3);
  const [capacityPerPerson, setCapacityPerPerson] = useState(5);
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loadedAt, setLoadedAt] = useState<string>("");

  const dailyCapacity = workers * capacityPerPerson;

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/pop-data?workers=${workers}&capacity=${capacityPerPerson}`
      );
      if (!res.ok) {
        const body = await res.json();
        throw new Error(body.error || "Failed to load data");
      }
      const json: DashboardData = await res.json();
      setData(json);
      setLoadedAt(new Date().toLocaleString("ja-JP"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, [workers, capacityPerPerson]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      {/* Header */}
      <header className="bg-gray-900 border-b border-gray-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-bold text-white">POP管理ダッシュボード</h1>
          <div className="flex items-center gap-4">
            <button
              onClick={fetchData}
              disabled={loading}
              className="rounded bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-500 disabled:opacity-50"
            >
              {loading ? "読込中..." : "最新データ取得"}
            </button>
            {loadedAt && (
              <span className="text-xs text-gray-500">読込: {loadedAt}</span>
            )}
          </div>
        </div>
      </header>

      {/* Settings bar */}
      <div className="bg-gray-900 border-b border-gray-800 px-6 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center gap-6 text-sm text-gray-300">
          <label className="flex items-center gap-2">
            作業員数
            <input
              type="number"
              min={1}
              value={workers}
              onChange={(e) => setWorkers(Math.max(1, Number(e.target.value)))}
              className="w-16 rounded border border-gray-700 bg-gray-800 px-2 py-1 text-center text-gray-100"
            />
            人
          </label>
          <label className="flex items-center gap-2">
            1人あたり処理可能営業日数/日
            <input
              type="number"
              min={1}
              value={capacityPerPerson}
              onChange={(e) =>
                setCapacityPerPerson(Math.max(1, Number(e.target.value)))
              }
              className="w-16 rounded border border-gray-700 bg-gray-800 px-2 py-1 text-center text-gray-100"
            />
          </label>
          <span className="font-semibold text-gray-200">
            1日キャパシティ: {dailyCapacity}営業日分/日
          </span>
        </div>
      </div>

      {/* Main */}
      <main className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        {error && (
          <div className="rounded-lg bg-red-900/50 border border-red-800 p-4 text-red-300">{error}</div>
        )}

        {data && (
          <>
            {/* Overdue Alert */}
            {data.summary.overdueCount > 0 ? (
              <AlertBanner
                type="danger"
                message={`遅延: ${data.summary.overdueCount}件`}
              />
            ) : (
              <AlertBanner type="success" message="遅延なし" />
            )}

            {/* Summary counts */}
            <div className="grid grid-cols-3 gap-4">
              <MetricCard label="未完了" value={`${data.summary.incomplete}件`} />
              <MetricCard label="完了済" value={`${data.summary.completed}件`} />
              <MetricCard label="全件" value={`${data.summary.total}件`} />
            </div>

            {/* Deadline section */}
            <section>
              <h2 className="text-xl font-bold mb-4 text-white">納期状況</h2>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <div className="rounded bg-red-900/40 border border-red-800 px-4 py-2 text-red-400 font-semibold">
                    遅延: {data.deadlineCategories.overdue}件
                  </div>
                  <div className="rounded bg-yellow-900/40 border border-yellow-800 px-4 py-2 text-yellow-400 font-semibold">
                    本日: {data.deadlineCategories.today}件
                  </div>
                  <div className="rounded bg-blue-900/40 border border-blue-800 px-4 py-2 text-blue-400 font-semibold">
                    3日以内: {data.deadlineCategories.within3}件
                  </div>
                  <div className="rounded bg-green-900/40 border border-green-800 px-4 py-2 text-green-400 font-semibold">
                    4日以上: {data.deadlineCategories.over3}件
                  </div>
                </div>
                <div className="lg:col-span-2">
                  <h3 className="text-base font-semibold mb-2 text-gray-200">
                    遅延・期限間近の案件
                  </h3>
                  <DeadlineTable orders={data.urgentOrders} />
                </div>
              </div>
            </section>

            {/* Workload section */}
            <section>
              <h2 className="text-xl font-bold mb-4 text-white">作業負荷分析</h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Gauge */}
                <div className="bg-gray-900 rounded-lg border border-gray-800 p-6">
                  <h3 className="text-base font-semibold mb-2 text-center text-gray-200">
                    消化に必要な日数
                  </h3>
                  <GaugeChart value={data.workload.backlogDays} />
                </div>

                {/* Metrics & balance */}
                <div className="space-y-4">
                  {/* Load banner */}
                  {(() => {
                    const bd = data.workload.backlogDays;
                    const type =
                      bd > 5 ? "danger" : bd > 3 ? "warning" : "success";
                    const label =
                      bd > 5
                        ? "過負荷"
                        : bd > 3
                          ? "やや高負荷"
                          : "適正";
                    return (
                      <AlertBanner
                        type={type}
                        message={`${label} — 残工数 ${data.workload.totalWorkdays}営業日 / 1日キャパ ${dailyCapacity}営業日分`}
                      />
                    );
                  })()}

                  <div className="grid grid-cols-3 gap-3">
                    <MetricCard
                      label="作業中"
                      value={`${data.workload.wipCount}件`}
                    />
                    <MetricCard
                      label="残工数"
                      value={`${data.workload.totalWorkdays}営業日`}
                    />
                    <MetricCard
                      label="最長滞留"
                      value={`${data.workload.maxAge}日`}
                    />
                  </div>

                  {/* Today balance */}
                  <div className="rounded-lg border border-gray-800 bg-gray-900 p-4">
                    <div className="text-sm text-gray-400 mb-2">
                      本日の入出バランス
                    </div>
                    <div className="flex items-center justify-between gap-4 text-gray-300">
                      <span>
                        受注{" "}
                        <strong className="text-gray-100">{data.workload.todayOrderWorkdays}</strong>
                        営業日（{data.workload.todayOrderCount}件）
                      </span>
                      <span>
                        完了{" "}
                        <strong className="text-gray-100">{data.workload.todayCompletedWorkdays}</strong>
                        営業日（{data.workload.todayCompletedCount}件）
                      </span>
                      {(() => {
                        const net =
                          data.workload.todayOrderWorkdays -
                          data.workload.todayCompletedWorkdays;
                        const color = net > 0 ? "text-red-400" : "text-green-400";
                        const sign = net > 0 ? "+" : "";
                        return (
                          <span className={`text-xl font-bold ${color}`}>
                            {sign}
                            {net}
                          </span>
                        );
                      })()}
                    </div>
                  </div>
                </div>
              </div>

              {/* Lead time */}
              {data.leadTime && (
                <div className="mt-6">
                  <h3 className="text-base font-semibold mb-3 text-gray-200">
                    リードタイム指標
                  </h3>
                  <div className="grid grid-cols-4 gap-3">
                    <MetricCard
                      label="平均"
                      value={`${data.leadTime.mean}日`}
                    />
                    <MetricCard
                      label="中央値"
                      value={`${data.leadTime.median}日`}
                    />
                    <MetricCard
                      label="最短"
                      value={`${data.leadTime.min}日`}
                      color="green"
                    />
                    <MetricCard
                      label="最長"
                      value={`${data.leadTime.max}日`}
                      color="red"
                    />
                  </div>
                </div>
              )}

              {/* Charts */}
              <div className="mt-6 space-y-6">
                <div className="bg-gray-900 rounded-lg border border-gray-800 p-6">
                  <BacklogChart data={data.dailyBacklog} />
                </div>
                <div className="bg-gray-900 rounded-lg border border-gray-800 p-6">
                  <FlowChart
                    data={data.dailyFlow}
                    dailyCapacity={dailyCapacity}
                  />
                </div>
              </div>
            </section>

            {/* Full order list */}
            <section>
              <h2 className="text-xl font-bold mb-4 text-white">全案件一覧</h2>
              <OrderTable
                orders={data.allOrders}
                filterOptions={data.filterOptions}
              />
            </section>
          </>
        )}
      </main>
    </div>
  );
}
