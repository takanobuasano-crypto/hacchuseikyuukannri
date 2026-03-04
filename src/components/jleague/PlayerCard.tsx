"use client";

import type { Player } from "@/lib/jleague/types";
import { POSITION_COLORS, POSITION_LABELS } from "@/lib/jleague/constants";

export default function PlayerCard({ player, onClick }: { player: Player; onClick?: () => void }) {
  return (
    <div
      className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow overflow-hidden cursor-pointer"
      onClick={onClick}
    >
      <div className="flex items-center gap-3 p-4">
        <img
          src={player.photo}
          alt={player.name}
          loading="lazy"
          className="w-16 h-16 rounded-full object-cover bg-gray-100 shrink-0"
        />
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            {player.number !== null && (
              <span className="text-2xl font-bold text-emerald-700">#{player.number}</span>
            )}
            <h3 className="text-lg font-semibold text-gray-900 truncate">{player.name}</h3>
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
        </div>
      </div>

      <div className="px-4 pb-3">
        <div className="flex items-center gap-2 mb-2">
          {player.teamEmblemClass ? (
            <span className={`embS ${player.teamEmblemClass} shrink-0`} />
          ) : (
            <span className="w-5 h-5 bg-gray-200 rounded shrink-0" />
          )}
          <span className="text-sm text-gray-700 truncate">{player.teamName}</span>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm text-gray-600">
          {player.nationality && (
            <div><span className="text-gray-400">国籍:</span> {player.nationality}</div>
          )}
          {player.age !== null && (
            <div><span className="text-gray-400">年齢:</span> {player.age}歳</div>
          )}
          {player.height !== null && (
            <div><span className="text-gray-400">身長:</span> {player.height}cm</div>
          )}
          {player.weight !== null && (
            <div><span className="text-gray-400">体重:</span> {player.weight}kg</div>
          )}
        </div>

        {player.previousTeams && player.previousTeams.length > 0 && (
          <div className="mt-2 pt-2 border-t border-gray-100">
            <p className="text-xs text-gray-400 mb-1">経歴</p>
            <p className="text-xs text-gray-600 leading-relaxed">
              {player.previousTeams.join(" → ")}
            </p>
          </div>
        )}

        {(player.appearances !== null || player.goals !== null || player.assists !== null) && (
          <div className="mt-2 pt-2 border-t border-gray-100">
            <p className="text-xs text-gray-400 mb-1">
              {player.season && `${player.season}年 `}{player.league}リーグ
            </p>
            <div className="flex gap-3 text-xs text-gray-500">
              {player.appearances !== null && <span>出場 {player.appearances}</span>}
              {player.goals !== null && <span>得点 {player.goals}</span>}
              {player.assists !== null && <span>アシスト {player.assists}</span>}
              {player.yellowCards !== null && player.yellowCards > 0 && (
                <span className="text-yellow-600">警告 {player.yellowCards}</span>
              )}
              {player.redCards !== null && player.redCards > 0 && (
                <span className="text-red-600">退場 {player.redCards}</span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
