// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

export interface CreateOrderInput {
  /**
   * @minItems 1
   * @maxItems 20
   */
  items: {
    tradelineId: string;
    /**
     * @minItems 1
     * @maxItems 10
     */
    authorizedUsers: {
      firstName: string;
      lastName: string;
      dateOfBirth: string;
      ssnLast4: string;
      address: string;
      city: string;
      state: string;
      zip: string;
      phone?: string;
      email?: string;
    }[];
  }[];
  crypto: string;
  network: string;
  txHash: string;
}
export interface CreateOrderOutput {
  orderId: string;
  status: string;
  createdAt: string;
  total: number;
}
export function createOrder(input: CreateOrderInput): Promise<CreateOrderOutput> {
  return api.post<CreateOrderOutput>(`/api/public/app-orders`, input);
}

export interface DeleteAccountOutput {
  deleted: boolean;
}
export function deleteAccount(): Promise<DeleteAccountOutput> {
  return api.delete<DeleteAccountOutput>(`/api/public/app-account`);
}

export interface GetAccountOutput {
  fullName: string;
  email: string;
  phone: string | null;
}
export function getAccount(): Promise<GetAccountOutput> {
  return api.get<GetAccountOutput>(`/api/public/app-account`);
}

export interface GetAppInfoOutput {
  paymentOptions: {
    crypto: string;
    network: string;
    address: string;
  }[];
  support: {
    whatsappUrl: string;
    telegramUrl: string;
  };
  privacyUrl: string;
}
export function getAppInfo(): Promise<GetAppInfoOutput> {
  return api.get<GetAppInfoOutput>(`/api/public/app-info`);
}

export interface ListOrdersOutput {
  orders: {
    id: string;
    createdAt: string;
    total: number;
    status: string;
    statusReason: string | null;
    paymentStatus: string;
    paidWith: string;
    items: {
      tradelineId: string;
      name: string;
    }[];
  }[];
}
export function listOrders(): Promise<ListOrdersOutput> {
  return api.get<ListOrdersOutput>(`/api/public/app-orders`);
}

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

export interface SendWelcomeEmailOutput {
  sent: boolean;
}
export function sendWelcomeEmail(): Promise<SendWelcomeEmailOutput> {
  return api.post<SendWelcomeEmailOutput>(`/api/public/app-account`);
}
