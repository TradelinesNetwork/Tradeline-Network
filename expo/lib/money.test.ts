import { describe, expect, test } from "bun:test";

import { cartSubtotal, money, type CartLine } from "./money";

const line = (price: number, qty: number): CartLine => ({
  id: "X", bank: "Chase", price, qty, maxQty: 4, creditLimit: 1000, accountAgeYears: 2, purchaseBy: "Dec 19",
});

describe("listing prices in the phone app", () => {
  test("shows the price exactly as listed", () => {
    expect(money(170)).toBe("$170");
    expect(money(1099)).toBe("$1,099");
    expect(money(249.5)).toBe("$249.50");
  });

  test("cart total is price times spots with no fee", () => {
    expect(cartSubtotal([line(170, 2), line(75, 1)])).toBe(415);
    expect(cartSubtotal([])).toBe(0);
  });
});
