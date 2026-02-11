import * as cheerio from "cheerio";
import type { Player, LeagueDivision, Position } from "./types";
import { JLEAGUE_BASE, TEAMS, type TeamInfo } from "./constants";

const DELAY_MS = 1000;
const PLAYERS_PER_PAGE = 50;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parsePosition(pos: string): Position | null {
  const trimmed = pos.trim();
  if (trimmed === "GK" || trimmed === "DF" || trimmed === "MF" || trimmed === "FW") {
    return trimmed;
  }
  return null;
}

function parseAge(birthDateStr: string): number | null {
  if (!birthDateStr) return null;
  const parts = birthDateStr.split("/");
  if (parts.length !== 3) return null;
  const birth = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const m = now.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--;
  return age;
}

function parseHeightWeight(hw: string): { height: number | null; weight: number | null } {
  if (!hw) return { height: null, weight: null };
  const parts = hw.split("/");
  return {
    height: parts[0] ? Number(parts[0]) || null : null,
    weight: parts[1] ? Number(parts[1]) || null : null,
  };
}

function parsePlayersFromHtml(
  html: string,
  teamId: number,
  teamName: string,
  league: LeagueDivision,
  year: number
): Player[] {
  const $ = cheerio.load(html);
  const players: Player[] = [];

  $("tr.clickable, tr[data-href]").each((_i, row) => {
    const $row = $(row);
    const cells = $row.find("td");
    if (cells.length < 10) return;

    const href = $row.attr("data-href") || "";
    const idMatch = href.match(/\/player\/(\d+)\//);
    const id = idMatch ? Number(idMatch[1]) : 0;
    if (id === 0) return;

    const number = Number($(cells[2]).text().trim()) || null;

    const imgEl = $(cells[3]).find("img");
    let photo = imgEl.attr("src") || imgEl.attr("data-src") || "";
    if (photo && !photo.startsWith("http")) {
      photo = JLEAGUE_BASE + photo;
    }

    const name = $(cells[5]).text().trim().replace(/\s+/g, " ");
    const position = parsePosition($(cells[6]).text().trim());
    const nationality = $(cells[7]).text().trim() || null;
    const birthDateRaw = $(cells[8]).text().trim();
    const birthDate = birthDateRaw || null;
    const age = parseAge(birthDateRaw);
    const { height, weight } = parseHeightWeight($(cells[9]).text().trim());
    const appearances = Number($(cells[10]).text().trim()) || null;
    const goals = Number($(cells[11]).text().trim()) || null;

    const teamSlug = TEAMS.find((t) => t.id === teamId)?.slug || "";
    const teamLogo = `${JLEAGUE_BASE}/img/common/club/${year}/${teamSlug}_s.png`;

    players.push({
      id,
      name,
      firstname: "",
      lastname: "",
      age,
      birthDate,
      nationality,
      height,
      weight,
      photo,
      teamId,
      teamName,
      teamLogo,
      leagueId: 0,
      league,
      position,
      number,
      appearances,
      goals,
      assists: null,
      yellowCards: null,
      redCards: null,
    });
  });

  return players;
}

function hasNextPage(html: string): boolean {
  const $ = cheerio.load(html);
  return $(".pagination a.next").length > 0;
}

async function fetchTeamPlayers(
  teamId: number,
  teamName: string,
  league: LeagueDivision,
  year: number
): Promise<Player[]> {
  const allPlayers: Player[] = [];
  let page = 0;

  do {
    const url = new URL("/api/player/list/", JLEAGUE_BASE);
    url.searchParams.set("year", String(year));
    url.searchParams.set("team_id[]", String(teamId));
    url.searchParams.set("limit", String(PLAYERS_PER_PAGE));
    url.searchParams.set("page", String(page));

    const res = await fetch(url.toString(), {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        "X-Requested-With": "XMLHttpRequest",
        "Referer": `${JLEAGUE_BASE}/player/`,
      },
    });

    if (!res.ok) {
      console.error(`Failed to fetch team ${teamName} (${teamId}) page ${page}: ${res.status}`);
      break;
    }

    const html = await res.text();
    const players = parsePlayersFromHtml(html, teamId, teamName, league, year);
    if (players.length === 0) break;

    allPlayers.push(...players);

    if (!hasNextPage(html)) break;
    page++;
    await delay(DELAY_MS);
  } while (true);

  return allPlayers;
}

async function fetchManager(
  team: TeamInfo,
  year: number
): Promise<Player | null> {
  try {
    const res = await fetch(`${JLEAGUE_BASE}/club/${team.slug}/`, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });
    if (!res.ok) return null;
    const html = await res.text();
    const $ = cheerio.load(html);

    let managerName = "";
    $("th").each((_i, el) => {
      if ($(el).text().trim() === "監督名") {
        managerName = $(el).next("td").text().trim();
      }
    });

    if (!managerName) return null;

    const teamLogo = `${JLEAGUE_BASE}/img/common/club/${year}/${team.slug}_s.png`;

    return {
      id: -(team.id),
      name: managerName,
      firstname: "",
      lastname: "",
      age: null,
      birthDate: null,
      nationality: null,
      height: null,
      weight: null,
      photo: "",
      teamId: team.id,
      teamName: team.fullName,
      teamLogo,
      leagueId: 0,
      league: team.league,
      position: "HC",
      number: null,
      appearances: null,
      goals: null,
      assists: null,
      yellowCards: null,
      redCards: null,
    };
  } catch {
    return null;
  }
}

export async function fetchAllPlayersFromJLeague(
  leagues: LeagueDivision[],
  year: number
): Promise<{
  players: Player[];
  requestCount: number;
  leagueBreakdown: Record<LeagueDivision, number>;
}> {
  const allPlayers: Player[] = [];
  const breakdown: Record<LeagueDivision, number> = { J1: 0, J2: 0, J3: 0 };
  let requestCount = 0;

  const teamsToFetch = TEAMS.filter((t) => leagues.includes(t.league));

  for (let i = 0; i < teamsToFetch.length; i++) {
    const team = teamsToFetch[i];
    console.log(`Fetching ${team.fullName} (${team.league})...`);

    const [players, manager] = await Promise.all([
      fetchTeamPlayers(team.id, team.fullName, team.league, year),
      fetchManager(team, year),
    ]);

    if (manager) allPlayers.push(manager);
    allPlayers.push(...players);
    breakdown[team.league] += players.length + (manager ? 1 : 0);
    requestCount += 2;

    if (i < teamsToFetch.length - 1) {
      await delay(DELAY_MS);
    }
  }

  return { players: allPlayers, requestCount, leagueBreakdown: breakdown };
}
