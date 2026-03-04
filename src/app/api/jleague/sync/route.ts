import { NextRequest, NextResponse } from "next/server";
import { fetchAllPlayersFromJLeague } from "@/lib/jleague/scraper";
import { readCache, writeCache } from "@/lib/jleague/cache";
import type { LeagueDivision } from "@/lib/jleague/types";
import { CURRENT_SEASON } from "@/lib/jleague/constants";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const leagueParam = body.leagues || request.nextUrl.searchParams.get("leagues") || "J1,J2,J3";
  const season = Number(body.season || request.nextUrl.searchParams.get("season")) || CURRENT_SEASON;
  const leagues = leagueParam.split(",") as LeagueDivision[];
  const teamIds: number[] | undefined = body.teamIds;

  try {
    const result = await fetchAllPlayersFromJLeague(leagues, season, teamIds);
    if (result.players.length === 0 && result.failedTeams.length > 0) {
      return NextResponse.json({
        success: false,
        error: "すべてのチームの取得に失敗しました",
        failedTeams: result.failedTeams,
      }, { status: 502 });
    }

    let players = result.players;

    // When syncing specific teams, merge with existing cache
    if (teamIds && teamIds.length > 0) {
      const existing = readCache();
      if (existing) {
        const fetchedTeamIds = new Set(teamIds);
        const kept = existing.players.filter((p) => !fetchedTeamIds.has(p.teamId));
        players = [...kept, ...result.players];
      }
    }

    writeCache({
      players,
      lastUpdated: new Date().toISOString(),
      season,
      fetchedLeagues: leagues,
      totalApiCalls: result.requestCount,
    });
    return NextResponse.json({
      success: true,
      message: `${result.players.length}人の選手データを取得しました`,
      playerCount: result.players.length,
      leagueBreakdown: result.leagueBreakdown,
      failedTeams: result.failedTeams,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message, success: false }, { status: 500 });
  }
}
