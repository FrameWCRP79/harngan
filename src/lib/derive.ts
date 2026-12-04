import { breakdown, settle, transferKey } from "./money";
import type { Group, Satang, Transfer } from "./types";

export interface GroupStatus {
  total: Satang;
  transfers: Transfer[];
  open: Transfer[];
  settled: boolean;
}

export function groupStatus(g: Group): GroupStatus {
  const b = breakdown(g);
  const transfers = settle(b.net, g.members.map((m) => m.id));
  const open = transfers.filter((t) => !g.paid[transferKey(t)]);
  return {
    total: g.type === "bill" ? b.totals.total : b.totals.subtotal,
    transfers,
    open,
    settled: g.items.length > 0 && transfers.length > 0 && open.length === 0,
  };
}

/** Across all groups: what friends still owe "me" and what "I" still owe, matched by my name. */
export function myBalance(groups: Group[], myName: string): { toReceive: Satang; toPay: Satang } {
  let toReceive = 0;
  let toPay = 0;
  if (!myName.trim()) return { toReceive, toPay };
  for (const g of groups) {
    const me = g.members.find((m) => m.name.trim() === myName.trim());
    if (!me) continue;
    for (const t of groupStatus(g).open) {
      if (t.to === me.id) toReceive += t.amount;
      if (t.from === me.id) toPay += t.amount;
    }
  }
  return { toReceive, toPay };
}

export const thaiDate = (iso: string) =>
  new Date(iso).toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "numeric" });
