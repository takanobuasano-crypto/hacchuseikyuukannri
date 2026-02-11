// 楽天トラベルAPI 地域コード
export type Area = {
  code: string;
  name: string;
  subAreas: SubArea[];
};

export type SubArea = {
  code: string;
  name: string;
};

export const AREAS: Area[] = [
  {
    code: "hokkaido",
    name: "北海道",
    subAreas: [
      { code: "jozankei", name: "定山渓" },
      { code: "otaru", name: "小樽・キロロ・積丹・余市" },
      { code: "niseko", name: "ルスツ・ニセコ・倶知安" },
      { code: "noboribetsu", name: "洞爺・室蘭・登別" },
      { code: "hakodate", name: "函館・湯の川・大沼・奥尻" },
      { code: "asahikawa", name: "旭川・層雲峡・旭岳" },
      { code: "furano", name: "富良野・美瑛・トマム" },
      { code: "chitose", name: "千歳・支笏・苫小牧・夕張" },
      { code: "obihiro", name: "帯広・十勝" },
      { code: "kushiro", name: "釧路・阿寒・川湯・根室" },
      { code: "abashiri", name: "網走・紋別・北見・知床" },
      { code: "wakkanai", name: "稚内・留萌・利尻・礼文" },
    ],
  },
  {
    code: "tokyo",
    name: "東京都",
    subAreas: [
      { code: "nishi", name: "立川・八王子・町田・府中・吉祥寺" },
      { code: "okutama", name: "奥多摩・青梅・羽村" },
    ],
  },
  {
    code: "kanagawa",
    name: "神奈川県",
    subAreas: [
      { code: "yokohama", name: "横浜" },
      { code: "kawasaki", name: "川崎" },
      { code: "hakone", name: "箱根" },
      { code: "odawara", name: "小田原" },
      { code: "yugawara", name: "湯河原・真鶴" },
      { code: "shonan", name: "湘南・鎌倉・江ノ島・藤沢・平塚" },
      { code: "miura", name: "横須賀・三浦" },
    ],
  },
  {
    code: "tiba",
    name: "千葉県",
    subAreas: [
      { code: "chiba", name: "千葉" },
      { code: "keiyo", name: "舞浜・浦安・船橋・幕張" },
      { code: "narita", name: "成田空港・佐倉" },
      { code: "tateyama", name: "南房総・館山・白浜・千倉" },
      { code: "sotobo", name: "鴨川・勝浦・御宿・養老渓谷" },
    ],
  },
  {
    code: "saitama",
    name: "埼玉県",
    subAreas: [
      { code: "saitama", name: "大宮・浦和・川口・上尾" },
      { code: "kawagoe", name: "川越・東松山・志木・和光" },
      { code: "chichibu", name: "秩父・長瀞" },
    ],
  },
  {
    code: "osaka",
    name: "大阪府",
    subAreas: [
      { code: "nanbu", name: "堺・岸和田・関空・泉佐野" },
      { code: "hokubu", name: "高槻・茨木・箕面・伊丹空港" },
    ],
  },
  {
    code: "kyoto",
    name: "京都府",
    subAreas: [
      { code: "nannbu", name: "宇治・長岡京" },
      { code: "yunohana", name: "亀岡・湯の花・美山・京丹波" },
      { code: "miyazu", name: "天橋立・宮津・舞鶴" },
      { code: "hokubu", name: "丹後・久美浜" },
    ],
  },
  {
    code: "hyogo",
    name: "兵庫県",
    subAreas: [
      { code: "kobe", name: "神戸・有馬温泉・六甲山" },
      { code: "kita", name: "城崎温泉・豊岡・出石・神鍋" },
      { code: "kasumi", name: "香住・浜坂・湯村" },
      { code: "awaji", name: "淡路島" },
    ],
  },
  {
    code: "shizuoka",
    name: "静岡県",
    subAreas: [
      { code: "atami", name: "熱海" },
      { code: "ito", name: "伊東" },
      { code: "izukogen", name: "伊豆高原" },
      { code: "shimoda", name: "下田・南伊豆" },
      { code: "naka", name: "伊豆長岡・修善寺・天城湯ヶ島" },
      { code: "hamamatsu", name: "浜松・浜名湖・天竜" },
    ],
  },
  {
    code: "nagano",
    name: "長野県",
    subAreas: [
      { code: "karui", name: "軽井沢・佐久･小諸" },
      { code: "hakuba", name: "白馬・八方尾根・栂池高原・小谷" },
      { code: "matsumo", name: "松本・塩尻・浅間温泉・美ヶ原温泉" },
      { code: "kamiko", name: "上高地・乗鞍・白骨" },
      { code: "shiga", name: "志賀高原･湯田中･渋" },
    ],
  },
  {
    code: "niigata",
    name: "新潟県",
    subAreas: [
      { code: "niigata", name: "新潟" },
      { code: "yuzawa", name: "越後湯沢・苗場" },
      { code: "sado", name: "佐渡" },
    ],
  },
  {
    code: "aichi",
    name: "愛知県",
    subAreas: [
      { code: "mikawawan", name: "豊橋・豊川・蒲郡・伊良湖" },
      { code: "minamichita", name: "南知多・日間賀島・篠島" },
      { code: "chita", name: "セントレア・東海・半田・知多" },
    ],
  },
  {
    code: "hukuoka",
    name: "福岡県",
    subAreas: [
      { code: "fukuoka", name: "博多・キャナルシティ・海の中道・太宰府" },
      { code: "kitakyusyu", name: "北九州" },
      { code: "kurume", name: "久留米・甘木・原鶴温泉" },
    ],
  },
  {
    code: "okinawa",
    name: "沖縄県",
    subAreas: [
      { code: "nahashi", name: "那覇" },
      { code: "hokubu", name: "恩納・名護・本部・今帰仁" },
      { code: "chubu", name: "宜野湾・北谷・読谷・沖縄市・うるま" },
      { code: "Miyako", name: "宮古島・伊良部島" },
      { code: "ritou", name: "石垣・西表・小浜島" },
    ],
  },
  {
    code: "ooita",
    name: "大分県",
    subAreas: [
      { code: "beppu", name: "別府・日出" },
      { code: "yufuin", name: "湯布院・湯平" },
      { code: "oita", name: "大分" },
    ],
  },
  {
    code: "kumamoto",
    name: "熊本県",
    subAreas: [
      { code: "kumamoto", name: "熊本" },
      { code: "aso", name: "阿蘇" },
      { code: "kurokawa", name: "黒川温泉・杖立" },
    ],
  },
  {
    code: "kagoshima",
    name: "鹿児島県",
    subAreas: [
      { code: "kagoshima", name: "鹿児島・桜島" },
      { code: "oosumi", name: "霧島・国分・鹿児島空港" },
      { code: "nansatsu", name: "指宿・枕崎・南さつま" },
      { code: "yakushima", name: "屋久島" },
    ],
  },
];
