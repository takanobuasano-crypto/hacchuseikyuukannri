"use client";

import { useState, useEffect, useCallback, useMemo, type JSX } from "react";
import Link from "next/link";

type DiaryEntry = {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
};

const STORAGE_KEY = "diary-entries";

// 日付ヘルパー関数
const formatDateKey = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatDisplayDate = (date: Date): string => {
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
};

const getDaysInMonth = (year: number, month: number): number => {
  return new Date(year, month + 1, 0).getDate();
};

const getFirstDayOfMonth = (year: number, month: number): number => {
  return new Date(year, month, 1).getDay();
};

const isSameDay = (date1: Date, date2: Date): boolean => {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
};

const isToday = (date: Date): boolean => {
  return isSameDay(date, new Date());
};

// LocalStorageからの初期値読み込み
const loadInitialEntries = (): DiaryEntry[] => {
  if (typeof window === "undefined") return [];
  const savedEntries = localStorage.getItem(STORAGE_KEY);
  return savedEntries ? JSON.parse(savedEntries) : [];
};

export default function CalendarDiary() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [entries, setEntries] = useState<DiaryEntry[]>(loadInitialEntries);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  // LocalStorageに保存
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }, [entries]);

  // 選択日の日記を取得
  const getEntryForDate = useCallback(
    (date: Date): DiaryEntry | undefined => {
      const dateKey = formatDateKey(date);
      return entries.find((entry) => entry.date === dateKey);
    },
    [entries]
  );

  // 現在選択されている日の日記
  const currentEntry = useMemo(
    () => getEntryForDate(selectedDate),
    [selectedDate, getEntryForDate]
  );

  // 日付選択ハンドラ（フォームも同時に更新）
  const handleSelectDate = useCallback(
    (date: Date) => {
      setSelectedDate(date);
      const entry = entries.find((e) => e.date === formatDateKey(date));
      if (entry) {
        setTitle(entry.title);
        setContent(entry.content);
      } else {
        setTitle("");
        setContent("");
      }
    },
    [entries]
  );

  // 日記を保存
  const saveEntry = () => {
    const dateKey = formatDateKey(selectedDate);
    const existingEntry = entries.find((e) => e.date === dateKey);
    const now = new Date().toISOString();

    if (existingEntry) {
      setEntries((prev) =>
        prev.map((e) =>
          e.date === dateKey ? { ...e, title, content, updatedAt: now } : e
        )
      );
    } else {
      const newEntry: DiaryEntry = {
        id: Date.now().toString(),
        date: dateKey,
        title,
        content,
        createdAt: now,
        updatedAt: now,
      };
      setEntries((prev) => [...prev, newEntry]);
    }
  };

  // 日記を削除
  const deleteEntry = () => {
    const dateKey = formatDateKey(selectedDate);
    setEntries((prev) => prev.filter((e) => e.date !== dateKey));
    setTitle("");
    setContent("");
  };

  // 月移動
  const goToPreviousMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1)
    );
  };

  const goToNextMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1)
    );
  };

  const goToToday = () => {
    const today = new Date();
    setCurrentDate(today);
    handleSelectDate(today);
  };

  // カレンダーのセルを生成
  const renderCalendarCells = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);

    const cells: JSX.Element[] = [];

    // 空白セル（前月分）
    for (let i = 0; i < firstDay; i++) {
      cells.push(<div key={`empty-${i}`} className="h-11 sm:h-12" />);
    }

    // 日付セル
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const dateKey = formatDateKey(date);
      const hasEntry = entries.some((e) => e.date === dateKey);
      const isSelected = isSameDay(date, selectedDate);
      const isTodayDate = isToday(date);

      cells.push(
        <button
          key={day}
          type="button"
          onClick={() => handleSelectDate(date)}
          className={`group relative flex h-11 sm:h-12 items-center justify-center rounded-xl text-sm font-medium transition-all duration-200
            ${
              isSelected
                ? "bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white shadow-lg shadow-violet-500/30 scale-105"
                : isTodayDate
                  ? "bg-violet-100 text-violet-700 hover:bg-violet-200 hover:scale-105"
                  : "text-slate-600 hover:bg-white/60 hover:shadow-md hover:scale-105"
            }
          `}
        >
          {day}
          {hasEntry && (
            <span
              className={`absolute bottom-1.5 h-1.5 w-1.5 rounded-full transition-all ${
                isSelected ? "bg-white" : "bg-gradient-to-r from-violet-500 to-fuchsia-500"
              }`}
            />
          )}
        </button>
      );
    }

    return cells;
  };

  const hasContent = title.trim() || content.trim();

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-violet-100 via-fuchsia-50 to-cyan-100">
      {/* ヘッダー */}
      <header className="shrink-0 backdrop-blur-xl bg-white/70 border-b border-white/20 px-4 py-5 shadow-lg shadow-violet-500/5">
        <div className="mx-auto max-w-5xl flex items-center justify-between">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 bg-clip-text text-transparent tracking-wide">
            真奈美の日記
          </h1>
          <Link
            href="/sun-weather"
            className="rounded-full bg-gradient-to-r from-amber-400 to-orange-400 px-4 py-2 text-sm font-semibold text-white shadow-md transition-all hover:shadow-lg hover:scale-105"
          >
            天気を見る
          </Link>
        </div>
      </header>

      {/* メインコンテンツ */}
      <main className="flex-1 overflow-y-auto px-4 py-8">
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-col gap-6 lg:flex-row">
            {/* カレンダー部分 */}
            <div className="w-full lg:w-1/2">
              <div className="rounded-2xl backdrop-blur-xl bg-white/60 p-5 sm:p-6 shadow-xl shadow-violet-500/10 border border-white/40">
                {/* 月ナビゲーション */}
                <div className="mb-5 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={goToPreviousMonth}
                    className="rounded-xl p-2.5 text-violet-600 transition-all hover:bg-violet-100 hover:shadow-md active:scale-95"
                    aria-label="前月"
                  >
                    <svg
                      className="h-5 w-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2.5}
                        d="M15 19l-7-7 7-7"
                      />
                    </svg>
                  </button>
                  <div className="flex items-center gap-3">
                    <h2 className="text-xl font-bold text-slate-700">
                      {currentDate.getFullYear()}年{currentDate.getMonth() + 1}月
                    </h2>
                    <button
                      type="button"
                      onClick={goToToday}
                      className="rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-4 py-1.5 text-xs font-semibold text-white shadow-md shadow-violet-500/30 transition-all hover:shadow-lg hover:scale-105 active:scale-95"
                    >
                      今日
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={goToNextMonth}
                    className="rounded-xl p-2.5 text-violet-600 transition-all hover:bg-violet-100 hover:shadow-md active:scale-95"
                    aria-label="次月"
                  >
                    <svg
                      className="h-5 w-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2.5}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </button>
                </div>

                {/* 曜日ヘッダー */}
                <div className="mb-3 grid grid-cols-7 gap-1">
                  {["日", "月", "火", "水", "木", "金", "土"].map(
                    (day, index) => (
                      <div
                        key={day}
                        className={`text-center text-xs font-bold tracking-wider ${
                          index === 0
                            ? "text-rose-400"
                            : index === 6
                              ? "text-sky-400"
                              : "text-slate-400"
                        }`}
                      >
                        {day}
                      </div>
                    )
                  )}
                </div>

                {/* カレンダーグリッド */}
                <div className="grid grid-cols-7 gap-1.5">
                  {renderCalendarCells()}
                </div>
              </div>
            </div>

            {/* 日記エディタ部分 */}
            <div className="w-full lg:w-1/2">
              <div className="rounded-2xl backdrop-blur-xl bg-white/60 p-5 sm:p-6 shadow-xl shadow-violet-500/10 border border-white/40">
                {/* 選択日表示 */}
                <div className="mb-5 flex items-center justify-between">
                  <h3 className="text-xl font-bold text-slate-700">
                    {formatDisplayDate(selectedDate)}
                  </h3>
                  {currentEntry && (
                    <span className="rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 px-4 py-1.5 text-xs font-semibold text-white shadow-md">
                      記録あり
                    </span>
                  )}
                </div>

                {/* タイトル入力 */}
                <div className="mb-4">
                  <label
                    htmlFor="diary-title"
                    className="mb-2 block text-sm font-semibold text-slate-500"
                  >
                    タイトル
                  </label>
                  <input
                    id="diary-title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="今日のタイトル"
                    className="w-full rounded-xl border-0 bg-white/80 px-4 py-3.5 text-slate-700 placeholder-slate-400 shadow-inner outline-none ring-2 ring-transparent transition-all focus:bg-white focus:ring-violet-400 focus:shadow-lg"
                  />
                </div>

                {/* 本文入力 */}
                <div className="mb-5">
                  <label
                    htmlFor="diary-content"
                    className="mb-2 block text-sm font-semibold text-slate-500"
                  >
                    本文
                  </label>
                  <textarea
                    id="diary-content"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="今日の出来事を書こう..."
                    rows={8}
                    className="w-full resize-none rounded-xl border-0 bg-white/80 px-4 py-3.5 text-slate-700 placeholder-slate-400 shadow-inner outline-none ring-2 ring-transparent transition-all focus:bg-white focus:ring-violet-400 focus:shadow-lg"
                  />
                </div>

                {/* 操作ボタン */}
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={saveEntry}
                    disabled={!hasContent}
                    className="flex-1 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 py-3.5 font-bold text-white shadow-lg shadow-violet-500/30 transition-all hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 disabled:hover:scale-100 disabled:shadow-none"
                  >
                    保存
                  </button>
                  <button
                    type="button"
                    onClick={deleteEntry}
                    disabled={!currentEntry}
                    className="rounded-xl bg-gradient-to-r from-rose-100 to-pink-100 px-5 py-3.5 font-bold text-rose-500 shadow-md transition-all hover:from-rose-200 hover:to-pink-200 hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 disabled:hover:scale-100 disabled:shadow-none"
                  >
                    削除
                  </button>
                </div>

                {/* 更新日時 */}
                {currentEntry && (
                  <p className="mt-5 text-center text-xs font-medium text-slate-400">
                    最終更新:{" "}
                    {new Date(currentEntry.updatedAt).toLocaleString("ja-JP")}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
