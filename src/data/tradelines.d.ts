export interface RawTradeline {
  id: string;
  bank: string;
  price: number;
  stock?: number;
  deadline?: string;
  limit?: number;
  age?: number;
  util?: number;
  reports?: string;
  note?: string;
  pkg?: boolean;
  unit?: string;
  lines?: string[];
}
export const TRADELINES: RawTradeline[];
