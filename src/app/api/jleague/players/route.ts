import { NextResponse } from "next/server";
import { readCache } from "@/lib/jleague/cache";

export async function GET() {
  try {
    const cached = readCache();
    if (!cached) {
      return NextResponse.json(
        { error: "データがまだ取得されていません。「データ同期」ボタンを押してください。" },
        { status: 404 }
      );
    }
    return NextResponse.json(cached);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
