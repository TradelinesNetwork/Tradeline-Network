// Turns the shared inventory into the authorized-user listings the phone app shows.
// Prices pass through untouched: the listing price is the price everywhere.
import type { RawTradeline } from "../data/tradelines";

const MONTHS: Record<string, number> = {
  Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11,
};

/** Same rule as the website marketplace: "Dec 19" means the end of that day in the current cycle. */
export function deadlineDate(label: string | undefined, now: Date = new Date()): Date | null {
  const m = String(label ?? "").trim().match(/^([A-Za-z]{3})\s+(\d{1,2})$/);
  if (!m) return null;
  const mon = MONTHS[m[1]![0]!.toUpperCase() + m[1]!.slice(1, 3).toLowerCase()];
  if (mon === undefined) return null;
  let d = new Date(now.getFullYear(), mon, Number(m[2]), 23, 59, 59);
  // A deadline more than 6 months in the past belongs to next year's cycle.
  if (d.getTime() < now.getTime() - 182 * 864e5) d = new Date(now.getFullYear() + 1, mon, Number(m[2]), 23, 59, 59);
  return d;
}

export function isDue(t: Pick<RawTradeline, "deadline">, now: Date = new Date()): boolean {
  const d = deadlineDate(t.deadline, now);
  return !!d && d.getTime() < now.getTime();
}

export interface TradelineListing {
  id: string;
  bank: string;
  creditLimit: number;
  accountAgeYears: number;
  utilizationPercent: number | null;
  reportsTo: string;
  purchaseBy: string;
  price: number;
  spotsAvailable: number;
  note: string | null;
}

/** Authorized-user card listings that can still be bought; packages are not offered in the phone app. */
export function authorizedUserListings(rows: RawTradeline[], now: Date = new Date()): TradelineListing[] {
  return rows
    .filter((t) => !t.pkg && typeof t.limit === "number" && typeof t.age === "number" && !isDue(t, now))
    .map((t) => ({
      id: String(t.id),
      bank: t.bank,
      creditLimit: t.limit as number,
      accountAgeYears: t.age as number,
      utilizationPercent: typeof t.util === "number" ? t.util : null,
      reportsTo: t.reports ?? "",
      purchaseBy: t.deadline ?? "",
      price: t.price,
      spotsAvailable: Math.max(0, Number(t.stock) || 0),
      note: t.note ?? null,
    }));
}
