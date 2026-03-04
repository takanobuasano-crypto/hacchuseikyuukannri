import { NextRequest, NextResponse } from "next/server";
import * as cheerio from "cheerio";
import { JLEAGUE_BASE } from "@/lib/jleague/constants";
import type { SeasonStatRow } from "@/lib/jleague/types";

function parseNum(text: string): number | null {
  const t = text.trim();
  if (t === "-" || t === "" || t === "－") return null;
  const n = Number(t);
  return isNaN(n) ? null : n;
}

function parseAggregateTable(html: string): SeasonStatRow[] {
  const $ = cheerio.load(html);
  const table = $("table.aggregateTable");
  if (!table.length) return [];

  // Read competition names from first header row (skip the rowspan=2 cells シーズン/チーム)
  const competitions: string[] = [];
  table.find("thead tr:first-child th[colspan]").each((_i, el) => {
    competitions.push($(el).text().trim());
  });
  if (competitions.length === 0) return [];

  const rows: SeasonStatRow[] = [];

  table.find("tbody tr").each((_i, row) => {
    const cells = $(row).find("th, td");
    if (cells.length < 2 + competitions.length * 2) return;

    const season = $(cells[0]).text().trim();
    const team = $(cells[1]).text().trim();
    if (!season) return;

    const stats = competitions.map((competition, i) => {
      const base = 2 + i * 2;
      return {
        competition,
        appearances: parseNum($(cells[base]).text()),
        goals: parseNum($(cells[base + 1]).text()),
      };
    });

    rows.push({ season, team, stats });
  });

  return rows;
}

export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }

  try {
    const res = await fetch(`${JLEAGUE_BASE}/player/${id}/`, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });
    if (!res.ok) {
      return NextResponse.json({ previousTeams: null, seasonStats: null });
    }

    const html = await res.text();
    const $ = cheerio.load(html);

    // Previous teams
    let previousTeams: string[] | null = null;
    $("h3.blockTit").each((_i, el) => {
      if ($(el).text().trim() === "前所属チーム") {
        const text = $(el).closest("section").find(".clubProfileBox p").text().trim();
        if (text) {
          previousTeams = text.split("-").map((s) => s.trim()).filter(Boolean);
        }
      }
    });

    // Season stats by competition
    const seasonStats = parseAggregateTable(html);

    return NextResponse.json({ previousTeams, seasonStats });
  } catch {
    return NextResponse.json({ previousTeams: null, seasonStats: null });
  }
}
