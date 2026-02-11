"use client";

import { useState, useEffect, useCallback, type JSX } from "react";

// 型定義
type City = {
  id: number;
  name: string;
  country: string;
  latitude: number;
  longitude: number;
  admin1?: string;
};

type SunData = {
  sunrise: string;
  sunset: string;
  dayLength: string;
  solarNoon: string;
};

type WeatherData = {
  temperature: number;
  temperatureMax: number;
  temperatureMin: number;
  weatherCode: number;
  humidity: number;
  windSpeed: number;
  precipitation: number;
};

// 天気コードから日本語と絵文字に変換
const getWeatherInfo = (code: number): { text: string; emoji: string } => {
  const weatherMap: Record<number, { text: string; emoji: string }> = {
    0: { text: "快晴", emoji: "☀️" },
    1: { text: "晴れ", emoji: "🌤️" },
    2: { text: "一部曇り", emoji: "⛅" },
    3: { text: "曇り", emoji: "☁️" },
    45: { text: "霧", emoji: "🌫️" },
    48: { text: "着氷性の霧", emoji: "🌫️" },
    51: { text: "弱い霧雨", emoji: "🌧️" },
    53: { text: "霧雨", emoji: "🌧️" },
    55: { text: "強い霧雨", emoji: "🌧️" },
    61: { text: "弱い雨", emoji: "🌧️" },
    63: { text: "雨", emoji: "🌧️" },
    65: { text: "強い雨", emoji: "🌧️" },
    71: { text: "弱い雪", emoji: "🌨️" },
    73: { text: "雪", emoji: "🌨️" },
    75: { text: "強い雪", emoji: "🌨️" },
    80: { text: "にわか雨", emoji: "🌦️" },
    81: { text: "にわか雨", emoji: "🌦️" },
    82: { text: "激しいにわか雨", emoji: "⛈️" },
    95: { text: "雷雨", emoji: "⛈️" },
    96: { text: "雹を伴う雷雨", emoji: "⛈️" },
    99: { text: "激しい雷雨", emoji: "⛈️" },
  };
  return weatherMap[code] || { text: "不明", emoji: "❓" };
};

// 日付フォーマット
const formatDateKey = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatDisplayDate = (date: Date): string => {
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
};

const getDaysInMonth = (year: number, month: number): number => {
  return new Date(year, month + 1, 0).getDate();
};

const getFirstDayOfMonth = (year: number, month: number): number => {
  return new Date(year, month, 1).getDay();
};

const isSameDay = (date1: Date, date2: Date): boolean => {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
};

const isToday = (date: Date): boolean => {
  return isSameDay(date, new Date());
};

// 時刻を日本時間（JST）に変換
const formatTimeJST = (isoString: string): string => {
  const date = new Date(isoString);
  return date.toLocaleTimeString("ja-JP", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Tokyo",
  });
};

