"use client";

import { useState, useMemo, useRef, useCallback } from "react";
import * as XLSX from "xlsx";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ReferenceLine, ResponsiveContainer, Cell,
} from "recharts";

// ─── 型定義 ──────────────────────────────────────────────────────
interface OrderRow {
  受注日:         string | null;
  納期目安:       string | null;
  完了日時:       string | null;
  商品名:         string;
  個数:           number;
  店舗名:         string;        // お名前(名)
  ショップ用メモ欄: string;
}

// ─── Excel 日付パーサー ───────────────────────────────────────────
// cellDates:false で読んだシリアル値 / 文字列を ISO 文字列に変換
function toISO(v: unknown): string | null {
  if (v == null || v === "") return null;
  if (typeof v === "number") {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const dt = (XLSX.SSF as any).parse_date_code(v);
    if (!dt) return null;
    const pad = (n: number) => String(n).padStart(2, "0");
    if (dt.H || dt.M || dt.S) {
      return `${dt.y}-${pad(dt.m)}-${pad(dt.d)}T${pad(dt.H)}:${pad(dt.M)}:${pad(dt.S)}`;
    }
    return `${dt.y}-${pad(dt.m)}-${pad(dt.d)}`;
  }
  if (typeof v === "string") {
    const d = new Date(v);
    return isNaN(d.getTime()) ? null : v; // そのまま使う
  }
  return null;
}

// ─── Excel パース ─────────────────────────────────────────────────
function parseExcel(buf: ArrayBuffer): OrderRow[] {
  const wb = XLSX.read(buf, { type: "array", cellDates: false });

  // 受注日・個数 列を持つシートを探す
  let ws = wb.Sheets[wb.SheetNames[0]];
  for (const name of wb.SheetNames) {
    const s   = wb.Sheets[name];
    const hdr = (XLSX.utils.sheet_to_json(s, { header: 1, range: 0 }) as unknown[][])[0] as string[];
    if (Array.isArray(hdr) && hdr.includes("受注日") && hdr.includes("個数")) {
      ws = s; break;
    }
  }

  const raw = XLSX.utils.sheet_to_json(ws, { raw: true }) as Record<string, unknown>[];
  return raw.map(r => ({
    受注日:          toISO(r["受注日"]),
    納期目安:        toISO(r["納期目安"]),
    完了日時:        toISO(r["完了日時"]),
    商品名:          String(r["商品名"]          ?? ""),
    個数:            Number(r["個数"])            || 0,
    店舗名:          String(r["お名前(名)"]       ?? ""),
    ショップ用メモ欄: String(r["ショップ用メモ欄"] ?? ""),
  }));
}

// ─── 日付ユーティリティ ───────────────────────────────────────────
const today = new Date();
today.setHours(0, 0, 0, 0);
const _p = (n: number) => String(n).padStart(2, "0");
const todayISO   = `${today.getFullYear()}-${_p(today.getMonth() + 1)}-${_p(today.getDate())}`;
const todayLabel = todayISO.slice(5).replace("-", "/"); // "MM/DD"

function toDate(iso: string | null): Date | null {
  if (!iso) return null;
  const d = new Date(iso);
  return isNaN(d.getTime()) ? null : d;
}

