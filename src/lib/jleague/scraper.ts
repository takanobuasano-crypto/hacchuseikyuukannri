import * as cheerio from "cheerio";
import type { Player, LeagueDivision, Position } from "./types";
import { JLEAGUE_BASE, TEAMS, type TeamInfo } from "./constants";

const DELAY_MS = 200;
const PLAYERS_PER_PAGE = 50;
const CONCURRENCY = 6;
const MAX_RETRIES = 3;
const FETCH_TIMEOUT_MS = 15000;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithRetry(
  url: string,
  options: RequestInit,
  retries = MAX_RETRIES
): Promise<Response> {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
      const res = await fetch(url, { ...options, signal: controller.signal });
      clearTimeout(timeoutId);
      if (!res.ok && attempt < retries) {
        const backoff = DELAY_MS * Math.pow(2, attempt);
        console.warn(`Fetch failed (${res.status}), retrying in ${backoff}ms... (${attempt + 1}/${retries})`);
        await delay(backoff);
        continue;
      }
      return res;
    } catch (err) {
      if (attempt < retries) {
        const backoff = DELAY_MS * Math.pow(2, attempt);
        const msg = err instanceof Error ? err.message : String(err);
        console.warn(`Fetch error: ${msg}, retrying in ${backoff}ms... (${attempt + 1}/${retries})`);
        await delay(backoff);
      } else {
        throw err;
      }
    }
  }
  throw new Error(`Failed after ${retries + 1} attempts: ${url}`);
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

    // Extract emblem class from <span class="embS embXxx">
    const embSpan = $(cells[1]).find("span.embS");
    const embClasses = embSpan.attr("class") || "";
    const embMatch = embClasses.match(/emb(?!S\b)\w+/);
    const teamEmblemClass = embMatch ? embMatch[0] : null;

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
      teamEmblemClass,
      leagueId: 0,
      league,
      position,
      number,
      season: year,
      appearances,
      goals,
      assists: null,
      yellowCards: null,
      redCards: null,
      previousTeams: null,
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

    const res = await fetchWithRetry(url.toString(), {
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
    const res = await fetchWithRetry(`${JLEAGUE_BASE}/club/${team.slug}/`, {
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
      teamEmblemClass: null,
      leagueId: 0,
      league: team.league,
      position: "HC",
      number: null,
      season: year,
      appearances: null,
      goals: null,
      assists: null,
      yellowCards: null,
      redCards: null,
      previousTeams: null,
    };
  } catch {
    return null;
  }
}

async function processInBatches<T, R>(
  items: T[],
  concurrency: number,
  fn: (item: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = [];
  for (let i = 0; i < items.length; i += concurrency) {
    const batch = items.slice(i, i + concurrency);
    const batchResults = await Promise.all(batch.map(fn));
    results.push(...batchResults);
    if (i + concurrency < items.length) {
      await delay(DELAY_MS);
    }
  }
  return results;
}

export type FetchResult = {
  players: Player[];
  requestCount: number;
  leagueBreakdown: Record<LeagueDivision, number>;
  failedTeams: { name: string; league: LeagueDivision; error: string }[];
};

export async function fetchAllPlayersFromJLeague(
  leagues: LeagueDivision[],
  year: number,
  teamIds?: number[]
): Promise<FetchResult> {
  const allPlayers: Player[] = [];
  const breakdown: Record<LeagueDivision, number> = { J1: 0, J2: 0, J3: 0 };
  const failedTeams: FetchResult["failedTeams"] = [];
  let requestCount = 0;

  let teamsToFetch = TEAMS.filter((t) => leagues.includes(t.league));
  if (teamIds && teamIds.length > 0) {
    teamsToFetch = teamsToFetch.filter((t) => teamIds.includes(t.id));
  }

  const results = await processInBatches(teamsToFetch, CONCURRENCY, async (team) => {
    console.log(`Fetching ${team.fullName} (${team.league})...`);
    try {
      const [players, manager] = await Promise.all([
        fetchTeamPlayers(team.id, team.fullName, team.league, year),
        fetchManager(team, year),
      ]);
      return { team, players, manager, error: null };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error(`Failed to fetch ${team.fullName}: ${msg}`);
      return { team, players: [] as Player[], manager: null, error: msg };
    }
  });

  for (const { team, players, manager, error } of results) {
    if (error) {
      failedTeams.push({ name: team.fullName, league: team.league, error });
    } else {
      if (manager) allPlayers.push(manager);
      allPlayers.push(...players);
      breakdown[team.league] += players.length + (manager ? 1 : 0);
    }
    requestCount += 2;
  }

  return { players: allPlayers, requestCount, leagueBreakdown: breakdown, failedTeams };
}
