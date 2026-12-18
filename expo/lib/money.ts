/** The listing price exactly as listed: cents only when the price has them. */
export function money(amount: number): string {
  const v = Number(amount) || 0;
  const [whole, cents] = (Number.isInteger(v) ? String(v) : v.toFixed(2)).split(".");
  return `$${(whole ?? "0").replace(/\B(?=(\d{3})+(?!\d))/g, ",")}${cents ? `.${cents}` : ""}`;
}

export interface CartLine {
  id: string;
  bank: string;
  price: number;
  qty: number;
  maxQty: number;
  creditLimit: number;
  accountAgeYears: number;
  purchaseBy: string;
}

/** Listing price times spots, with no fee added: the same total the website shows. */
export function cartSubtotal(lines: readonly CartLine[]): number {
  return lines.reduce((sum, line) => sum + line.price * line.qty, 0);
}

export function cartSpots(lines: readonly CartLine[]): number {
  return lines.reduce((sum, line) => sum + line.qty, 0);
}

/** Two letters for a card issuer, as on the website. */
export function bankInitials(bank: string): string {
  const parts = bank.trim().split(/\s+/).filter(Boolean);
  const first = parts[0] ?? "";
  const second = parts[1] ?? "";
  return (second ? first.charAt(0) + second.charAt(0) : first.slice(0, 2)).toUpperCase();
}
