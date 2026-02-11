// 楽天トラベルAPI リクエストパラメータ
export type VacantHotelSearchParams = {
  checkinDate: string; // YYYY-MM-DD
  checkoutDate: string; // YYYY-MM-DD
  largeClassCode?: string; // 大区分コード（例: japan）
  middleClassCode?: string; // 中区分コード（例: hokkaido）
  smallClassCode?: string; // 小区分コード
  adultNum?: number; // 大人人数 (1-99)
  roomNum?: number; // 部屋数 (1-10)
  maxCharge?: number; // 上限金額
  minCharge?: number; // 下限金額
  squeezeCondition?: string; // 絞込条件（breakfast, dinner等）
  sort?: string; // ソート条件
  hits?: number; // 取得件数 (1-30)
  page?: number; // ページ番号
};

// 楽天API レスポンス
export type RakutenHotelResponse = {
  pagingInfo: {
    recordCount: number;
    pageCount: number;
    page: number;
    first: number;
    last: number;
  };
  hotels: RakutenHotel[];
};

export type RakutenHotel = {
  hotel: HotelInfo[];
};

export type HotelInfo = {
  hotelBasicInfo?: HotelBasicInfo;
  hotelRatingInfo?: HotelRatingInfo;
  roomInfo?: RoomInfo[];
};

export type HotelBasicInfo = {
  hotelNo: number;
  hotelName: string;
  hotelInformationUrl: string;
  hotelMinCharge: number;
  latitude: number;
  longitude: number;
  postalCode: string;
  address1: string;
  address2: string;
  telephoneNo: string;
  hotelImageUrl: string;
  hotelThumbnailUrl: string;
  reviewCount: number;
  reviewAverage: number;
  hotelSpecial: string;
};

export type HotelRatingInfo = {
  serviceAverage: number;
  locationAverage: number;
  roomAverage: number;
  equipmentAverage: number;
  bathAverage: number;
  mealAverage: number;
};

export type RoomInfo = {
  roomBasicInfo: {
    roomName: string;
    planName: string;
    roomClass: string;
    withDinnerFlag: 0 | 1;
    withBreakfastFlag: 0 | 1;
  };
  dailyCharge: {
    stayDate: string;
    rakutenCharge: number;
    total: number;
    chargeFlag: 0 | 1; // 0: 1人あたり, 1: 1室あたり
  };
};

// アプリケーション用の整形済み型
export type Hotel = {
  id: number;
  name: string;
  imageUrl: string;
  thumbnailUrl: string;
  address: string;
  minCharge: number;
  reviewScore: number;
  reviewCount: number;
  rooms: Room[];
  features: string;
  url: string;
};

export type Room = {
  name: string;
  planName: string;
  price: number;
  pricePerPerson: boolean;
  hasBreakfast: boolean;
  hasDinner: boolean;
  hasToilet: boolean;
};

export type SearchFilters = {
  checkinDate: string;
  checkoutDate: string;
  minPrice: number | null;
  maxPrice: number | null;
  mealPlan: MealPlan;
  hasToilet: boolean;
  middleClassCode: string;
  smallClassCode: string;
  adults: number;
  rooms: number;
};

export type MealPlan = "any" | "breakfast" | "dinner" | "both" | "none";

export type SortOption =
  | "recommended"
  | "priceAsc"
  | "priceDesc"
  | "reviewDesc";
