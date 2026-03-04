import type { LeagueDivision, Position } from "./types";

export const JLEAGUE_BASE = "https://www.jleague.jp";

export const CURRENT_SEASON = new Date().getFullYear();

export type TeamInfo = {
  id: number;
  slug: string;
  shortName: string;
  fullName: string;
  league: LeagueDivision;
};

export const TEAMS: TeamInfo[] = [
  // J1
  { id: 120, slug: "kashima", shortName: "鹿島", fullName: "鹿島アントラーズ", league: "J1" },
  { id: 122, slug: "urawa", shortName: "浦和", fullName: "浦和レッズ", league: "J1" },
  { id: 132, slug: "kashiwa", shortName: "柏", fullName: "柏レイソル", league: "J1" },
  { id: 270, slug: "ftokyo", shortName: "FC東京", fullName: "ＦＣ東京", league: "J1" },
  { id: 123, slug: "tokyov", shortName: "東京Ｖ", fullName: "東京ヴェルディ", league: "J1" },
  { id: 30532, slug: "machida", shortName: "町田", fullName: "ＦＣ町田ゼルビア", league: "J1" },
  { id: 86, slug: "kawasakif", shortName: "川崎Ｆ", fullName: "川崎フロンターレ", league: "J1" },
  { id: 124, slug: "yokohamafm", shortName: "横浜FM", fullName: "横浜F・マリノス", league: "J1" },
  { id: 126, slug: "shimizu", shortName: "清水", fullName: "清水エスパルス", league: "J1" },
  { id: 127, slug: "nagoya", shortName: "名古屋", fullName: "名古屋グランパス", league: "J1" },
  { id: 134, slug: "kyoto", shortName: "京都", fullName: "京都サンガＦ.Ｃ.", league: "J1" },
  { id: 128, slug: "gosaka", shortName: "Ｇ大阪", fullName: "ガンバ大阪", league: "J1" },
  { id: 133, slug: "cosaka", shortName: "Ｃ大阪", fullName: "セレッソ大阪", league: "J1" },
  { id: 136, slug: "kobe", shortName: "神戸", fullName: "ヴィッセル神戸", league: "J1" },
  { id: 30314, slug: "okayama", shortName: "岡山", fullName: "ファジアーノ岡山", league: "J1" },
  { id: 129, slug: "hiroshima", shortName: "広島", fullName: "サンフレッチェ広島", league: "J1" },
  { id: 135, slug: "fukuoka", shortName: "福岡", fullName: "アビスパ福岡", league: "J1" },
  { id: 30531, slug: "nagasaki", shortName: "長崎", fullName: "V・ファーレン長崎", league: "J1" },
  { id: 176, slug: "mito", shortName: "水戸", fullName: "水戸ホーリーホック", league: "J1" },
  { id: 121, slug: "chiba", shortName: "千葉", fullName: "ジェフユナイテッド千葉", league: "J1" },
  // J2
  { id: 276, slug: "sapporo", shortName: "札幌", fullName: "北海道コンサドーレ札幌", league: "J2" },
  { id: 31219, slug: "hachinohe", shortName: "八戸", fullName: "ヴァンラーレ八戸", league: "J2" },
  { id: 238, slug: "sendai", shortName: "仙台", fullName: "ベガルタ仙台", league: "J2" },
  { id: 30310, slug: "akita", shortName: "秋田", fullName: "ブラウブリッツ秋田", league: "J2" },
  { id: 294, slug: "yamagata", shortName: "山形", fullName: "モンテディオ山形", league: "J2" },
  { id: 31201, slug: "iwaki", shortName: "いわき", fullName: "いわきＦＣ", league: "J2" },
  { id: 30527, slug: "tochigic", shortName: "栃木C", fullName: "栃木シティ", league: "J2" },
  { id: 199, slug: "omiya", shortName: "大宮", fullName: "ＲＢ大宮アルディージャ", league: "J2" },
  { id: 296, slug: "yokohamafc", shortName: "横浜FC", fullName: "横浜ＦＣ", league: "J2" },
  { id: 130, slug: "shonan", shortName: "湘南", fullName: "湘南ベルマーレ", league: "J2" },
  { id: 150, slug: "kofu", shortName: "甲府", fullName: "ヴァンフォーレ甲府", league: "J2" },
  { id: 193, slug: "niigata", shortName: "新潟", fullName: "アルビレックス新潟", league: "J2" },
  { id: 30308, slug: "toyama", shortName: "富山", fullName: "カターレ富山", league: "J2" },
  { id: 131, slug: "iwata", shortName: "磐田", fullName: "ジュビロ磐田", league: "J2" },
  { id: 30677, slug: "fujieda", shortName: "藤枝", fullName: "藤枝ＭＹＦＣ", league: "J2" },
  { id: 30116, slug: "tokushima", shortName: "徳島", fullName: "徳島ヴォルティス", league: "J2" },
  { id: 30974, slug: "imabari", shortName: "今治", fullName: "FC今治", league: "J2" },
  { id: 269, slug: "tosu", shortName: "鳥栖", fullName: "サガン鳥栖", league: "J2" },
  { id: 207, slug: "oita", shortName: "大分", fullName: "大分トリニータ", league: "J2" },
  { id: 31508, slug: "miyazaki", shortName: "宮崎", fullName: "テゲバジャーロ宮崎", league: "J2" },
  // J3
  { id: 30674, slug: "fukushima", shortName: "福島", fullName: "福島ユナイテッドＦＣ", league: "J3" },
  { id: 30305, slug: "tochigi", shortName: "栃木SC", fullName: "栃木ＳＣ", league: "J3" },
  { id: 30103, slug: "gunma", shortName: "群馬", fullName: "ザスパクサツ群馬", league: "J3" },
  { id: 30676, slug: "sagamihara", shortName: "相模原", fullName: "ＳＣ相模原", league: "J3" },
  { id: 30528, slug: "matsumoto", shortName: "松本", fullName: "松本山雅ＦＣ", league: "J3" },
  { id: 30535, slug: "nagano", shortName: "長野", fullName: "ＡＣ長野パルセイロ", league: "J3" },
  { id: 30526, slug: "kanazawa", shortName: "金沢", fullName: "ツエーゲン金沢", league: "J3" },
  { id: 30302, slug: "gifu", shortName: "岐阜", fullName: "ＦＣ岐阜", league: "J3" },
  { id: 30312, slug: "shiga", shortName: "滋賀", fullName: "レイラック滋賀ＦＣ", league: "J3" },
  { id: 30987, slug: "fosaka", shortName: "FC大阪", fullName: "FC大阪", league: "J3" },
  { id: 30985, slug: "nara", shortName: "奈良", fullName: "奈良クラブ", league: "J3" },
  { id: 30000, slug: "tottori", shortName: "鳥取", fullName: "ガイナーレ鳥取", league: "J3" },
  { id: 30851, slug: "yamaguchi", shortName: "山口", fullName: "レノファ山口ＦＣ", league: "J3" },
  { id: 30536, slug: "sanuki", shortName: "讃岐", fullName: "カマタマーレ讃岐", league: "J3" },
  { id: 30148, slug: "ehime", shortName: "愛媛", fullName: "愛媛ＦＣ", league: "J3" },
  { id: 31204, slug: "kochi", shortName: "高知", fullName: "高知ユナイテッドＳＣ", league: "J3" },
  { id: 30313, slug: "kitakyushu", shortName: "北九州", fullName: "ギラヴァンツ北九州", league: "J3" },
  { id: 30303, slug: "kumamoto", shortName: "熊本", fullName: "ロアッソ熊本", league: "J3" },
  { id: 31042, slug: "kagoshima", shortName: "鹿児島", fullName: "鹿児島ユナイテッドＦＣ", league: "J3" },
  { id: 30317, slug: "ryukyu", shortName: "琉球", fullName: "ＦＣ琉球", league: "J3" },
];

