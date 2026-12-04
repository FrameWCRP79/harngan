import LZString from "lz-string";
import { breakdown, settle } from "./money";
import type { Group, Satang } from "./types";

/**
 * Read-only summary for friends, packed into the link's #hash.
 * The hash never reaches any server (not even GitHub Pages), so nothing is stored anywhere.
 */
export interface SharedSummary {
  v: 1;
  n: string; // group name
  d: string; // date ISO
  m: { i: string; n: string; p?: string }[]; // members (PromptPay only for people who receive money)
  x: { f: string; t: string; a: Satang; ok?: 1 }[]; // transfers
  l: Record<string, [string, Satang, string][]>; // lines per member: [item, share, note]
  e: Record<string, [Satang, Satang]>; // service, vat per member
  o: Record<string, Satang>; // owed
  p: Record<string, Satang>; // paid out
  tt: Satang; // group total
}

export function buildSummary(g: Group): SharedSummary {
  const b = breakdown(g);
  const order = g.members.map((m) => m.id);
  const transfers = settle(b.net, order);
  const receivers = new Set(transfers.map((t) => t.to));
  return {
    v: 1,
    n: g.name,
    d: g.createdAt,
    m: g.members.map((m) => ({ i: m.id, n: m.name, ...(receivers.has(m.id) && m.promptpay ? { p: m.promptpay } : {}) })),
    x: transfers.map((t) => ({ f: t.from, t: t.to, a: t.amount, ...(g.paid[`${t.from}>${t.to}`] ? { ok: 1 as const } : {}) })),
    l: Object.fromEntries(order.map((id) => [id, b.lines[id].map((ln) => [ln.name, ln.share, ln.note] as [string, Satang, string])])),
    e: Object.fromEntries(order.map((id) => [id, [b.extras[id].service, b.extras[id].vat] as [Satang, Satang]])),
    o: b.owed,
    p: b.paid,
    tt: g.type === "bill" ? b.totals.total : b.totals.subtotal,
  };
}

export const encodeSummary = (s: SharedSummary) => LZString.compressToEncodedURIComponent(JSON.stringify(s));

export function decodeSummary(hash: string): SharedSummary | null {
  try {
    const json = LZString.decompressFromEncodedURIComponent(hash.replace(/^#/, ""));
    const s = json ? (JSON.parse(json) as SharedSummary) : null;
    return s && s.v === 1 && Array.isArray(s.m) ? s : null;
  } catch {
    return null;
  }
}

/** Absolute link to the friend view for this group, respecting the site's base path. */
export function shareUrl(g: Group): string {
  const base = `${window.location.origin}${process.env.NEXT_PUBLIC_BASE_PATH || ""}`;
  return `${base}/view/#${encodeSummary(buildSummary(g))}`;
}
