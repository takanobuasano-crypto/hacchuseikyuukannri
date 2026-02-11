"use client";

import type { LeagueDivision } from "@/lib/jleague/types";
import { LEAGUE_NAMES } from "@/lib/jleague/constants";

type Props = {
  total: number;
  filtered: number;
  leagueBreakdown: Record<LeagueDivision, number>;
};

export default function LeagueStats({ total, filtered, leagueBreakdown }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <span className="font-semibold text-gray-800">
        {filtered === total
          ? `${total}人`
          : `${filtered}人 / ${total}人`}
      </span>
      <div className="flex gap-2">
        {(Object.entries(leagueBreakdown) as [LeagueDivision, number][]).map(([league, count]) =>
          count > 0 ? (
            <span
              key={league}
              className="px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800"
            >
              {LEAGUE_NAMES[league]}: {count}
            </span>
          ) : null
        )}
      </div>
    </div>
  );
}
