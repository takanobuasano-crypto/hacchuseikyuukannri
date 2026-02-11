import type { PopRecord } from "./excel-parser";

// --- Helper ---
function toDate(s: string | null): Date | null {
  if (!s) return null;
  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
}

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function diffDays(a: Date, b: Date): number {
  return Math.floor(
    (startOfDay(a).getTime() - startOfDay(b).getTime()) / 86400000
  );
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

// --- Types ---
export interface DashboardData {
  summary: Summary;
  workload: Workload;
  deadlineCategories: DeadlineCategories;
  urgentOrders: UrgentOrder[];
  leadTime: LeadTime | null;
  dailyBacklog: DailyPoint[];
  dailyFlow: DailyFlowPoint[];
  allOrders: OrderRow[];
  filterOptions: FilterOptions;
}

export interface Summary {
  incomplete: number;
  completed: number;
  total: number;
  overdueCount: number;
}

export interface Workload {
  wipCount: number;
  totalWorkdays: number;
  backlogDays: number;
  maxAge: number;
  todayOrderCount: number;
  todayOrderWorkdays: number;
  todayCompletedCount: number;
  todayCompletedWorkdays: number;
}

export interface DeadlineCategories {
  overdue: number;
  today: number;
  within3: number;
  over3: number;
}

export interface UrgentOrder {
  status: string;
  受注日: string;
  納期目安: string;
  注文ID: number;
  "お名前(名)": string;
  商品名: string;
  個数: number;
  daysUntilDeadline: number;
}

export interface LeadTime {
  mean: number;
  median: number;
  min: number;
  max: number;
}

export interface DailyPoint {
  date: string;
  backlog: number;
  count: number;
}

export interface DailyFlowPoint {
  date: string;
  ordered: number;
  completed: number;
}

export interface OrderRow {
  受注日: string;
  納期目安: string;
  受注区分: string;
  "お名前(名)": string;
  企業名: string;
  商品名: string;
  個数: number;
  ショップ用メモ欄: string;
  isOverdue: boolean;
  daysUntilDeadline: number | null;
}

export interface FilterOptions {
  categories: string[];
  products: string[];
  stores: string[];
}

// --- Main Calculation ---
export function calculateDashboard(
  records: PopRecord[],
  workers: number,
  capacityPerPerson: number
): DashboardData {
  const today = startOfDay(new Date());
  const dailyCapacity = workers * capacityPerPerson;

  // Split: incomplete vs completed
  const incomplete = records.filter((r) => !r.完了日時);
  const completedRecords = records.filter((r) => !!r.完了日時);

  // --- Summary ---
  const overdueList = incomplete.filter((r) => {
    const d = toDate(r.納期目安);
    return d && d < today;
  });

  const summary: Summary = {
    incomplete: incomplete.length,
    completed: completedRecords.length,
    total: records.length,
    overdueCount: overdueList.length,
  };

  // --- Workload ---
  const wip = records.filter((r) => toDate(r.受注日) && !r.完了日時);
  const totalWorkdays = wip.reduce(
    (s, r) => s + r["発送目安（営業日）"],
    0
  );
  const backlogDays = dailyCapacity > 0 ? totalWorkdays / dailyCapacity : 0;

  const ages = wip
    .map((r) => {
      const d = toDate(r.受注日);
      return d ? diffDays(today, d) : 0;
    })
    .filter((a) => a >= 0);
  const maxAge = ages.length > 0 ? Math.max(...ages) : 0;

  const todayOrders = records.filter((r) => {
    const d = toDate(r.受注日);
    return d && isSameDay(d, today);
  });
  const todayCompleted = records.filter((r) => {
    const d = toDate(r.完了日時);
    return d && isSameDay(d, today);
  });

  const workload: Workload = {
    wipCount: wip.length,
    totalWorkdays,
    backlogDays: Math.round(backlogDays * 10) / 10,
    maxAge,
    todayOrderCount: todayOrders.length,
    todayOrderWorkdays: todayOrders.reduce(
      (s, r) => s + r["発送目安（営業日）"],
      0
    ),
    todayCompletedCount: todayCompleted.length,
    todayCompletedWorkdays: todayCompleted.reduce(
      (s, r) => s + r["発送目安（営業日）"],
      0
    ),
  };

  // --- Deadline Categories (incomplete only) ---
  let overdue = 0,
    todayCat = 0,
    within3 = 0,
    over3 = 0;
  for (const r of incomplete) {
    const d = toDate(r.納期目安);
    if (!d) continue;
    const diff = diffDays(d, today);
    if (diff < 0) overdue++;
    else if (diff === 0) todayCat++;
    else if (diff <= 3) within3++;
    else over3++;
  }
  const deadlineCategories: DeadlineCategories = {
    overdue,
    today: todayCat,
    within3,
    over3,
  };

  // --- Urgent Orders (deadline <= 3 days, incomplete) ---
  const urgentOrders: UrgentOrder[] = incomplete
    .map((r) => {
      const d = toDate(r.納期目安);
      if (!d) return null;
      const diff = diffDays(d, today);
      if (diff > 3) return null;
      let status: string;
      if (diff < 0) status = "遅延";
      else if (diff === 0) status = "本日";
      else status = `残${diff}日`;
      return {
        status,
        受注日: r.受注日?.slice(0, 10) ?? "",
        納期目安: r.納期目安?.slice(0, 10) ?? "",
        注文ID: r.注文ID,
        "お名前(名)": r["お名前(名)"],
        商品名: r.商品名,
        個数: r.個数,
        daysUntilDeadline: diff,
      };
    })
    .filter((x): x is UrgentOrder => x !== null)
    .sort((a, b) => a.daysUntilDeadline - b.daysUntilDeadline);

  // --- Lead Time (completed only) ---
  const leadTimes = completedRecords
    .map((r) => {
      const start = toDate(r.受注日);
      const end = toDate(r.完了日時);
      if (!start || !end) return null;
      return (end.getTime() - start.getTime()) / 86400000;
    })
    .filter((x): x is number => x !== null && x >= 0);

  let leadTime: LeadTime | null = null;
  if (leadTimes.length > 0) {
    leadTimes.sort((a, b) => a - b);
    const mean =
      Math.round(
        (leadTimes.reduce((s, v) => s + v, 0) / leadTimes.length) * 10
      ) / 10;
    const median =
      Math.round(leadTimes[Math.floor(leadTimes.length / 2)] * 10) / 10;
    leadTime = {
      mean,
      median,
      min: Math.round(leadTimes[0] * 10) / 10,
      max: Math.round(leadTimes[leadTimes.length - 1] * 10) / 10,
    };
  }

  // --- Daily Backlog (30 days) ---
  const dailyBacklog: DailyPoint[] = [];
  for (let i = 30; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 86400000);
    const dEnd = new Date(d.getTime() + 86400000);
    let backlog = 0;
    let count = 0;
    for (const r of records) {
      const ordered = toDate(r.受注日);
      if (!ordered || ordered >= dEnd) continue;
      const done = toDate(r.完了日時);
      if (done && done < dEnd) continue;
      backlog += r["発送目安（営業日）"];
      count++;
    }
    dailyBacklog.push({
      date: d.toISOString().slice(5, 10),
      backlog,
      count,
    });
  }

  // --- Daily Flow (order vs complete, last 30 days) ---
  const flowMap = new Map<string, { ordered: number; completed: number }>();
  for (let i = 30; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 86400000);
    flowMap.set(d.toISOString().slice(5, 10), { ordered: 0, completed: 0 });
  }
  for (const r of records) {
    const od = toDate(r.受注日);
    if (od) {
      const key = od.toISOString().slice(5, 10);
      const entry = flowMap.get(key);
      if (entry) entry.ordered += r["発送目安（営業日）"];
    }
    const cd = toDate(r.完了日時);
    if (cd) {
      const key = cd.toISOString().slice(5, 10);
      const entry = flowMap.get(key);
      if (entry) entry.completed += r["発送目安（営業日）"];
    }
  }
  const dailyFlow: DailyFlowPoint[] = Array.from(flowMap.entries()).map(
    ([date, v]) => ({ date, ...v })
  );

  // --- All Orders (incomplete, for table) ---
  const allOrders: OrderRow[] = incomplete
    .map((r) => {
      const d = toDate(r.納期目安);
      const diff = d ? diffDays(d, today) : null;
      return {
        受注日: r.受注日?.slice(0, 10) ?? "",
        納期目安: r.納期目安?.slice(0, 10) ?? "",
        受注区分: r.受注区分,
        "お名前(名)": r["お名前(名)"],
        企業名: r.企業名,
        商品名: r.商品名,
        個数: r.個数,
        ショップ用メモ欄: r.ショップ用メモ欄,
        isOverdue: diff !== null && diff < 0,
        daysUntilDeadline: diff,
      };
    })
    .sort((a, b) => {
      if (!a.納期目安) return 1;
      if (!b.納期目安) return -1;
      return a.納期目安.localeCompare(b.納期目安);
    });

  // --- Filter Options ---
  const filterOptions: FilterOptions = {
    categories: [...new Set(incomplete.map((r) => r.受注区分).filter(Boolean))].sort(),
    products: [...new Set(incomplete.map((r) => r.商品名).filter(Boolean))].sort(),
    stores: [...new Set(incomplete.map((r) => r["お名前(名)"]).filter(Boolean))].sort(),
  };

  return {
    summary,
    workload,
    deadlineCategories,
    urgentOrders,
    leadTime,
    dailyBacklog,
    dailyFlow,
    allOrders,
    filterOptions,
  };
}
