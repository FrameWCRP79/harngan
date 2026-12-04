import type { Group, Item, Satang, Transfer } from "./types";

/** "1,703.12" — always 2 decimals, Thai grouping. */
export function fmt(s: Satang): string {
  const neg = s < 0;
  const abs = Math.abs(s);
  const baht = Math.floor(abs / 100);
  const st = String(abs % 100).padStart(2, "0");
  return `${neg ? "-" : ""}${baht.toLocaleString("en-US")}.${st}`;
}

/** Like fmt but drops ".00" for whole baht: "800" / "522.59". */
export function fmtShort(s: Satang): string {
  return s % 100 === 0 ? (s / 100).toLocaleString("en-US") : fmt(s);
}

/** Parse what people type ("1,300", "99.5", "฿45") into satang; null if not a positive number. */
export function parseBaht(input: string): Satang | null {
  const clean = input.replace(/[฿,\s]/g, "");
  if (!/^\d+(\.\d{0,2})?$/.test(clean)) return null;
  const [b, d = ""] = clean.split(".");
  const v = Number(b) * 100 + Number(d.padEnd(2, "0"));
  return v > 0 ? v : null;
}

/**
 * Split `total` satang by weights so the parts are whole satang and add up exactly.
 * Largest-remainder method; ties go to earlier keys (stable, predictable).
 */
export function allocate(total: Satang, weights: [string, number][]): Record<string, Satang> {
  const out: Record<string, Satang> = {};
  const sum = weights.reduce((a, [, w]) => a + w, 0);
  if (sum <= 0 || weights.length === 0) return out;
  let given = 0;
  const rema: { id: string; r: number; i: number }[] = [];
  weights.forEach(([id, w], i) => {
    const exact = (total * w) / sum;
    const floor = Math.floor(exact + 1e-9);
    out[id] = floor;
    given += floor;
    rema.push({ id, r: exact - floor, i });
  });
  rema.sort((a, b) => b.r - a.r || a.i - b.i);
  for (let k = 0; k < total - given; k++) out[rema[k % rema.length].id] += 1;
  return out;
}

/** Each participant's share of one item, before service charge / VAT. */
export function itemShares(item: Item): Record<string, Satang> {
  const ps = item.participants;
  if (ps.length === 0) return {};
  switch (item.mode) {
    case "exact":
      return Object.fromEntries(ps.map((id) => [id, item.exact[id] ?? 0]));
    case "hours":
    case "shares":
      return allocate(item.amount, ps.map((id) => [id, Math.max(0, item.weights[id] ?? 1)]));
    default:
      return allocate(item.amount, ps.map((id) => [id, 1]));
  }
}

/** For "exact" items: how far the typed amounts are from the item total (0 = balanced). */
export function exactGap(item: Item): Satang {
  const sum = item.participants.reduce((a, id) => a + (item.exact[id] ?? 0), 0);
  return item.amount - sum;
}

export interface BillTotals {
  subtotal: Satang;
  service: Satang;
  vat: Satang;
  total: Satang;
}

/** Service charge 10%, then VAT 7% on (subtotal + service) — how most Thai restaurants bill. */
export function billTotals(g: Group): BillTotals {
  const subtotal = g.items.reduce((a, it) => a + it.amount, 0);
  const service = g.type === "bill" && g.serviceCharge ? Math.round(subtotal * 0.1) : 0;
  const vat = g.type === "bill" && g.vat ? Math.round((subtotal + service) * 0.07) : 0;
  return { subtotal, service, vat, total: subtotal + service + vat };
}

export interface PersonLine {
  itemId: string;
  name: string;
  share: Satang;
  note: string;
}

export interface Breakdown {
  /** What each member consumed (incl. their part of service/VAT). */
  owed: Record<string, Satang>;
  /** What each member paid out. */
  paid: Record<string, Satang>;
  /** paid - owed: positive = should receive. */
  net: Record<string, Satang>;
  /** Per member: which items make up their share. */
  lines: Record<string, PersonLine[]>;
  /** Service/VAT part per member (bill groups). */
  extras: Record<string, { service: Satang; vat: Satang }>;
  /** Items left out because nobody is set as payer, or nobody shares them, or exact amounts don't add up. */
  skipped: Item[];
  totals: BillTotals;
}

