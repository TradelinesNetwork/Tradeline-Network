import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

import { TRADELINES } from "../src/data/tradelines.js";
import { authorizedUserListings, isDue } from "../src/lib/tradeline-listings.ts";

describe("shared listing inventory", () => {
  test("website copy matches the source inventory", () => {
    expect(readFileSync("public/assets/js/tradelines-data.js", "utf8")).toBe(readFileSync("src/data/tradelines.js", "utf8"));
  });

  test("phone listings keep the exact listing price", () => {
    const now = new Date(2026, 11, 18, 12);
    const listings = authorizedUserListings(TRADELINES, now);
    expect(listings.length).toBeGreaterThan(0);
    for (const l of listings) expect(l.price).toBe(TRADELINES.find((t) => t.id === l.id).price);
    expect(listings.find((l) => l.id === "AX-2601").price).toBe(170);
  });

  test("phone listings leave out packages and listings past their purchase date", () => {
    const rows = [
      { id: "A", bank: "Chase", limit: 1000, age: 2, deadline: "Dec 19", price: 100, stock: 1 },
      { id: "B", bank: "Chase", limit: 1000, age: 2, deadline: "Dec 10", price: 100, stock: 1 },
      { id: "C", bank: "Primary Auto Loan", pkg: true, deadline: "Ongoing", price: 320, stock: 1 },
    ];
    const now = new Date(2026, 11, 18, 12);
    expect(authorizedUserListings(rows, now).map((l) => l.id)).toEqual(["A"]);
    expect(isDue({ deadline: "Dec 18" }, now)).toBe(false);
  });
});
