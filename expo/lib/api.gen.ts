// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

export interface ListTradelinesOutput {
  tradelines: {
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
  }[];
}
export function listTradelines(): Promise<ListTradelinesOutput> {
  return api.get<ListTradelinesOutput>(`/api/public/tradelines`);
}
