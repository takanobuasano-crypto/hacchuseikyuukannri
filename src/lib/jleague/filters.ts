import type { Player, PlayerFilters, FilterOptions, LeagueDivision, Position } from "./types";

export function deriveFilterOptions(players: Player[]): FilterOptions {
  const teamMap = new Map<number, { id: number; name: string; league: LeagueDivision }>();
  const nationalitySet = new Set<string>();

  for (const p of players) {
    if (p.teamId && !teamMap.has(p.teamId)) {
      teamMap.set(p.teamId, { id: p.teamId, name: p.teamName, league: p.league });
    }
    if (p.nationality) nationalitySet.add(p.nationality);
  }

  return {
    teams: Array.from(teamMap.values()).sort((a, b) => a.name.localeCompare(b.name)),
    nationalities: Array.from(nationalitySet).sort((a, b) => a.localeCompare(b)),
    positions: ["HC", "GK", "DF", "MF", "FW"] as Position[],
  };
}

export function filterPlayers(players: Player[], filters: PlayerFilters): Player[] {
  let result = players;

  if (filters.search) {
    const q = filters.search.toLowerCase();
    result = result.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.firstname.toLowerCase().includes(q) ||
        p.lastname.toLowerCase().includes(q)
    );
  }

  if (filters.league) {
    result = result.filter((p) => p.league === filters.league);
  }

  if (filters.team) {
    result = result.filter((p) => p.teamName === filters.team);
  }

  if (filters.position) {
    result = result.filter((p) => p.position === filters.position);
  }

  if (filters.nationality) {
    result = result.filter((p) => p.nationality === filters.nationality);
  }

  if (filters.number) {
    const num = Number(filters.number);
    if (!isNaN(num)) {
      result = result.filter((p) => p.number === num);
    }
  }

  if (filters.ageMin) {
    const min = Number(filters.ageMin);
    result = result.filter((p) => p.age !== null && p.age >= min);
  }
  if (filters.ageMax) {
    const max = Number(filters.ageMax);
    result = result.filter((p) => p.age !== null && p.age <= max);
  }

  if (filters.heightMin) {
    const min = Number(filters.heightMin);
    result = result.filter((p) => p.height !== null && p.height >= min);
  }
  if (filters.heightMax) {
    const max = Number(filters.heightMax);
    result = result.filter((p) => p.height !== null && p.height <= max);
  }

  if (filters.weightMin) {
    const min = Number(filters.weightMin);
    result = result.filter((p) => p.weight !== null && p.weight >= min);
  }
  if (filters.weightMax) {
    const max = Number(filters.weightMax);
    result = result.filter((p) => p.weight !== null && p.weight <= max);
  }

  return result;
}

export const EMPTY_FILTERS: PlayerFilters = {
  search: "",
  league: "",
  team: "",
  position: "",
  nationality: "",
  number: "",
  ageMin: "",
  ageMax: "",
  heightMin: "",
  heightMax: "",
  weightMin: "",
  weightMax: "",
};
