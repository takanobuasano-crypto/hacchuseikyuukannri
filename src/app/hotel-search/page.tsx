"use client";

import { useState, useMemo, useCallback } from "react";
import { AREAS } from "@/lib/rakuten/areas";
import type {
  Hotel,
  Room,
  SearchFilters,
  MealPlan,
  SortOption,
  RakutenHotelResponse,
  RakutenHotel,
} from "@/lib/rakuten/types";

// トイレなしを示すキーワード（これらがなければトイレありと判定）
const NO_TOILET_KEYWORDS = [
  "トイレなし",
  "トイレ無し",
  "トイレ無",
  "共用トイレ",
  "共同トイレ",
  "バス・トイレなし",
  "バストイレなし",
  "バス無し",
  "バスなし",
];

function hasToiletInRoom(roomName: string, hotelSpecial: string): boolean {
  const combinedText = `${roomName} ${hotelSpecial}`;
  // トイレなしのキーワードがなければトイレありと判定
  return !NO_TOILET_KEYWORDS.some((keyword) => combinedText.includes(keyword));
}

// 楽天APIレスポンスをアプリ用の型に変換
function transformRakutenResponse(data: RakutenHotelResponse): Hotel[] {
  if (!data.hotels) return [];

  return data.hotels.map((item: RakutenHotel) => {
    const basicInfo = item.hotel.find((h) => h.hotelBasicInfo)?.hotelBasicInfo;

    // roomInfoを持つエントリを取得
    const roomInfoEntries = item.hotel.filter((h) => h.roomInfo);

    const rooms: Room[] = [];

    for (const entry of roomInfoEntries) {
      const roomInfoArray = entry.roomInfo;
      if (!roomInfoArray || !Array.isArray(roomInfoArray)) continue;

      // roomInfoArray内のroomBasicInfoとdailyChargeを探す
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const roomBasicEntry = roomInfoArray.find((r: any) => r.roomBasicInfo);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const dailyChargeEntry = roomInfoArray.find((r: any) => r.dailyCharge);

      if (roomBasicEntry?.roomBasicInfo && dailyChargeEntry?.dailyCharge) {
        const roomBasic = roomBasicEntry.roomBasicInfo;
        const dailyChargeData = dailyChargeEntry.dailyCharge;

        rooms.push({
          name: roomBasic.roomName || "",
          planName: roomBasic.planName || "",
          price: dailyChargeData.total || 0,
          pricePerPerson: dailyChargeData.chargeFlag === 0,
          hasBreakfast: roomBasic.withBreakfastFlag === 1,
          hasDinner: roomBasic.withDinnerFlag === 1,
          hasToilet: hasToiletInRoom(
            roomBasic.roomName || "",
            basicInfo?.hotelSpecial || ""
          ),
        });
      }
    }

    return {
      id: basicInfo?.hotelNo || 0,
      name: basicInfo?.hotelName || "",
      imageUrl: basicInfo?.hotelImageUrl || "",
      thumbnailUrl: basicInfo?.hotelThumbnailUrl || "",
      address: `${basicInfo?.address1 || ""} ${basicInfo?.address2 || ""}`,
      minCharge: basicInfo?.hotelMinCharge || 0,
      reviewScore: basicInfo?.reviewAverage || 0,
      reviewCount: basicInfo?.reviewCount || 0,
      rooms,
      features: basicInfo?.hotelSpecial || "",
      url: basicInfo?.hotelInformationUrl || "",
    };
  });
}

// 今日の日付を YYYY-MM-DD 形式で取得
function getTodayString(): string {
  const today = new Date();
  return today.toISOString().split("T")[0];
}

// 明日の日付を YYYY-MM-DD 形式で取得
function getTomorrowString(): string {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split("T")[0];
}

