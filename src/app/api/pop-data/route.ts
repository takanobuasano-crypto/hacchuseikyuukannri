import { NextRequest, NextResponse } from "next/server";
import { loadExcelData } from "@/lib/excel-parser";
import { calculateDashboard } from "@/lib/pop-calculations";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const workers = Number(params.get("workers")) || 3;
  const capacityPerPerson = Number(params.get("capacity")) || 5;

  try {
    const records = loadExcelData();
    const data = calculateDashboard(records, workers, capacityPerPerson);
    return NextResponse.json(data);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
