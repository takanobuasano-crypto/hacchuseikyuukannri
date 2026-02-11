import { NextResponse } from "next/server";
import { getCacheStatus } from "@/lib/jleague/cache";

export async function GET() {
  try {
    const status = getCacheStatus();
    return NextResponse.json(status);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
