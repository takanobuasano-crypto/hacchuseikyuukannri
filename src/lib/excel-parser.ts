import * as XLSX from "xlsx";
import path from "path";
import fs from "fs";

export interface PopRecord {
  受注日: string | null;
  "発送目安（営業日）": number;
  納期目安: string | null;
  完了日時: string | null;
  お届け希望日: string | null;
  受注区分: string;
  商品種別: string;
  注文ID: number;
  店コード: number;
  "お名前(名)": string;
  企業名: string;
  商品コード: string;
  商品名: string;
  個数: number;
  ショップ用メモ欄: string;
}

function excelDateToISO(value: unknown): string | null {
  if (value == null || value === "") return null;
  if (typeof value === "number") {
    const date = XLSX.SSF.parse_date_code(value);
    if (!date) return null;
    const y = date.y;
    const m = String(date.m).padStart(2, "0");
    const d = String(date.d).padStart(2, "0");
    const H = String(date.H).padStart(2, "0");
    const M = String(date.M).padStart(2, "0");
    const S = String(date.S).padStart(2, "0");
    if (date.H || date.M || date.S) {
      return `${y}-${m}-${d}T${H}:${M}:${S}`;
    }
    return `${y}-${m}-${d}`;
  }
  if (typeof value === "string") {
    const d = new Date(value);
    if (!isNaN(d.getTime())) return d.toISOString();
  }
  return null;
}

export function loadExcelData(): PopRecord[] {
  const filePath = path.join(process.cwd(), "POP2", "POPkanri.xlsx");
  if (!fs.existsSync(filePath)) {
    throw new Error(`Excel file not found: ${filePath}`);
  }

  let workbook: XLSX.WorkBook;
  try {
    const buffer = fs.readFileSync(filePath);
    workbook = XLSX.read(buffer, { type: "buffer" });
  } catch (e) {
    throw new Error(
      `Cannot read Excel file: ${filePath} - ${e instanceof Error ? e.message : e}`
    );
  }
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const raw: Record<string, unknown>[] = XLSX.utils.sheet_to_json(sheet, {
    raw: true,
  });

  return raw.map((row) => ({
    受注日: excelDateToISO(row["受注日"]),
    "発送目安（営業日）": Number(row["発送目安（営業日）"]) || 0,
    納期目安: excelDateToISO(row["納期目安"]),
    完了日時: excelDateToISO(row["完了日時"]),
    お届け希望日: excelDateToISO(row["お届け希望日"]),
    受注区分: String(row["受注区分"] ?? ""),
    商品種別: String(row["商品種別"] ?? ""),
    注文ID: Number(row["注文ID"]) || 0,
    店コード: Number(row["店コード"]) || 0,
    "お名前(名)": String(row["お名前(名)"] ?? ""),
    企業名: String(row["企業名"] ?? ""),
    商品コード: String(row["商品コード"] ?? ""),
    商品名: String(row["商品名"] ?? ""),
    個数: Number(row["個数"]) || 0,
    ショップ用メモ欄: String(row["ショップ用メモ欄"] ?? ""),
  }));
}
