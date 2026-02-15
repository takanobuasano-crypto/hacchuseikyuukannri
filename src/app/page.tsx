"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import type { Player, PlayerFilters, CacheStatus, LeagueDivision } from "@/lib/jleague/types";
import { filterPlayers, deriveFilterOptions, EMPTY_FILTERS } from "@/lib/jleague/filters";
import SyncButton from "@/components/jleague/SyncButton";
import SearchFilters from "@/components/jleague/SearchFilters";
import PlayerCard from "@/components/jleague/PlayerCard";
import LeagueStats from "@/components/jleague/LeagueStats";

const PAGE_SIZE = 30;

export default function JLeaguePage() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [status, setStatus] = useState<CacheStatus | null>(null);
  const [filters, setFilters] = useState<PlayerFilters>(EMPTY_FILTERS);
  const [syncing, setSyncing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [failedTeams, setFailedTeams] = useState<{ name: string; league: string }[]>([]);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/jleague/status");
      if (res.ok) {
        setStatus(await res.json());
      }
    } catch {
      // status fetch is optional
    }
  }, []);

  const fetchPlayers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/jleague/players");
      if (res.ok) {
        const data = await res.json();
        setPlayers(data.players ?? []);
      } else if (res.status === 404) {
        setPlayers([]);
      } else {
        setError("選手データの取得に失敗しました");
      }
    } catch {
      setError("サーバーに接続できませんでした");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStatus();
    fetchPlayers();
  }, [fetchStatus, fetchPlayers]);

  const handleSync = async (leagues?: string) => {
    setSyncing(true);
    setError(null);
    setFailedTeams([]);
    try {
      const res = await fetch("/api/jleague/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leagues }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error ?? data?.message ?? "同期に失敗しました");
        if (data?.failedTeams) setFailedTeams(data.failedTeams);
        return;
      }
      if (data?.failedTeams?.length > 0) {
        setFailedTeams(data.failedTeams);
      }
      await fetchPlayers();
      await fetchStatus();
    } catch {
      setError("同期中にエラーが発生しました");
    } finally {
      setSyncing(false);
    }
  };

  const filtered = useMemo(() => filterPlayers(players, filters), [players, filters]);
  const filterOptions = useMemo(() => deriveFilterOptions(players), [players]);

  const leagueBreakdown = useMemo(() => {
    const breakdown: Record<LeagueDivision, number> = { J1: 0, J2: 0, J3: 0 };
    for (const p of filtered) {
      breakdown[p.league]++;
    }
    return breakdown;
  }, [filtered]);

  const visible = useMemo(() => filtered.slice(0, visibleCount), [filtered, visibleCount]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [filters]);

  const handleShowMore = () => {
    setVisibleCount((prev) => prev + PAGE_SIZE);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50">
      <div className="max-w-7xl mx-auto px-4 py-6 space-y-4">
        {/* Header */}
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900">Jリーグ 選手データベース</h1>
        </div>

        {/* Sync */}
        <SyncButton status={status} syncing={syncing} onSync={handleSync} />

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-sm">
            {error}
          </div>
        )}

        {/* Failed teams warning */}
        {failedTeams.length > 0 && !error && (
          <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-3 text-sm">
            <p className="font-medium mb-1">一部のチームの取得に失敗しました（{failedTeams.length}チーム）:</p>
            <p className="text-amber-600">
              {failedTeams.map((t) => `${t.name}(${t.league})`).join("、")}
            </p>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <svg className="animate-spin w-8 h-8 text-emerald-600" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          </div>
        ) : players.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <p className="text-lg mb-2">選手データがありません</p>
            <p className="text-sm">上の「全リーグ同期」ボタンでデータを取得してください。</p>
          </div>
        ) : (
          <>
            {/* Filters */}
            <SearchFilters filters={filters} options={filterOptions} onChange={setFilters} />

            {/* Stats */}
            <LeagueStats total={players.length} filtered={filtered.length} leagueBreakdown={leagueBreakdown} />

            {/* Player Grid */}
            {filtered.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <p>条件に一致する選手が見つかりません</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {visible.map((player) => (
                    <PlayerCard key={player.id} player={player} />
                  ))}
                </div>

                {visibleCount < filtered.length && (
                  <div className="flex justify-center pt-4">
                    <button
                      onClick={handleShowMore}
                      className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-sm font-medium"
                    >
                      もっと表示（残り {filtered.length - visibleCount}人）
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
