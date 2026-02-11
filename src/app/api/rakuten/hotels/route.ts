import { NextRequest, NextResponse } from "next/server";

const RAKUTEN_API_BASE =
  "https://app.rakuten.co.jp/services/api/Travel/VacantHotelSearch/20170426";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;

  const apiKey = process.env.RAKUTEN_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "楽天APIキーが設定されていません。.env.localにRAKUTEN_API_KEYを設定してください。" },
      { status: 500 }
    );
  }

  // パラメータを構築
  const params = new URLSearchParams({
    applicationId: apiKey,
    format: "json",
    largeClassCode: "japan",
  });

  // クエリパラメータを追加
  const allowedParams = [
    "checkinDate",
    "checkoutDate",
    "middleClassCode",
    "smallClassCode",
    "adultNum",
    "roomNum",
    "maxCharge",
    "minCharge",
    "squeezeCondition",
    "sort",
    "hits",
    "page",
  ];

  allowedParams.forEach((param) => {
    const value = searchParams.get(param);
    if (value) {
      params.set(param, value);
    }
  });

  try {
    const response = await fetch(`${RAKUTEN_API_BASE}?${params.toString()}`);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("Rakuten API error:", errorData);
      return NextResponse.json(
        {
          error: "楽天APIエラー",
          details: errorData,
        },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Failed to fetch from Rakuten API:", error);
    return NextResponse.json(
      { error: "楽天APIへの接続に失敗しました" },
      { status: 500 }
    );
  }
}