function fmtDate(iso: string | null): string {
  const d = toDate(iso);
  if (!d) return "-";
  return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}`;
}

function diffDays(iso: string | null): number | null {
  const d = toDate(iso);
  if (!d) return null;
  d.setHours(0, 0, 0, 0);
  return Math.round((d.getTime() - today.getTime()) / 86400000);
}

// ─── KPI カード ───────────────────────────────────────────────────
function KpiCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="print-kpi bg-gray-900 border border-gray-700 rounded-xl px-6 py-4">
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <p className="print-kpi-value text-3xl font-bold text-white">{value}</p>
      {sub && <p className="text-xs text-gray-500 mt-1">{sub}</p>}
    </div>
  );
}

// ─── Tooltip カスタム ─────────────────────────────────────────────
function ChartTooltip({ active, payload, label, capacity }: {
  active?: boolean; payload?: { value: number }[]; label?: string; capacity: number;
}) {
  if (!active || !payload?.length) return null;
  const qty = payload[0].value;
  return (
    <div className="bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-sm shadow-lg">
      <p className="text-gray-300 mb-1 font-semibold">
        納期: {label}{label === todayLabel ? " 🗓 本日（遅延分含む）" : ""}
      </p>
      <p className="text-white">個数: <strong>{qty}</strong></p>
      {qty > capacity
        ? <p className="text-red-400 mt-1">⚠️ キャパ超過 +{qty - capacity}個</p>
        : <p className="text-emerald-400 mt-1">✓ 余裕: {capacity - qty}個</p>}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════
// メインページ
// ════════════════════════════════════════════════════════════════════
export default function PopDashboard() {
  const [rows,       setRows]       = useState<OrderRow[] | null>(null);
  const [fileName,   setFileName]   = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // ── ファイル処理 ──────────────────────────────────────────────
  const processFile = useCallback(async (file: File) => {
    if (!file.name.toLowerCase().endsWith(".xlsx")) {
      setError(".xlsx ファイルを選択してください");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const buf    = await file.arrayBuffer();
      const parsed = parseExcel(buf);
      if (!parsed.length) throw new Error("データが見つかりませんでした");
      setRows(parsed);
      setFileName(file.name);
    } catch (e) {
      setError(e instanceof Error ? e.message : "解析に失敗しました");
    } finally {
      setLoading(false);
    }
  }, []);

  const onDragOver  = useCallback((e: React.DragEvent) => { e.preventDefault(); setIsDragging(true);  }, []);
  const onDragLeave = useCallback((e: React.DragEvent) => { e.preventDefault(); setIsDragging(false); }, []);
  const onDrop      = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setIsDragging(false);
    const f = e.dataTransfer.files?.[0];
    if (f) processFile(f);
  }, [processFile]);

  // ── 内製データのみ抽出 ────────────────────────────────────────
  const naisei = useMemo(
    () => (rows ?? []).filter(r => r.ショップ用メモ欄.includes("内製")),
    [rows]
  );

  // ① 1日あたり平均処理能力（完了済み内製データから）
  const capacityData = useMemo(() => {
    const done    = naisei.filter(r => r.完了日時);
    const dayMap  = new Map<string, number>();
    for (const r of done) {
      const key = r.完了日時!.slice(0, 10);
      dayMap.set(key, (dayMap.get(key) ?? 0) + r.個数);
    }
    if (!dayMap.size) return { value: 0, days: 0, total: 0 };
    const total = Array.from(dayMap.values()).reduce((a, b) => a + b, 0);
    return { value: Math.round(total / dayMap.size), days: dayMap.size, total };
  }, [naisei]);

  const capacity      = capacityData.value;
  const capacityDays  = capacityData.days;
  const capacityTotal = capacityData.total;

  // ② 納期別の未完了タスク量
  const chartData = useMemo(() => {
    const pending = naisei.filter(r => !r.完了日時 && r.納期目安);
    const map = new Map<string, number>();
    for (const r of pending) {
      const iso = r.納期目安!.slice(0, 10);
      const key = iso < todayISO ? todayISO : iso;  // 遅延分は当日に集約
      map.set(key, (map.get(key) ?? 0) + r.個数);
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([iso, qty]) => ({
        label:   iso.slice(5).replace("-", "/"),  // "MM/DD"
        qty,
        isToday: iso === todayISO,
        isOver:  capacity > 0 && qty > capacity,
      }));
  }, [naisei, capacity]);

  // タスクリスト（未完了・納期昇順）
  const taskList = useMemo(() =>
    naisei
      .filter(r => !r.完了日時 && r.納期目安)
      .sort((a, b) => (a.納期目安 ?? "").localeCompare(b.納期目安 ?? "")),
    [naisei]
  );

  const totalPendingQty = useMemo(
    () => taskList.reduce((s, r) => s + r.個数, 0),
    [taskList]
  );

  // ── 外注データ ───────────────────────────────────────────────
  const gaichuu = useMemo(
    () => (rows ?? []).filter(r => r.ショップ用メモ欄.includes("DAI")),
    [rows]
  );

  const gaichuuChartData = useMemo(() => {
    const pending = gaichuu.filter(r => !r.完了日時 && r.納期目安);
    const map = new Map<string, number>();
    for (const r of pending) {
      const iso = r.納期目安!.slice(0, 10);
      const key = iso < todayISO ? todayISO : iso;
      map.set(key, (map.get(key) ?? 0) + r.個数);
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([iso, qty]) => ({ label: iso.slice(5).replace("-", "/"), qty, isToday: iso === todayISO }));
  }, [gaichuu]);

  const gaichuuPending = useMemo(
    () => gaichuu.filter(r => !r.完了日時 && r.納期目安),
    [gaichuu]
  );
  const gaichuuTotalQty = gaichuuPending.reduce((s, r) => s + r.個数, 0);
  const gaichuuOverdue  = gaichuuPending.filter(r => {
    const d = diffDays(r.納期目安); return d !== null && d < 0;
  }).length;

  // ════════════════════════════════════════════════════════════════
  // アップロード画面
  // ════════════════════════════════════════════════════════════════
  if (!rows) {
    return (
      <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center p-8">
        <h1 className="text-3xl font-bold text-white mb-2">📋 POP進捗管理ダッシュボード</h1>
        <p className="text-gray-400 mb-10">内製チームの負荷状況を可視化します</p>

        <div
          className={`w-full max-w-lg border-2 border-dashed rounded-2xl p-16 text-center cursor-pointer transition-all
            ${isDragging
              ? "border-blue-400 bg-blue-950/40 scale-105"
              : "border-gray-700 bg-gray-900 hover:border-gray-500"}`}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
        >
          {loading ? (
            <div className="flex flex-col items-center gap-3">
              <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-gray-300 text-sm">解析中...</p>
            </div>
          ) : (
            <>
              <div className="text-5xl mb-4">{isDragging ? "📂" : "📊"}</div>
              <p className="text-white font-semibold text-lg mb-1">
                {isDragging ? "ドロップしてください" : "POPkanri.xlsx をドロップ"}
              </p>
              <p className="text-gray-500 text-sm mb-6">または</p>
              <span className="inline-block bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium px-6 py-2 rounded-lg transition-colors">
                ファイルを選択
              </span>
              <p className="text-gray-600 text-xs mt-4">.xlsx 形式のみ対応</p>
            </>
          )}
        </div>

        {error && (
          <p className="mt-5 text-red-400 text-sm bg-red-950/40 border border-red-800 rounded-lg px-4 py-2">
            ⚠️ {error}
          </p>
        )}

        <input
          ref={inputRef} type="file" accept=".xlsx" className="hidden"
          onChange={e => { const f = e.target.files?.[0]; if (f) processFile(f); e.target.value = ""; }}
        />
      </div>
    );
  }

  // ════════════════════════════════════════════════════════════════
  // ダッシュボード
  // ════════════════════════════════════════════════════════════════
  const overDays = chartData.filter(d => d.isOver).length;

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">

      {/* 印刷用スタイル */}
      <style>{`
        @media print {
          @page { size: A3 portrait; margin: 1.5cm; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          .no-print  { display: none !important; }
          .print-show { display: block !important; }

          /* フルwidth */
          .print-full { max-width: 100% !important; }

          /* mainの余白・セクション間隔を詰める */
          .print-main { padding-top: 6px !important; padding-bottom: 0 !important; }
          .print-main > * + * { margin-top: 10px !important; }

          /* KPIグリッドを常に4列 */
          .print-kpi-grid { grid-template-columns: repeat(4,1fr) !important; gap: 6px !important; }
          .print-kpi { padding: 5px 10px !important; border-radius: 6px !important; }
          .print-kpi-value { font-size: 1.4rem !important; line-height: 1.2 !important; }

          /* グラフ高さ制御 */
          .chart-height { height: 220px !important; }

          /* テーブル：小さく */
          .print-table { max-height: none !important; overflow: visible !important; }
          .print-table table { font-size: 9px !important; }
          .print-table th,
          .print-table td { padding: 2px 5px !important; line-height: 1.3 !important; }
          thead th { position: static !important; }
        }
        .chart-height    { height: 340px; }
        .chart-height-sm { height: 220px; }
        @media print { .chart-height-sm { height: 160px !important; } }
        .print-show { display: none; }
      `}</style>

      {/* ヘッダー */}
      <header className="bg-gray-900 border-b border-gray-800 px-6 py-4">
        <div className="max-w-5xl mx-auto print-full flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-xl font-bold text-white">📋 POP進捗管理ダッシュボード</h1>
            <p className="text-xs text-gray-500 mt-0.5">内製チーム専用 — {fileName}</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-white tabular-nums">
              {today.getFullYear()}/{_p(today.getMonth() + 1)}/{_p(today.getDate())}
            </p>
            <p className="text-xs text-gray-500 mt-0.5">データ更新日</p>
          </div>
          <div className="flex items-center gap-2 no-print">
            <button
              onClick={() => window.print()}
              className="text-sm text-blue-400 hover:text-blue-200 border border-blue-700 hover:border-blue-500 rounded px-3 py-1.5 transition-colors"
            >
              📄 PDFで保存
            </button>
            <button
              onClick={() => { setRows(null); setFileName(""); }}
              className="text-sm text-gray-400 hover:text-white border border-gray-700 rounded px-3 py-1.5 transition-colors"
            >
              ↩ ファイルを変更
            </button>
          </div>
        </div>
      </header>



      <main className="max-w-5xl mx-auto print-full px-6 py-8 space-y-10 print-main">

        {/* KPI */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 print-kpi-grid">
          <KpiCard
            label="未対応件数（内製）"
            value={`${taskList.length} 件`}
            sub="完了日時が空欄の注文"
          />
          <KpiCard
            label="未対応 総個数"
            value={`${totalPendingQty.toLocaleString()} 個`}
            sub="未完了の合計個数"
          />
          <KpiCard
            label="1日あたり処理能力"
            value={`${capacity} 個/日`}
            sub={`完了実績 ${capacityTotal}個 ÷ ${capacityDays}日`}
          />
          <KpiCard
            label="キャパ超過日"
            value={`${overDays} 日`}
            sub={overDays > 0 ? "⚠️ 要注意" : "✓ 問題なし"}
          />
        </div>

        {/* バーグラフ */}
        <section>
          <div className="flex items-baseline gap-3 mb-4">
            <h2 className="text-lg font-bold text-white">納期別 作業負荷</h2>
            <span className="text-xs text-gray-400">
              赤線 = 1日あたり処理能力（{capacity}個/日）
            </span>
            <span className="ml-auto text-xs flex gap-3">
              <span className="flex items-center gap-1">
                <span className="inline-block w-3 h-3 rounded-sm bg-blue-500" />通常
              </span>
              <span className="flex items-center gap-1">
                <span className="inline-block w-3 h-3 rounded-sm bg-orange-500" />やや高負荷
              </span>
              <span className="flex items-center gap-1">
                <span className="inline-block w-3 h-3 rounded-sm bg-red-500" />キャパ超過
              </span>
            </span>
          </div>

          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
            <div className="text-xs text-gray-500 mb-3 space-y-0.5">
              <p>※ 納期が本日（{todayLabel}）より前の遅延分はすべて本日のバーに合算しています。</p>
              <p>※ 赤破線（キャパ {capacity}個/日）は内製完了済みレコードを日別に集計した平均値です（合計 {capacityTotal}個 ÷ {capacityDays}日）。</p>
            </div>
            <div className="chart-height">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 24, right: 32, left: 0, bottom: 56 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "#9ca3af", fontSize: 11 }}
                  angle={-45}
                  textAnchor="end"
                  interval={0}
                  stroke="#4b5563"
                />
                <YAxis
                  tick={{ fill: "#9ca3af", fontSize: 11 }}
                  stroke="#4b5563"
                  label={{ value: "個数", angle: -90, position: "insideLeft", offset: 12, style: { fill: "#6b7280", fontSize: 12 } }}
                />
                <Tooltip content={<ChartTooltip capacity={capacity} />} cursor={{ fill: "rgba(255,255,255,0.04)" }} />

                {capacity > 0 && (
                  <ReferenceLine
                    y={capacity}
                    stroke="#ef4444"
                    strokeDasharray="6 3"
                    strokeWidth={2.5}
                    label={{
                      value: `キャパ ${capacity}個/日`,
                      fill: "#f87171",
                      fontSize: 12,
                      position: "insideTopRight",
                    }}
                  />
                )}

                <ReferenceLine
                  x={todayLabel}
                  stroke="#facc15"
                  strokeWidth={2}
                  strokeDasharray="4 2"
                  label={{ value: "本日", fill: "#fde047", fontSize: 11, position: "insideTopLeft" }}
                />

                <Bar dataKey="qty" name="注文個数" radius={[4, 4, 0, 0]} maxBarSize={48}>
                  {chartData.map((entry, i) => {
                    const ratio = capacity > 0 ? entry.qty / capacity : 0;
                    const fill  =
                      ratio > 1.5 ? "#ef4444"  // 赤：1.5倍超
                      : ratio > 1  ? "#f97316"  // オレンジ：超過
                      : "#3b82f6";              // 青：正常
                    return <Cell key={i} fill={fill} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* 外注セクション */}
        <section>
          <div className="flex items-baseline gap-3 mb-3">
            <h2 className="text-lg font-bold text-white">外注の状況</h2>
            <span className="text-xs text-gray-400">ショップ用メモ欄に「DAI」を含む注文</span>
          </div>

          {/* 外注 KPI */}
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="print-kpi bg-gray-900 border border-gray-700 rounded-xl px-5 py-3">
              <p className="text-xs text-gray-400 mb-1">未対応件数（外注）</p>
              <p className="print-kpi-value text-2xl font-bold text-amber-400">{gaichuuPending.length} 件</p>
            </div>
            <div className="print-kpi bg-gray-900 border border-gray-700 rounded-xl px-5 py-3">
              <p className="text-xs text-gray-400 mb-1">未対応 総個数</p>
              <p className="print-kpi-value text-2xl font-bold text-amber-400">{gaichuuTotalQty.toLocaleString()} 個</p>
            </div>
            <div className="print-kpi bg-gray-900 border border-gray-700 rounded-xl px-5 py-3">
              <p className="text-xs text-gray-400 mb-1">遅延件数</p>
              <p className={`print-kpi-value text-2xl font-bold ${gaichuuOverdue > 0 ? "text-red-400" : "text-emerald-400"}`}>
                {gaichuuOverdue} 件
              </p>
              <p className="text-xs text-gray-500 mt-0.5">{gaichuuOverdue > 0 ? "⚠️ 要確認" : "✓ 遅延なし"}</p>
            </div>
          </div>

          {/* 外注 バーグラフ */}
          {gaichuuChartData.length > 0 ? (
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
              <p className="text-xs text-gray-500 mb-2">
                ※ 納期が本日（{todayLabel}）より前の遅延分は本日のバーに合算しています。
              </p>
              <div className="chart-height-sm">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={gaichuuChartData} margin={{ top: 16, right: 24, left: 0, bottom: 48 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                    <XAxis dataKey="label" tick={{ fill: "#9ca3af", fontSize: 10 }} angle={-45} textAnchor="end" interval={0} stroke="#4b5563" />
                    <YAxis tick={{ fill: "#9ca3af", fontSize: 10 }} stroke="#4b5563"
                      label={{ value: "個数", angle: -90, position: "insideLeft", offset: 12, style: { fill: "#6b7280", fontSize: 11 } }} />
                    <Tooltip
                      contentStyle={{ backgroundColor: "#1f2937", border: "1px solid #374151", borderRadius: "8px", color: "#e5e7eb" }}
                      cursor={{ fill: "rgba(255,255,255,0.04)" }}
                    />
                    <ReferenceLine x={todayLabel} stroke="#facc15" strokeWidth={2} strokeDasharray="4 2"
                      label={{ value: "本日", fill: "#fde047", fontSize: 10, position: "insideTopLeft" }} />
                    <Bar dataKey="qty" name="注文個数" radius={[3, 3, 0, 0]} maxBarSize={40}>
                      {gaichuuChartData.map((entry, i) => (
                        <Cell key={i} fill={entry.isToday ? "#ef4444" : "#f59e0b"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-500 py-4 text-center">外注データがありません。</p>
          )}
        </section>

        {/* タスクリスト */}
        <section>
          <h2 className="text-lg font-bold text-white mb-4">
            未完了タスクリスト（内製 · 納期昇順）
            <span className="ml-3 text-sm font-normal text-gray-400">{taskList.length} 件</span>
          </h2>

          <div className="overflow-auto rounded-xl border border-gray-800 max-h-[520px] print-table">
            <table className="w-full text-sm">
              <thead className="bg-gray-800 sticky top-0 z-10">
                <tr>
                  {["状態", "納期目安", "受注日", "店舗名", "商品名", "個数"].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-gray-300 font-semibold whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {taskList.map((r, i) => {
                  const diff = diffDays(r.納期目安);
                  const isOverdue = diff !== null && diff < 0;
                  const isToday   = diff === 0;
                  const rowCls    = isOverdue
                    ? "bg-red-950/40 border-red-900/60"
                    : isToday
                    ? "bg-yellow-950/40 border-yellow-900/60"
                    : "bg-gray-900 border-gray-800";

                  let badge: React.ReactNode;
                  if (isOverdue)       badge = <span className="text-xs bg-red-500 text-white rounded px-1.5 py-0.5 font-bold">遅延 {Math.abs(diff!)}日</span>;
                  else if (isToday)    badge = <span className="text-xs bg-yellow-500 text-gray-900 rounded px-1.5 py-0.5 font-bold">本日</span>;
                  else if (diff !== null && diff <= 3) badge = <span className="text-xs bg-orange-500 text-white rounded px-1.5 py-0.5 font-bold">{diff}日後</span>;
                  else                 badge = <span className="text-xs text-gray-500">{diff !== null ? `${diff}日後` : "-"}</span>;

                  return (
                    <tr key={i} className={`border-t ${rowCls}`}>
                      <td className="px-4 py-2.5 whitespace-nowrap">{badge}</td>
                      <td className="px-4 py-2.5 whitespace-nowrap text-gray-200">{fmtDate(r.納期目安)}</td>
                      <td className="px-4 py-2.5 whitespace-nowrap text-gray-400">{fmtDate(r.受注日)}</td>
                      <td className="px-4 py-2.5 text-gray-300 max-w-[160px] truncate">{r.店舗名}</td>
                      <td className="px-4 py-2.5 text-gray-300 max-w-[240px] truncate">{r.商品名}</td>
                      <td className="px-4 py-2.5 text-right text-gray-200 font-medium">{r.個数}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

      </main>
    </div>
  );
}