const MODE_NOTE: Record<string, string> = { equal: "หารเท่า", hours: "ตามชั่วโมง", shares: "ตามส่วน", exact: "ใส่ยอดเอง" };

export function breakdown(g: Group): Breakdown {
  const ids = g.members.map((m) => m.id);
  const zero = () => Object.fromEntries(ids.map((id) => [id, 0])) as Record<string, Satang>;
  const owed = zero();
  const paid = zero();
  const lines: Record<string, PersonLine[]> = Object.fromEntries(ids.map((id) => [id, []]));
  const extras = Object.fromEntries(ids.map((id) => [id, { service: 0, vat: 0 }]));
  const skipped: Item[] = [];
  const totals = billTotals(g);

  const usable = g.items.filter((it) => {
    const payer = g.type === "bill" ? g.payerId : it.payerId;
    const ok = !!payer && ids.includes(payer) && it.participants.length > 0 && (it.mode !== "exact" || exactGap(it) === 0);
    if (!ok) skipped.push(it);
    return ok;
  });

  const base = zero();
  for (const it of usable) {
    const shares = itemShares(it);
    const n = it.participants.length;
    for (const [id, s] of Object.entries(shares)) {
      if (!(id in base)) continue;
      base[id] += s;
      lines[id].push({ itemId: it.id, name: it.name, share: s, note: it.mode === "equal" ? `÷${n}` : MODE_NOTE[it.mode] });
    }
    if (g.type === "trip") paid[it.payerId as string] += it.amount;
  }

  if (g.type === "bill") {
    const sub = usable.reduce((a, it) => a + it.amount, 0);
    const service = g.serviceCharge ? Math.round(sub * 0.1) : 0;
    const vat = g.vat ? Math.round((sub + service) * 0.07) : 0;
    const weights = ids.map((id) => [id, base[id]] as [string, number]);
    const total = allocate(sub + service + vat, weights);
    const svc = allocate(service, weights);
    for (const id of ids) {
      owed[id] = total[id] ?? 0;
      extras[id] = { service: svc[id] ?? 0, vat: (total[id] ?? 0) - base[id] - (svc[id] ?? 0) };
    }
    if (g.payerId) paid[g.payerId] += sub + service + vat;
  } else {
    for (const id of ids) owed[id] = base[id];
  }

  const net = Object.fromEntries(ids.map((id) => [id, paid[id] - owed[id]]));
  return { owed, paid, net, lines, extras, skipped, totals };
}

/**
 * Fewest-transfers settlement (greedy): repeatedly match the biggest debtor with the
 * biggest creditor. Ties keep member order, so the result is stable between renders.
 */
export function settle(net: Record<string, Satang>, order: string[]): Transfer[] {
  const pos = (id: string) => order.indexOf(id);
  const cred = order.filter((id) => (net[id] ?? 0) > 0).map((id) => ({ id, v: net[id] }));
  const debt = order.filter((id) => (net[id] ?? 0) < 0).map((id) => ({ id, v: -net[id] }));
  const out: Transfer[] = [];
  const byBig = (a: { id: string; v: number }, b: { id: string; v: number }) => b.v - a.v || pos(a.id) - pos(b.id);
  while (cred.length && debt.length) {
    cred.sort(byBig);
    debt.sort(byBig);
    const c = cred[0];
    const d = debt[0];
    const amt = Math.min(c.v, d.v);
    out.push({ from: d.id, to: c.id, amount: amt });
    c.v -= amt;
    d.v -= amt;
    if (c.v === 0) cred.shift();
    if (d.v === 0) debt.shift();
  }
  return out;
}

export const transferKey = (t: Transfer) => `${t.from}>${t.to}`;