export default function SunWeatherPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<City[]>([]);
  const [selectedCity, setSelectedCity] = useState<City | null>(null);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [sunData, setSunData] = useState<SunData | null>(null);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);

  // 都市検索
  const searchCities = useCallback(async (query: string) => {
    if (query.length < 2) {
      setSearchResults([]);
      return;
    }
    setSearchLoading(true);
    try {
      const res = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=ja&format=json`
      );
      const data = await res.json();
      setSearchResults(data.results || []);
    } catch (error) {
      console.error("City search failed:", error);
      setSearchResults([]);
    } finally {
      setSearchLoading(false);
    }
  }, []);

  // 検索クエリが変更されたら検索実行（デバウンス）
  useEffect(() => {
    const timer = setTimeout(() => {
      searchCities(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, searchCities]);

  // 都市と日付が選択されたらデータ取得
  useEffect(() => {
    if (!selectedCity) return;

    const fetchData = async () => {
      setLoading(true);
      const dateStr = formatDateKey(selectedDate);
      const { latitude, longitude } = selectedCity;

      try {
        // 日の出・日の入りと天気を並列で取得
        const [sunRes, weatherRes] = await Promise.all([
          fetch(
            `https://api.sunrise-sunset.org/json?lat=${latitude}&lng=${longitude}&date=${dateStr}&formatted=0`
          ),
          fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum&hourly=temperature_2m,relative_humidity_2m,wind_speed_10m&timezone=auto&start_date=${dateStr}&end_date=${dateStr}`
          ),
        ]);

        const sunJson = await sunRes.json();
        const weatherJson = await weatherRes.json();

        if (sunJson.status === "OK") {
          const results = sunJson.results;
          // 日照時間を計算
          const sunrise = new Date(results.sunrise);
          const sunset = new Date(results.sunset);
          const diffMs = sunset.getTime() - sunrise.getTime();
          const hours = Math.floor(diffMs / (1000 * 60 * 60));
          const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

          setSunData({
            sunrise: results.sunrise,
            sunset: results.sunset,
            dayLength: `${hours}時間${minutes}分`,
            solarNoon: results.solar_noon,
          });
        }

        if (weatherJson.daily) {
          // 12時頃のデータを取得
          const hourlyIndex = 12;
          setWeatherData({
            temperature: weatherJson.hourly?.temperature_2m?.[hourlyIndex] ?? 0,
            temperatureMax: weatherJson.daily.temperature_2m_max[0],
            temperatureMin: weatherJson.daily.temperature_2m_min[0],
            weatherCode: weatherJson.daily.weather_code[0],
            humidity: weatherJson.hourly?.relative_humidity_2m?.[hourlyIndex] ?? 0,
            windSpeed: weatherJson.hourly?.wind_speed_10m?.[hourlyIndex] ?? 0,
            precipitation: weatherJson.daily.precipitation_sum[0],
          });
        }
      } catch (error) {
        console.error("Data fetch failed:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedCity, selectedDate]);

  // 都市選択
  const handleSelectCity = (city: City) => {
    setSelectedCity(city);
    setSearchResults([]);
    setSearchQuery(`${city.name}, ${city.country}`);
  };

  // 日付選択
  const handleSelectDate = (date: Date) => {
    setSelectedDate(date);
  };

  // 月移動
  const goToPreviousMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1)
    );
  };

  const goToNextMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1)
    );
  };

  const goToToday = () => {
    const today = new Date();
    setCurrentDate(today);
    handleSelectDate(today);
  };

  // カレンダーのセルを生成
  const renderCalendarCells = (): JSX.Element[] => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);

    const cells: JSX.Element[] = [];

    for (let i = 0; i < firstDay; i++) {
      cells.push(<div key={`empty-${i}`} className="h-11 sm:h-12" />);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const isSelected = isSameDay(date, selectedDate);
      const isTodayDate = isToday(date);

      cells.push(
        <button
          key={day}
          type="button"
          onClick={() => handleSelectDate(date)}
          className={`group relative flex h-11 sm:h-12 items-center justify-center rounded-xl text-sm font-medium transition-all duration-200
            ${
              isSelected
                ? "bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-lg shadow-orange-500/30 scale-105"
                : isTodayDate
                  ? "bg-amber-100 text-amber-700 hover:bg-amber-200 hover:scale-105"
                  : "text-slate-600 hover:bg-white/60 hover:shadow-md hover:scale-105"
            }
          `}
        >
          {day}
        </button>
      );
    }

    return cells;
  };

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-amber-100 via-orange-50 to-sky-100">
      {/* ヘッダー */}
      <header className="shrink-0 backdrop-blur-xl bg-white/70 border-b border-white/20 px-4 py-5 shadow-lg shadow-orange-500/5">
        <div className="mx-auto max-w-5xl">
          <h1 className="text-center text-2xl font-bold bg-gradient-to-r from-amber-600 via-orange-600 to-rose-600 bg-clip-text text-transparent tracking-wide">
            日の出・日の入り＆天気
          </h1>
        </div>
      </header>

      {/* メインコンテンツ */}
      <main className="flex-1 overflow-y-auto px-4 py-8">
        <div className="mx-auto max-w-5xl">
          {/* 都市検索 */}
          <div className="mb-6">
            <div className="rounded-2xl backdrop-blur-xl bg-white/60 p-5 sm:p-6 shadow-xl shadow-orange-500/10 border border-white/40">
              <label
                htmlFor="city-search"
                className="mb-2 block text-sm font-semibold text-slate-500"
              >
                都市を検索
              </label>
              <div className="relative">
                <input
                  id="city-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="例: 東京、New York、Paris"
                  className="w-full rounded-xl border-0 bg-white/80 px-4 py-3.5 text-slate-700 placeholder-slate-400 shadow-inner outline-none ring-2 ring-transparent transition-all focus:bg-white focus:ring-amber-400 focus:shadow-lg"
                />
                {searchLoading && (
                  <div className="absolute right-4 top-1/2 -translate-y-1/2">
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-amber-500 border-t-transparent" />
                  </div>
                )}
              </div>
              {/* 検索結果 */}
              {searchResults.length > 0 && (
                <div className="mt-3 rounded-xl bg-white/90 shadow-lg overflow-hidden">
                  {searchResults.map((city) => (
                    <button
                      key={city.id}
                      type="button"
                      onClick={() => handleSelectCity(city)}
                      className="w-full px-4 py-3 text-left hover:bg-amber-50 transition-colors border-b border-slate-100 last:border-b-0"
                    >
                      <span className="font-medium text-slate-700">
                        {city.name}
                      </span>
                      {city.admin1 && (
                        <span className="text-slate-500">, {city.admin1}</span>
                      )}
                      <span className="text-slate-400"> - {city.country}</span>
                    </button>
                  ))}
                </div>
              )}
              {/* 選択中の都市 */}
              {selectedCity && (
                <div className="mt-4 flex items-center gap-2">
                  <span className="rounded-full bg-gradient-to-r from-amber-400 to-orange-400 px-4 py-1.5 text-sm font-semibold text-white shadow-md">
                    {selectedCity.name}, {selectedCity.country}
                  </span>
                  <span className="text-xs text-slate-400">
                    ({selectedCity.latitude.toFixed(2)}°,{" "}
                    {selectedCity.longitude.toFixed(2)}°)
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-6 lg:flex-row">
            {/* カレンダー部分 */}
            <div className="w-full lg:w-1/2">
              <div className="rounded-2xl backdrop-blur-xl bg-white/60 p-5 sm:p-6 shadow-xl shadow-orange-500/10 border border-white/40">
                {/* 月ナビゲーション */}
                <div className="mb-5 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={goToPreviousMonth}
                    className="rounded-xl p-2.5 text-amber-600 transition-all hover:bg-amber-100 hover:shadow-md active:scale-95"
                    aria-label="前月"
                  >
                    <svg
                      className="h-5 w-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2.5}
                        d="M15 19l-7-7 7-7"
                      />
                    </svg>
                  </button>
                  <div className="flex items-center gap-3">
                    <h2 className="text-xl font-bold text-slate-700">
                      {currentDate.getFullYear()}年{currentDate.getMonth() + 1}月
                    </h2>
                    <button
                      type="button"
                      onClick={goToToday}
                      className="rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-1.5 text-xs font-semibold text-white shadow-md shadow-orange-500/30 transition-all hover:shadow-lg hover:scale-105 active:scale-95"
                    >
                      今日
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={goToNextMonth}
                    className="rounded-xl p-2.5 text-amber-600 transition-all hover:bg-amber-100 hover:shadow-md active:scale-95"
                    aria-label="次月"
                  >
                    <svg
                      className="h-5 w-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2.5}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </button>
                </div>

                {/* 曜日ヘッダー */}
                <div className="mb-3 grid grid-cols-7 gap-1">
                  {["日", "月", "火", "水", "木", "金", "土"].map(
                    (day, index) => (
                      <div
                        key={day}
                        className={`text-center text-xs font-bold tracking-wider ${
                          index === 0
                            ? "text-rose-400"
                            : index === 6
                              ? "text-sky-400"
                              : "text-slate-400"
                        }`}
                      >
                        {day}
                      </div>
                    )
                  )}
                </div>

                {/* カレンダーグリッド */}
                <div className="grid grid-cols-7 gap-1.5">
                  {renderCalendarCells()}
                </div>
              </div>
            </div>

            {/* 結果表示部分 */}
            <div className="w-full lg:w-1/2">
              <div className="rounded-2xl backdrop-blur-xl bg-white/60 p-5 sm:p-6 shadow-xl shadow-orange-500/10 border border-white/40">
                {/* 選択日表示 */}
                <div className="mb-5">
                  <h3 className="text-xl font-bold text-slate-700">
                    {formatDisplayDate(selectedDate)}
                  </h3>
                </div>

                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="h-10 w-10 animate-spin rounded-full border-4 border-amber-500 border-t-transparent" />
                  </div>
                ) : !selectedCity ? (
                  <div className="py-12 text-center text-slate-400">
                    都市を選択してください
                  </div>
                ) : (
                  <div className="space-y-5">
                    {/* 日の出・日の入り */}
                    {sunData && (
                      <div className="rounded-xl bg-gradient-to-br from-amber-50 to-orange-50 p-4 shadow-inner">
                        <h4 className="mb-3 font-bold text-amber-700 flex items-center gap-2">
                          <span className="text-xl">🌅</span> 日の出・日の入り
                        </h4>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-xs text-slate-500">日の出</p>
                            <p className="text-2xl font-bold text-amber-600">
                              {formatTimeJST(sunData.sunrise)}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500">日の入り</p>
                            <p className="text-2xl font-bold text-orange-600">
                              {formatTimeJST(sunData.sunset)}
                            </p>
                          </div>
                        </div>
                        <div className="mt-3 pt-3 border-t border-amber-200">
                          <p className="text-sm text-slate-600">
                            日照時間: <span className="font-semibold">{sunData.dayLength}</span>
                          </p>
                        </div>
                      </div>
                    )}

                    {/* 天気情報 */}
                    {weatherData && (
                      <div className="rounded-xl bg-gradient-to-br from-sky-50 to-cyan-50 p-4 shadow-inner">
                        <h4 className="mb-3 font-bold text-sky-700 flex items-center gap-2">
                          <span className="text-xl">
                            {getWeatherInfo(weatherData.weatherCode).emoji}
                          </span>{" "}
                          天気
                        </h4>
                        <div className="mb-3">
                          <p className="text-lg font-semibold text-slate-700">
                            {getWeatherInfo(weatherData.weatherCode).text}
                          </p>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-xs text-slate-500">気温</p>
                            <p className="text-2xl font-bold text-sky-600">
                              {weatherData.temperature.toFixed(1)}°C
                            </p>
                            <p className="text-xs text-slate-500">
                              {weatherData.temperatureMin.toFixed(1)}° /{" "}
                              {weatherData.temperatureMax.toFixed(1)}°
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500">湿度</p>
                            <p className="text-2xl font-bold text-cyan-600">
                              {weatherData.humidity}%
                            </p>
                          </div>
                        </div>
                        <div className="mt-3 pt-3 border-t border-sky-200 grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-xs text-slate-500">風速</p>
                            <p className="text-sm font-semibold text-slate-600">
                              {weatherData.windSpeed.toFixed(1)} km/h
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500">降水量</p>
                            <p className="text-sm font-semibold text-slate-600">
                              {weatherData.precipitation.toFixed(1)} mm
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
