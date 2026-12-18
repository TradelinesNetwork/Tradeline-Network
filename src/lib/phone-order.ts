// Turns what the phone app sends (listing ids and one person per spot) into the order the
// website checkout records. Prices never come from the phone: each one is read from the listing.
import type { TradelineListing } from "./tradeline-listings";

export interface PhoneAuthorizedUser {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  ssnLast4: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  phone?: string | undefined;
  email?: string | undefined;
}

export interface PhoneOrderItem {
  tradelineId: string;
  authorizedUsers: PhoneAuthorizedUser[];
}

export class PhoneOrderError extends Error {}

export function buildOrderItems(items: PhoneOrderItem[], listings: TradelineListing[]) {
  const seen = new Set<string>();
  const rows = items.flatMap((item) => {
    const listing = listings.find((l) => l.id === item.tradelineId);
    if (!listing) throw new PhoneOrderError(`Tradeline ${item.tradelineId} is no longer available. Remove it from your cart.`);
    if (seen.has(listing.id)) throw new PhoneOrderError(`Tradeline ${listing.id} is in the order twice.`);
    seen.add(listing.id);
    if (item.authorizedUsers.length > listing.spotsAvailable) {
      throw new PhoneOrderError(`${listing.bank} ${listing.id} has only ${listing.spotsAvailable} spots left.`);
    }
    return item.authorizedUsers.map((au) => ({
      tradelineId: listing.id,
      // Same shape the website checkout stores, one row per spot.
      snapshot: {
        name: `${listing.bank} #${listing.id}`,
        limit: listing.creditLimit,
        age: String(listing.accountAgeYears),
        price: listing.price,
        qty: 1,
      },
      au: {
        first: au.firstName,
        last: au.lastName,
        dob: au.dateOfBirth,
        ssn: au.ssnLast4,
        addr: au.address,
        city: au.city,
        state: au.state,
        zip: au.zip,
        ...(au.phone ? { phone: au.phone } : {}),
        ...(au.email ? { email: au.email } : {}),
      },
    }));
  });
  if (rows.length > 20) throw new PhoneOrderError("An order can hold at most 20 spots.");
  const subtotal = rows.reduce((sum, row) => sum + row.snapshot.price, 0);
  return { items: rows, subtotal, fees: 0, total: subtotal };
}
