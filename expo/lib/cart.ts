import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

import type { ListTradelinesOutput } from "./api.gen";
import type { CartLine } from "./money";

type Tradeline = ListTradelinesOutput["tradelines"][number];

const KEY = "tlmCart";
let lines: CartLine[] = [];
const listeners = new Set<() => void>();

function commit(next: CartLine[]) {
  lines = next;
  listeners.forEach((listener) => listener());
  // The cart survives closing the app; a failed write only costs that.
  AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => undefined);
}

void AsyncStorage.getItem(KEY)
  .then((raw) => {
    const saved: unknown = raw ? JSON.parse(raw) : [];
    if (Array.isArray(saved) && saved.length && !lines.length) {
      lines = saved as CartLine[];
      listeners.forEach((listener) => listener());
    }
  })
  .catch(() => undefined);

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const snapshot = () => lines;

export function useCart(): CartLine[] {
  return useSyncExternalStore(subscribe, snapshot, snapshot);
}

export function addToCart(t: Tradeline) {
  if (lines.some((line) => line.id === t.id)) return;
  commit([
    ...lines,
    {
      id: t.id,
      bank: t.bank,
      price: t.price,
      qty: 1,
      maxQty: Math.max(1, Math.min(10, t.spotsAvailable)),
      creditLimit: t.creditLimit,
      accountAgeYears: t.accountAgeYears,
      purchaseBy: t.purchaseBy,
    },
  ]);
}

export function setSpots(id: string, qty: number) {
  commit(lines.map((line) => (line.id === id ? { ...line, qty: Math.max(1, Math.min(line.maxQty, Math.round(qty))) } : line)));
}

export function removeFromCart(id: string): CartLine | undefined {
  const removed = lines.find((line) => line.id === id);
  commit(lines.filter((line) => line.id !== id));
  return removed;
}

export function restoreToCart(line: CartLine) {
  if (!lines.some((existing) => existing.id === line.id)) commit([...lines, line]);
}