export const LEAGUE_NAMES: Record<LeagueDivision, string> = {
  J1: "J1リーグ",
  J2: "J2リーグ",
  J3: "J3リーグ",
};

export const POSITION_LABELS: Record<Position, string> = {
  GK: "ゴールキーパー",
  DF: "ディフェンダー",
  MF: "ミッドフィルダー",
  FW: "フォワード",
  HC: "監督",
};

export const POSITION_COLORS: Record<Position, string> = {
  GK: "bg-yellow-100 text-yellow-800",
  DF: "bg-blue-100 text-blue-800",
  MF: "bg-green-100 text-green-800",
  FW: "bg-red-100 text-red-800",
  HC: "bg-purple-100 text-purple-800",
};

/** Club primary / secondary brand colors keyed by team ID */
export const TEAM_COLORS: Record<number, { primary: string; secondary: string }> = {
  // J1
  120: { primary: "#B0283C", secondary: "#1A2456" }, // 鹿島
  122: { primary: "#E30012", secondary: "#1A1A1A" }, // 浦和
  132: { primary: "#E8D800", secondary: "#000000" }, // 柏
  270: { primary: "#1753A0", secondary: "#E30012" }, // FC東京
  123: { primary: "#00823C", secondary: "#000000" }, // 東京V
  30532: { primary: "#005BAC", secondary: "#001E62" }, // 町田
  86:  { primary: "#00AEEF", secondary: "#1A1A1A" }, // 川崎F
  124: { primary: "#003087", secondary: "#CF142B" }, // 横浜FM
  126: { primary: "#F07030", secondary: "#152978" }, // 清水
  127: { primary: "#C8102E", secondary: "#EFA020" }, // 名古屋
  134: { primary: "#6B1A3A", secondary: "#F5A020" }, // 京都
  128: { primary: "#00195F", secondary: "#1A1A1A" }, // G大阪
  133: { primary: "#D4154C", secondary: "#009EA6" }, // C大阪
  136: { primary: "#CC0000", secondary: "#1A1A1A" }, // 神戸
  30314: { primary: "#E8A000", secondary: "#1A3C72" }, // 岡山
  129: { primary: "#7B2D8B", secondary: "#2A2A2A" }, // 広島
  135: { primary: "#1B2FA0", secondary: "#1A1A1A" }, // 福岡
  30531: { primary: "#E30012", secondary: "#003087" }, // 長崎
  176: { primary: "#003087", secondary: "#E30012" }, // 水戸
  121: { primary: "#F5C800", secondary: "#1A1A1A" }, // 千葉
  // J2
  276: { primary: "#E30012", secondary: "#1A1A1A" }, // 札幌
  31219: { primary: "#004B8D", secondary: "#009640" }, // 八戸
  238: { primary: "#F5C800", secondary: "#1A1A1A" }, // 仙台
  30310: { primary: "#1B4FA0", secondary: "#E30012" }, // 秋田
  294: { primary: "#E30012", secondary: "#F5C800" }, // 山形
  31201: { primary: "#002D6E", secondary: "#009DE0" }, // いわき
  30527: { primary: "#003087", secondary: "#E30012" }, // 栃木C
  199: { primary: "#E87A11", secondary: "#001F5B" }, // 大宮
  296: { primary: "#003087", secondary: "#8C8C8C" }, // 横浜FC
  130: { primary: "#005BAC", secondary: "#F5D800" }, // 湘南
  150: { primary: "#522785", secondary: "#FFFFFF" }, // 甲府
  193: { primary: "#F57F20", secondary: "#002D80" }, // 新潟
  30308: { primary: "#004B8D", secondary: "#FFFFFF" }, // 富山
  131: { primary: "#6DB9E8", secondary: "#1A1A1A" }, // 磐田
  30677: { primary: "#00A651", secondary: "#FFFFFF" }, // 藤枝
  30116: { primary: "#004B8D", secondary: "#F5D800" }, // 徳島
  30974: { primary: "#E30012", secondary: "#003087" }, // 今治
  269: { primary: "#004B8D", secondary: "#F5D800" }, // 鳥栖
  207: { primary: "#003087", secondary: "#F5D800" }, // 大分
  31508: { primary: "#F07830", secondary: "#003087" }, // 宮崎
  // J3
  30674: { primary: "#E87010", secondary: "#1A1A1A" }, // 福島
  30305: { primary: "#F07800", secondary: "#1A1A1A" }, // 栃木SC
  30103: { primary: "#003087", secondary: "#E30012" }, // 群馬
  30676: { primary: "#E30012", secondary: "#8C8C8C" }, // 相模原
  30528: { primary: "#00843D", secondary: "#FFFFFF" }, // 松本
  30535: { primary: "#E30012", secondary: "#F5C800" }, // 長野
  30526: { primary: "#E30012", secondary: "#FFFFFF" }, // 金沢
  30302: { primary: "#003087", secondary: "#E30012" }, // 岐阜
  30312: { primary: "#F07800", secondary: "#FFFFFF" }, // 滋賀
  30987: { primary: "#E30012", secondary: "#FFFFFF" }, // FC大阪
  30985: { primary: "#1A6B38", secondary: "#F5D800" }, // 奈良
  30000: { primary: "#E30012", secondary: "#003087" }, // 鳥取
  30851: { primary: "#003087", secondary: "#FFFFFF" }, // 山口
  30536: { primary: "#5B3A1E", secondary: "#E30012" }, // 讃岐
  30148: { primary: "#F07800", secondary: "#003087" }, // 愛媛
  31204: { primary: "#E30012", secondary: "#003087" }, // 高知
  30313: { primary: "#F07800", secondary: "#1A1A1A" }, // 北九州
  30303: { primary: "#E30012", secondary: "#FFFFFF" }, // 熊本
  31042: { primary: "#8B0000", secondary: "#001F5B" }, // 鹿児島
  30317: { primary: "#E30012", secondary: "#00A8A8" }, // 琉球
};
