// ===== API-Football Response Types =====

export type ApiFootballResponse<T> = {
  get: string;
  parameters: Record<string, string>;
  errors: Record<string, string> | string[];
  results: number;
  paging: {
    current: number;
    total: number;
  };
  response: T[];
};

export type ApiPlayerEntry = {
  player: {
    id: number;
    name: string;
    firstname: string | null;
    lastname: string | null;
    age: number | null;
    birth: {
      date: string | null;
      place: string | null;
      country: string | null;
    };
    nationality: string | null;
    height: string | null;
    weight: string | null;
    injured: boolean;
    photo: string;
  };
  statistics: ApiPlayerStatistics[];
};

export type ApiPlayerStatistics = {
  team: {
    id: number;
    name: string;
    logo: string;
  };
  league: {
    id: number;
    name: string;
    country: string;
    logo: string;
    flag: string | null;
    season: number;
  };
  games: {
    appearences: number | null;
    lineups: number | null;
    minutes: number | null;
    number: number | null;
    position: string | null;
    rating: string | null;
    captain: boolean;
  };
  goals: {
    total: number | null;
    conceded: number | null;
    assists: number | null;
    saves: number | null;
  };
  cards: {
    yellow: number | null;
    yellowred: number | null;
    red: number | null;
  };
};

// ===== Application Types =====

export type LeagueDivision = "J1" | "J2" | "J3";

export type Position = "GK" | "DF" | "MF" | "FW" | "HC";

export type Player = {
  id: number;
  name: string;
  firstname: string;
  lastname: string;
  age: number | null;
  birthDate: string | null;
  nationality: string | null;
  height: number | null;
  weight: number | null;
  photo: string;
  teamId: number;
  teamName: string;
  teamLogo: string;
  teamEmblemClass: string | null;
  leagueId: number;
  league: LeagueDivision;
  position: Position | null;
  number: number | null;
  season: number | null;
  appearances: number | null;
  goals: number | null;
  assists: number | null;
  yellowCards: number | null;
  redCards: number | null;
  previousTeams: string[] | null;
};

export type CompStat = { appearances: number | null; goals: number | null };

export type SeasonStatRow = {
  season: string;
  team: string;
  stats: { competition: string; appearances: number | null; goals: number | null }[];
};

export type CachedData = {
  players: Player[];
  lastUpdated: string;
  season: number;
  fetchedLeagues: LeagueDivision[];
  totalApiCalls: number;
};

export type CacheStatus = {
  exists: boolean;
  lastUpdated: string | null;
  playerCount: number;
  season: number | null;
  leagueBreakdown: Record<LeagueDivision, number>;
  ageMinutes: number | null;
};

export type SyncResult = {
  success: boolean;
  message: string;
  playerCount: number;
  apiCallsUsed: number;
  leagueBreakdown: Record<LeagueDivision, number>;
};

export type PlayerFilters = {
  search: string;
  league: LeagueDivision | "";
  team: string;
  position: Position | "";
  nationality: string;
  number: string;
  ageMin: string;
  ageMax: string;
  heightMin: string;
  heightMax: string;
  weightMin: string;
  weightMax: string;
};

export type FilterOptions = {
  teams: { id: number; name: string; league: LeagueDivision }[];
  nationalities: string[];
  positions: Position[];
};
