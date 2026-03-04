"use client";

import { useState } from "react";
import { TEAMS, TEAM_COLORS, LEAGUE_NAMES, JLEAGUE_BASE, CURRENT_SEASON } from "@/lib/jleague/constants";
import type { Player } from "@/lib/jleague/types";

function luminance(hex: string): number {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

type Props = {
  teamId: number;
  players: Player[];
};

export default function ClubHeader({ teamId, players }: Props) {
  const team = TEAMS.find((t) => t.id === teamId);
  if (!team) return null;

  const colors = TEAM_COLORS[teamId] ?? { primary: "#003087", secondary: "#1A1A1A" };
  const { primary, secondary } = colors;
  const isLightPrimary = luminance(primary) > 0.55;
  const textBase = isLightPrimary ? "text-gray-900" : "text-white";
  const textMuted = isLightPrimary ? "text-gray-600" : "text-white/60";
  const badgeBg = isLightPrimary ? "bg-black/15" : "bg-white/20";

  const teamPlayers = players.filter((p) => p.teamId === teamId);
  const playerCount = teamPlayers.filter((p) => p.position !== "HC").length;
  const manager = teamPlayers.find((p) => p.position === "HC");
  const emblemClass = teamPlayers.find((p) => p.teamEmblemClass)?.teamEmblemClass ?? undefined;
  const season = teamPlayers[0]?.season ?? CURRENT_SEASON;

  return (
    <div
      className="rounded-2xl overflow-hidden shadow-xl relative"
      style={{ background: `linear-gradient(135deg, ${primary} 0%, ${secondary} 100%)` }}
    >
      {/* Diagonal stripe overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `repeating-linear-gradient(
            -45deg,
            transparent,
            transparent 18px,
            rgba(255,255,255,0.04) 18px,
            rgba(255,255,255,0.04) 20px
          )`,
        }}
      />

      {/* Large decorative circle */}
      <div
        className="absolute -top-16 -right-16 w-64 h-64 rounded-full pointer-events-none"
        style={{ background: isLightPrimary ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.08)" }}
      />
      <div
        className="absolute -bottom-10 -left-10 w-40 h-40 rounded-full pointer-events-none"
        style={{ background: isLightPrimary ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.05)" }}
      />

      {/* Emblem watermark (large background) */}
      {emblemClass && (
        <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none opacity-10">
          <EmblemLarge emblemClass={emblemClass} size={120} />
        </div>
      )}

      {/* Main content */}
      <div className="relative z-10 flex items-center gap-5 p-6">
        {/* Emblem */}
        <ClubEmblem
          slug={team.slug}
          season={season}
          fullName={team.fullName}
          emblemClass={emblemClass}
          isLightBg={isLightPrimary}
        />

        {/* Info */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${badgeBg} ${textBase}`}>
              {LEAGUE_NAMES[team.league]}
            </span>
            <span className={`text-xs ${textMuted}`}>{season}年シーズン</span>
          </div>
          <h2 className={`text-2xl sm:text-3xl font-bold leading-tight ${textBase}`}>
            {team.fullName}
          </h2>
          <div className={`flex items-center gap-4 mt-2 text-sm ${textMuted}`}>
            <span>選手 <span className={`font-semibold ${textBase}`}>{playerCount}</span>人</span>
            {manager && (
              <span>監督: <span className={`font-semibold ${textBase}`}>{manager.name}</span></span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ClubEmblem({
  slug, season, fullName, emblemClass, isLightBg,
}: {
  slug: string;
  season: number;
  fullName: string;
  emblemClass?: string;
  isLightBg: boolean;
}) {
  const [imgSrc, setImgSrc] = useState(`${JLEAGUE_BASE}/img/common/club/${season}/${slug}.png`);
  const [failed, setFailed] = useState(false);

  const handleError = () => {
    if (imgSrc.endsWith(`${slug}.png`)) {
      setImgSrc(`${JLEAGUE_BASE}/img/common/club/${season}/${slug}_s.png`);
    } else {
      setFailed(true);
    }
  };

  const bgClass = isLightBg ? "bg-black/10" : "bg-white/15";

  return (
    <div className={`w-20 h-20 rounded-full ${bgClass} backdrop-blur-sm flex items-center justify-center shrink-0 shadow-lg overflow-hidden`}>
      {!failed ? (
        <img
          src={imgSrc}
          alt={fullName}
          className="w-16 h-16 object-contain drop-shadow"
          onError={handleError}
        />
      ) : emblemClass ? (
        <EmblemLarge emblemClass={emblemClass} size={56} />
      ) : (
        <span className={`text-3xl font-black ${isLightBg ? "text-gray-700" : "text-white/80"}`}>
          {fullName.charAt(0)}
        </span>
      )}
    </div>
  );
}

function EmblemLarge({ emblemClass, size }: { emblemClass: string; size: number }) {
  const scale = size / 25;
  return (
    <div style={{ width: size, height: size, overflow: "hidden", position: "relative" }}>
      <span
        className={`embS ${emblemClass}`}
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: `translate(-50%, -50%) scale(${scale})`,
          transformOrigin: "center",
        }}
      />
    </div>
  );
}
