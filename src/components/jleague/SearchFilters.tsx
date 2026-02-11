"use client";

import type { PlayerFilters, FilterOptions, LeagueDivision } from "@/lib/jleague/types";
import { LEAGUE_NAMES, POSITION_LABELS } from "@/lib/jleague/constants";
import { EMPTY_FILTERS } from "@/lib/jleague/filters";

type Props = {
  filters: PlayerFilters;
  options: FilterOptions;
  onChange: (filters: PlayerFilters) => void;
};

export default function SearchFilters({ filters, options, onChange }: Props) {
  const update = (key: keyof PlayerFilters, value: string) => {
    const next = { ...filters, [key]: value };
    if (key === "league") {
      next.team = "";
    }
    onChange(next);
  };

  const teamsForLeague = filters.league
    ? options.teams.filter((t) => t.league === filters.league)
    : options.teams;

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 shadow-md space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-800">検索・フィルタ</h2>
        <button
          onClick={() => onChange(EMPTY_FILTERS)}
          className="text-sm text-emerald-600 hover:text-emerald-800 transition-colors"
        >
          リセット
        </button>
      </div>

      {/* 名前検索 */}
      <div>
        <input
          type="text"
          placeholder="選手名で検索..."
          value={filters.search}
          onChange={(e) => update("search", e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {/* リーグ */}
        <select
          value={filters.league}
          onChange={(e) => update("league", e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="">全リーグ</option>
          {(Object.entries(LEAGUE_NAMES) as [LeagueDivision, string][]).map(([key, name]) => (
            <option key={key} value={key}>{name}</option>
          ))}
        </select>

        {/* クラブ */}
        <select
          value={filters.team}
          onChange={(e) => update("team", e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="">全クラブ</option>
          {teamsForLeague.map((t) => (
            <option key={t.id} value={t.name}>{t.name}</option>
          ))}
        </select>

        {/* ポジション */}
        <select
          value={filters.position}
          onChange={(e) => update("position", e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="">全ポジション</option>
          {options.positions.map((pos) => (
            <option key={pos} value={pos}>{POSITION_LABELS[pos]}</option>
          ))}
        </select>

        {/* 国籍 */}
        <select
          value={filters.nationality}
          onChange={(e) => update("nationality", e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="">全国籍</option>
          {options.nationalities.map((n) => (
            <option key={n} value={n}>{n}</option>
          ))}
        </select>

        {/* 背番号 */}
        <input
          type="number"
          placeholder="背番号"
          value={filters.number}
          onChange={(e) => update("number", e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
          min="1"
          max="99"
        />
      </div>

      {/* 範囲フィルタ */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs text-gray-500 mb-1">年齢</label>
          <div className="flex gap-1 items-center">
            <input
              type="number"
              placeholder="最小"
              value={filters.ageMin}
              onChange={(e) => update("ageMin", e.target.value)}
              className="w-full px-2 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              min="15"
              max="50"
            />
            <span className="text-gray-400">〜</span>
            <input
              type="number"
              placeholder="最大"
              value={filters.ageMax}
              onChange={(e) => update("ageMax", e.target.value)}
              className="w-full px-2 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              min="15"
              max="50"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">身長 (cm)</label>
          <div className="flex gap-1 items-center">
            <input
              type="number"
              placeholder="最小"
              value={filters.heightMin}
              onChange={(e) => update("heightMin", e.target.value)}
              className="w-full px-2 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              min="150"
              max="210"
            />
            <span className="text-gray-400">〜</span>
            <input
              type="number"
              placeholder="最大"
              value={filters.heightMax}
              onChange={(e) => update("heightMax", e.target.value)}
              className="w-full px-2 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              min="150"
              max="210"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">体重 (kg)</label>
          <div className="flex gap-1 items-center">
            <input
              type="number"
              placeholder="最小"
              value={filters.weightMin}
              onChange={(e) => update("weightMin", e.target.value)}
              className="w-full px-2 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              min="50"
              max="110"
            />
            <span className="text-gray-400">〜</span>
            <input
              type="number"
              placeholder="最大"
              value={filters.weightMax}
              onChange={(e) => update("weightMax", e.target.value)}
              className="w-full px-2 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              min="50"
              max="110"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