export default function HotelSearchPage() {
  // 検索条件
  const [checkinDate, setCheckinDate] = useState(getTodayString());
  const [checkoutDate, setCheckoutDate] = useState(getTomorrowString());
  const [middleClassCode, setMiddleClassCode] = useState("");
  const [smallClassCode, setSmallClassCode] = useState("");
  const [minPrice, setMinPrice] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<string>("");
  const [mealPlan, setMealPlan] = useState<MealPlan>("any");
  const [hasToilet, setHasToilet] = useState(false);
  const [adults, setAdults] = useState(2);
  const [rooms, setRooms] = useState(1);

  // 検索結果
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [hasSearched, setHasSearched] = useState(false);

  // ソート
  const [sortBy, setSortBy] = useState<SortOption>("recommended");

  // 選択された地域のサブエリア
  const selectedArea = AREAS.find((a) => a.code === middleClassCode);
  const subAreas = selectedArea?.subAreas || [];

  // 検索実行
  const handleSearch = useCallback(async () => {
    if (!checkinDate || !checkoutDate) {
      setError("チェックイン・チェックアウト日を入力してください");
      return;
    }

    if (!middleClassCode || !smallClassCode) {
      setError("地域とエリアを選択してください");
      return;
    }

    setLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      const params = new URLSearchParams({
        checkinDate,
        checkoutDate,
        middleClassCode,
        smallClassCode,
        adultNum: adults.toString(),
        roomNum: rooms.toString(),
        hits: "30",
      });

      if (minPrice) {
        params.set("minCharge", minPrice);
      }

      if (maxPrice) {
        params.set("maxCharge", maxPrice);
      }

      // 食事プランの条件
      if (mealPlan === "breakfast") {
        params.set("squeezeCondition", "breakfast");
      } else if (mealPlan === "dinner") {
        params.set("squeezeCondition", "dinner");
      } else if (mealPlan === "both") {
        params.set("squeezeCondition", "breakfast,dinner");
      }

      // ソート条件
      if (sortBy === "priceAsc") {
        params.set("sort", "+roomCharge");
      } else if (sortBy === "priceDesc") {
        params.set("sort", "-roomCharge");
      }

      const response = await fetch(`/api/rakuten/hotels?${params.toString()}`);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "検索に失敗しました");
      }

      const data = await response.json();
      let transformedHotels = transformRakutenResponse(data);

      // クライアント側フィルタリング
      // 食事なしの場合
      if (mealPlan === "none") {
        transformedHotels = transformedHotels.map((hotel) => ({
          ...hotel,
          rooms: hotel.rooms.filter((r) => !r.hasBreakfast && !r.hasDinner),
        }));
        transformedHotels = transformedHotels.filter(
          (hotel) => hotel.rooms.length > 0
        );
      }

      // トイレ有りの場合
      if (hasToilet) {
        transformedHotels = transformedHotels.map((hotel) => ({
          ...hotel,
          rooms: hotel.rooms.filter((r) => r.hasToilet),
        }));
        transformedHotels = transformedHotels.filter(
          (hotel) => hotel.rooms.length > 0
        );
      }

      setHotels(transformedHotels);
      setTotalCount(data.pagingInfo?.recordCount || transformedHotels.length);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "予期せぬエラーが発生しました"
      );
      setHotels([]);
    } finally {
      setLoading(false);
    }
  }, [
    checkinDate,
    checkoutDate,
    middleClassCode,
    smallClassCode,
    minPrice,
    maxPrice,
    mealPlan,
    hasToilet,
    adults,
    rooms,
    sortBy,
  ]);

  // ソート後のホテル一覧
  const sortedHotels = useMemo(() => {
    const sorted = [...hotels];
    if (sortBy === "reviewDesc") {
      sorted.sort((a, b) => b.reviewScore - a.reviewScore);
    }
    return sorted;
  }, [hotels, sortBy]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-indigo-50 to-purple-100">
      {/* ヘッダー */}
      <header className="bg-white/60 backdrop-blur-xl border-b border-white/40 shadow-lg">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <h1 className="text-2xl font-bold text-indigo-900">
            宿泊先検索
          </h1>
          <p className="text-indigo-600 mt-1">楽天トラベルで宿を探す</p>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* 検索フォーム */}
        <div className="bg-white/60 backdrop-blur-xl rounded-2xl shadow-xl shadow-indigo-500/10 border border-white/40 p-6 mb-8">
          <h2 className="text-lg font-semibold text-indigo-900 mb-4">
            検索条件
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* 日付 */}
            <div>
              <label className="block text-sm font-medium text-indigo-700 mb-1">
                チェックイン
              </label>
              <input
                type="date"
                value={checkinDate}
                onChange={(e) => setCheckinDate(e.target.value)}
                min={getTodayString()}
                className="w-full px-3 py-2 bg-white/80 border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-indigo-700 mb-1">
                チェックアウト
              </label>
              <input
                type="date"
                value={checkoutDate}
                onChange={(e) => setCheckoutDate(e.target.value)}
                min={checkinDate}
                className="w-full px-3 py-2 bg-white/80 border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-all"
              />
            </div>

            {/* 地域 */}
            <div>
              <label className="block text-sm font-medium text-indigo-700 mb-1">
                都道府県
              </label>
              <select
                value={middleClassCode}
                onChange={(e) => {
                  setMiddleClassCode(e.target.value);
                  setSmallClassCode("");
                }}
                className="w-full px-3 py-2 bg-white/80 border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-all"
              >
                <option value="">選択してください</option>
                {AREAS.map((area) => (
                  <option key={area.code} value={area.code}>
                    {area.name}
                  </option>
                ))}
              </select>
            </div>

            {/* エリア */}
            {subAreas.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-indigo-700 mb-1">
                  エリア
                </label>
                <select
                  value={smallClassCode}
                  onChange={(e) => setSmallClassCode(e.target.value)}
                  className="w-full px-3 py-2 bg-white/80 border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-all"
                >
                  <option value="">選択してください</option>
                  {subAreas.map((sub) => (
                    <option key={sub.code} value={sub.code}>
                      {sub.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* 金額範囲 */}
            <div>
              <label className="block text-sm font-medium text-indigo-700 mb-1">
                最低料金
              </label>
              <input
                type="number"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="例: 5000"
                className="w-full px-3 py-2 bg-white/80 border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-indigo-700 mb-1">
                最高料金
              </label>
              <input
                type="number"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="例: 20000"
                className="w-full px-3 py-2 bg-white/80 border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-all"
              />
            </div>

            {/* 人数・部屋数 */}
            <div>
              <label className="block text-sm font-medium text-indigo-700 mb-1">
                大人人数
              </label>
              <select
                value={adults}
                onChange={(e) => setAdults(Number(e.target.value))}
                className="w-full px-3 py-2 bg-white/80 border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-all"
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n}人
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-indigo-700 mb-1">
                部屋数
              </label>
              <select
                value={rooms}
                onChange={(e) => setRooms(Number(e.target.value))}
                className="w-full px-3 py-2 bg-white/80 border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-all"
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n}室
                  </option>
                ))}
              </select>
            </div>

            {/* 食事プラン */}
            <div>
              <label className="block text-sm font-medium text-indigo-700 mb-1">
                食事
              </label>
              <select
                value={mealPlan}
                onChange={(e) => setMealPlan(e.target.value as MealPlan)}
                className="w-full px-3 py-2 bg-white/80 border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-all"
              >
                <option value="any">指定なし</option>
                <option value="breakfast">朝食付き</option>
                <option value="dinner">夕食付き</option>
                <option value="both">朝夕食付き</option>
                <option value="none">食事なし</option>
              </select>
            </div>

            {/* トイレ有無 */}
            <div className="flex items-center pt-6">
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasToilet}
                  onChange={(e) => setHasToilet(e.target.checked)}
                  className="w-5 h-5 text-indigo-600 border-indigo-300 rounded focus:ring-indigo-400"
                />
                <span className="ml-2 text-sm font-medium text-indigo-700">
                  部屋にトイレあり
                </span>
              </label>
            </div>
          </div>

          {/* 検索ボタン */}
          <div className="mt-6">
            <button
              onClick={handleSearch}
              disabled={loading}
              className="w-full md:w-auto px-8 py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-semibold rounded-lg shadow-lg hover:from-indigo-600 hover:to-purple-600 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  検索中...
                </span>
              ) : (
                "検索する"
              )}
            </button>
          </div>
        </div>

        {/* エラー表示 */}
        {error && (
          <div className="bg-red-100 border border-red-300 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* 検索結果 */}
        {hasSearched && !loading && !error && (
          <>
            {/* ソート・件数 */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-4">
              <p className="text-indigo-700">
                <span className="font-semibold">{sortedHotels.length}</span>
                件の宿泊施設が見つかりました
                {totalCount > sortedHotels.length && (
                  <span className="text-sm text-indigo-500 ml-2">
                    (全{totalCount}件中)
                  </span>
                )}
              </p>

              <div className="flex items-center gap-2">
                <label className="text-sm text-indigo-700">並び替え:</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="px-3 py-1.5 bg-white/80 border border-indigo-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-400 focus:border-transparent"
                >
                  <option value="recommended">おすすめ順</option>
                  <option value="priceAsc">料金が安い順</option>
                  <option value="priceDesc">料金が高い順</option>
                  <option value="reviewDesc">評価が高い順</option>
                </select>
              </div>
            </div>

            {/* ホテル一覧 */}
            {sortedHotels.length === 0 ? (
              <div className="bg-white/60 backdrop-blur-xl rounded-2xl shadow-xl shadow-indigo-500/10 border border-white/40 p-8 text-center">
                <p className="text-indigo-600">
                  条件に合う宿泊施設が見つかりませんでした。
                </p>
                <p className="text-indigo-500 text-sm mt-2">
                  検索条件を変更してお試しください。
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {sortedHotels.map((hotel) => (
                  <div
                    key={hotel.id}
                    className="bg-white/60 backdrop-blur-xl rounded-2xl shadow-xl shadow-indigo-500/10 border border-white/40 overflow-hidden hover:shadow-2xl transition-shadow"
                  >
                    <div className="flex flex-col md:flex-row">
                      {/* 画像 */}
                      <div className="md:w-64 h-48 md:h-auto flex-shrink-0">
                        {hotel.thumbnailUrl ? (
                          <img
                            src={hotel.thumbnailUrl}
                            alt={hotel.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-indigo-100 flex items-center justify-center">
                            <span className="text-indigo-400">No Image</span>
                          </div>
                        )}
                      </div>

                      {/* 情報 */}
                      <div className="flex-1 p-6">
                        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                          <div className="flex-1">
                            <h3 className="text-xl font-bold text-indigo-900 mb-2">
                              {hotel.name}
                            </h3>
                            <p className="text-sm text-indigo-600 mb-3">
                              {hotel.address}
                            </p>

                            {/* 評価 */}
                            {hotel.reviewScore > 0 && (
                              <div className="flex items-center gap-2 mb-3">
                                <span className="bg-indigo-500 text-white text-sm font-semibold px-2 py-0.5 rounded">
                                  {hotel.reviewScore.toFixed(1)}
                                </span>
                                <span className="text-sm text-indigo-600">
                                  ({hotel.reviewCount}件のレビュー)
                                </span>
                              </div>
                            )}

                            {/* 特徴 */}
                            {hotel.features && (
                              <p className="text-sm text-indigo-700 line-clamp-2 mb-3">
                                {hotel.features}
                              </p>
                            )}

                            {/* プラン一覧（最大3件） */}
                            {hotel.rooms.length > 0 && (
                              <div className="space-y-2">
                                <p className="text-sm font-medium text-indigo-700">
                                  プラン例:
                                </p>
                                {hotel.rooms.slice(0, 3).map((room, idx) => (
                                  <div
                                    key={idx}
                                    className="text-sm bg-indigo-50 rounded-lg p-2"
                                  >
                                    <p className="font-medium text-indigo-800 truncate">
                                      {room.planName}
                                    </p>
                                    <div className="flex flex-wrap items-center gap-2 mt-1">
                                      <span className="text-indigo-600 font-bold">
                                        ¥{room.price.toLocaleString()}
                                        <span className="font-normal text-xs">
                                          {room.pricePerPerson
                                            ? "/人"
                                            : "/室"}
                                        </span>
                                      </span>
                                      {room.hasBreakfast && (
                                        <span className="bg-orange-100 text-orange-700 text-xs px-1.5 py-0.5 rounded">
                                          朝食付
                                        </span>
                                      )}
                                      {room.hasDinner && (
                                        <span className="bg-purple-100 text-purple-700 text-xs px-1.5 py-0.5 rounded">
                                          夕食付
                                        </span>
                                      )}
                                      {room.hasToilet && (
                                        <span className="bg-green-100 text-green-700 text-xs px-1.5 py-0.5 rounded">
                                          トイレ付
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                ))}
                                {hotel.rooms.length > 3 && (
                                  <p className="text-xs text-indigo-500">
                                    他 {hotel.rooms.length - 3} プラン
                                  </p>
                                )}
                              </div>
                            )}
                          </div>

                          {/* 料金・詳細ボタン */}
                          <div className="flex flex-col items-end gap-3">
                            <div className="text-right">
                              <p className="text-sm text-indigo-600">最安</p>
                              <p className="text-2xl font-bold text-indigo-900">
                                ¥{hotel.minCharge.toLocaleString()}
                                <span className="text-sm font-normal">〜</span>
                              </p>
                            </div>
                            <a
                              href={hotel.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-6 py-2 bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-semibold rounded-lg shadow hover:from-indigo-600 hover:to-purple-600 active:scale-95 transition-all text-sm"
                            >
                              詳細を見る
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* 初期状態 */}
        {!hasSearched && !loading && (
          <div className="bg-white/60 backdrop-blur-xl rounded-2xl shadow-xl shadow-indigo-500/10 border border-white/40 p-8 text-center">
            <div className="text-6xl mb-4">🏨</div>
            <p className="text-indigo-700 font-medium">
              条件を入力して検索してください
            </p>
            <p className="text-indigo-500 text-sm mt-2">
              日程、地域、予算などを指定して宿を探せます
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
