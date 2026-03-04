"use client";

import { useEffect, useState } from "react";
import type { Player, SeasonStatRow } from "@/lib/jleague/types";
import { POSITION_COLORS, POSITION_LABELS } from "@/lib/jleague/constants";

type PlayerDetail = {
  previousTeams: string[] | null;
  seasonStats: SeasonStatRow[] | null;
};

type Props = {
  player: Player;
  onClose: () => void;
};

export default function PlayerModal({ player, onClose }: Props) {
  const [detail, setDetail] = useState<PlayerDetail | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (player.id <= 0) return;
    setLoading(true);
    fetch(`/api/jleague/player?id=${player.id}`)
      .then((r) => r.json())
      .then((data) => setDetail(data))
      .catch(() => setDetail(null))
      .finally(() => setLoading(false));
  }, [player.id]);

  const handleBackdrop = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  // Collect all competition names present across all rows
  const competitions = detail?.seasonStats?.length
    ? Array.from(
        new Set(
          detail.seasonStats.flatMap((r) =>
            r.stats.filter((s) => s.appearances !== null || s.goals !== null).map((s) => s.competition)
          )
        )
      )
    : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={handleBackdrop}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center gap-4 p-5 border-b border-gray-100 sticky top-0 bg-white z-10">
          <img
            src={player.photo}
            alt={player.name}
            className="w-20 h-20 rounded-full object-cover bg-gray-100 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              {player.number !== null && (
                <span className="text-2xl font-bold text-emerald-700">#{player.number}</span>
              )}
              <h2 className="text-xl font-bold text-gray-900">{player.name}</h2>
            </div>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              {player.position && (
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${POSITION_COLORS[player.position]}`}>
                  {POSITION_LABELS[player.position]}
                </span>
              )}
              <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                {player.league}
              </span>
            </div>
            <p className="text-sm text-gray-600 mt-1">{player.teamName}</p>
          </div>
          <button
            onClick={onClose}
            className="shrink-0 text-gray-400 hover:text-gray-600 transition-colors p-1"
            aria-label="閉じる"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* プロフィール */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
            {player.nationality && (
              <div><p className="text-gray-400 text-xs">国籍</p><p className="font-medium">{player.nationality}</p></div>
            )}
            {player.age !== null && (
              <div><p className="text-gray-400 text-xs">年齢</p><p className="font-medium">{player.age}歳</p></div>
            )}
            {player.birthDate && (
              <div><p className="text-gray-400 text-xs">生年月日</p><p className="font-medium">{player.birthDate}</p></div>
            )}
            {player.height !== null && (
              <div><p className="text-gray-400 text-xs">身長</p><p className="font-medium">{player.height}cm</p></div>
            )}
            {player.weight !== null && (
              <div><p className="text-gray-400 text-xs">体重</p><p className="font-medium">{player.weight}kg</p></div>
            )}
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-8 gap-2 text-sm text-gray-400">
              <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              戦績を取得中...
            </div>
          ) : (
            <>
              {/* 大会別通算戦績 */}
              {detail?.seasonStats && detail.seasonStats.length > 0 && competitions.length > 0 ? (
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">大会別通算戦績</p>
                  <div className="overflow-x-auto rounded-xl border border-gray-100">
                    <table className="w-full text-sm text-center">
                      <thead>
                        <tr className="bg-gray-50 text-gray-500 text-xs">
                          <th className="px-3 py-2 text-left font-medium sticky left-0 bg-gray-50">シーズン</th>
                          <th className="px-3 py-2 text-left font-medium">チーム</th>
                          {competitions.map((c) => (
                            <th key={c} colSpan={2} className="px-3 py-2 font-medium border-l border-gray-200">
                              {c}
                            </th>
                          ))}
                        </tr>
                        <tr className="bg-gray-50 text-gray-400 text-xs border-b border-gray-100">
                          <th className="sticky left-0 bg-gray-50" />
                          <th />
                          {competitions.map((c) => (
                            <>
                              <th key={`${c}-a`} className="px-2 py-1 border-l border-gray-200 font-normal">出場</th>
                              <th key={`${c}-g`} className="px-2 py-1 font-normal">得点</th>
                            </>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {detail.seasonStats.map((row, i) => (
                          <tr key={i} className="border-t border-gray-50 hover:bg-emerald-50/30 transition-colors">
                            <td className="px-3 py-2 font-medium text-gray-700 text-left sticky left-0 bg-white">
                              {row.season}
                            </td>
                            <td className="px-3 py-2 text-gray-600 text-left whitespace-nowrap">{row.team}</td>
                            {competitions.map((c) => {
                              const s = row.stats.find((x) => x.competition === c);
                              return (
                                <>
                                  <td key={`${c}-a`} className="px-2 py-2 border-l border-gray-100 text-gray-700">
                                    {s?.appearances ?? "-"}
                                  </td>
                                  <td key={`${c}-g`} className={`px-2 py-2 ${s?.goals ? "font-semibold text-emerald-700" : "text-gray-700"}`}>
                                    {s?.goals ?? "-"}
                                  </td>
                                </>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : detail && (
                <p className="text-sm text-gray-400 text-center py-4">戦績データなし</p>
              )}

              {/* 経歴 */}
              {detail?.previousTeams && detail.previousTeams.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">経歴</p>
                  <p className="text-sm text-gray-700 leading-relaxed">
                    {detail.previousTeams.join(" → ")}
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
