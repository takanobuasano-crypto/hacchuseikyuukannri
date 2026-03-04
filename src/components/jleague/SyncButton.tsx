"use client";

import { useState } from "react";
import type { CacheStatus } from "@/lib/jleague/types";
import { TEAMS } from "@/lib/jleague/constants";

type Props = {
  status: CacheStatus | null;
  syncing: boolean;
  onSync: (leagues?: string, teamIds?: number[]) => void;
};

export default function SyncButton({ status, syncing, onSync }: Props) {
  const [selectedTeam, setSelectedTeam] = useState<string>("");

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleString("ja-JP", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleTeamSync = () => {
    if (!selectedTeam) return;
    const team = TEAMS.find((t) => String(t.id) === selectedTeam);
    if (team) {
      onSync(team.league, [team.id]);
    }
  };

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 shadow-md">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex-1">
          {status?.exists ? (
            <div className="text-sm text-gray-600">
              <span className="font-medium text-gray-800">{status.playerCount}人</span>の選手データ
              <span className="mx-1">|</span>
              最終更新: {formatDate(status.lastUpdated!)}
              {status.ageMinutes !== null && (
                <span className="text-gray-400 ml-1">
                  ({status.ageMinutes < 60
                    ? `${status.ageMinutes}分前`
                    : status.ageMinutes < 1440
                      ? `${Math.floor(status.ageMinutes / 60)}時間前`
                      : `${Math.floor(status.ageMinutes / 1440)}日前`})
                </span>
              )}
            </div>
          ) : (
            <div className="text-sm text-gray-500">
              データがありません。クラブを選んで同期するか、リーグ単位で同期してください。
            </div>
          )}
        </div>

        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => onSync("J1,J2,J3")}
            disabled={syncing}
            className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium flex items-center gap-2"
          >
            {syncing && (
              <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            )}
            {syncing ? "同期中..." : "全リーグ同期"}
          </button>
          <button
            onClick={() => onSync("J1")}
            disabled={syncing}
            className="px-3 py-2 bg-white border border-emerald-300 text-emerald-700 rounded-lg hover:bg-emerald-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
          >
            J1のみ
          </button>
          <button
            onClick={() => onSync("J2")}
            disabled={syncing}
            className="px-3 py-2 bg-white border border-emerald-300 text-emerald-700 rounded-lg hover:bg-emerald-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
          >
            J2のみ
          </button>
          <button
            onClick={() => onSync("J3")}
            disabled={syncing}
            className="px-3 py-2 bg-white border border-emerald-300 text-emerald-700 rounded-lg hover:bg-emerald-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
          >
            J3のみ
          </button>
        </div>
      </div>

      {/* Team-level sync */}
      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100">
        <select
          value={selectedTeam}
          onChange={(e) => setSelectedTeam(e.target.value)}
          disabled={syncing}
          className="flex-1 text-sm border border-gray-300 rounded-lg px-3 py-2 bg-white disabled:opacity-50"
        >
          <option value="">クラブを選択...</option>
          {(["J1", "J2", "J3"] as const).map((league) => (
            <optgroup key={league} label={league}>
              {TEAMS.filter((t) => t.league === league).map((team) => (
                <option key={team.id} value={String(team.id)}>
                  {team.fullName}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <button
          onClick={handleTeamSync}
          disabled={syncing || !selectedTeam}
          className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium whitespace-nowrap"
        >
          このクラブを同期
        </button>
      </div>

      {syncing && (
        <p className="text-xs text-amber-600 mt-2">
          Jリーグ公式サイトからデータを取得中です。全リーグ同期の場合は数分かかることがあります。
        </p>
      )}
    </div>
  );
}
