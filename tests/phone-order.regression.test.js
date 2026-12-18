import { describe, expect, test } from "bun:test";

import { buildOrderItems, PhoneOrderError } from "../src/lib/phone-order.ts";

const au = { firstName: "Dana", lastName: "Reyes", dateOfBirth: "1990-04-02", ssnLast4: "1234", address: "1 Main St", city: "Austin", state: "TX", zip: "78701" };
const listings = [
  { id: "AX-1", bank: "American Express", creditLimit: 25000, accountAgeYears: 25, utilizationPercent: null, reportsTo: "All 3 bureaus", purchaseBy: "Dec 19", price: 170, spotsAvailable: 2, note: null },
  { id: "CH-1", bank: "Chase", creditLimit: 9000, accountAgeYears: 4, utilizationPercent: 2, reportsTo: "All 3 bureaus", purchaseBy: "Dec 25", price: 249.5, spotsAvailable: 1, note: null },
];

describe("phone app orders", () => {
  test("the charge is the listing price for each spot, with no fee", () => {
    const order = buildOrderItems(
      [{ tradelineId: "AX-1", authorizedUsers: [au, au] }, { tradelineId: "CH-1", authorizedUsers: [au] }],
      listings,
    );
    expect(order.items.map((i) => i.snapshot.price)).toEqual([170, 170, 249.5]);
    expect(order.subtotal).toBe(589.5);
    expect(order.fees).toBe(0);
    expect(order.total).toBe(589.5);
    expect(order.items[0].snapshot.name).toBe("American Express #AX-1");
  });

  test("a listing that is gone, or more spots than are left, is refused", () => {
    expect(() => buildOrderItems([{ tradelineId: "ZZ-9", authorizedUsers: [au] }], listings)).toThrow(PhoneOrderError);
    expect(() => buildOrderItems([{ tradelineId: "CH-1", authorizedUsers: [au, au] }], listings)).toThrow(PhoneOrderError);
  });
});
