import fs from "fs";
import path from "path";
import type { CachedData, CacheStatus, LeagueDivision } from "./types";

const CACHE_DIR = path.join(process.cwd(), "data");
const CACHE_PATH = path.join(CACHE_DIR, "jleague-players-cache.json");

export function readCache(): CachedData | null {
  if (!fs.existsSync(CACHE_PATH)) return null;
  const raw = fs.readFileSync(CACHE_PATH, "utf-8");
  return JSON.parse(raw) as CachedData;
}

export function writeCache(data: CachedData): void {
  if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
  }
  fs.writeFileSync(CACHE_PATH, JSON.stringify(data), "utf-8");
}

export function getCacheStatus(): CacheStatus {
  const data = readCache();
  if (!data) {
    return {
      exists: false,
      lastUpdated: null,
      playerCount: 0,
      season: null,
      leagueBreakdown: { J1: 0, J2: 0, J3: 0 },
      ageMinutes: null,
    };
  }
  const breakdown: Record<LeagueDivision, number> = { J1: 0, J2: 0, J3: 0 };
  for (const p of data.players) {
    if (p.league in breakdown) breakdown[p.league]++;
  }
  const ageMs = Date.now() - new Date(data.lastUpdated).getTime();
  return {
    exists: true,
    lastUpdated: data.lastUpdated,
    playerCount: data.players.length,
    season: data.season,
    leagueBreakdown: breakdown,
    ageMinutes: Math.floor(ageMs / 60000),
  };
}
