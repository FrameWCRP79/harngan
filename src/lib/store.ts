"use client";

import { useSyncExternalStore } from "react";
import type { Group, Item, Member } from "./types";

/**
 * Everything lives in this browser's localStorage: no server, no account.
 * A tiny external store so every screen re-renders when data changes (also across tabs).
 */
export interface AppData {
  v: 1;
  groups: Group[];
  settings: { myName: string; myPromptPay: string };
}

const KEY = "harngan-v1";
const EMPTY: AppData = { v: 1, groups: [], settings: { myName: "", myPromptPay: "" } };

let cache: AppData | null = null;
const listeners = new Set<() => void>();

function load(): AppData {
  if (cache) return cache;
  try {
    const raw = typeof window !== "undefined" ? window.localStorage.getItem(KEY) : null;
    cache = raw ? { ...EMPTY, ...(JSON.parse(raw) as AppData) } : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function save(next: AppData) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage full or blocked: keep working in memory for this visit */
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      l();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

export function useAppData(): AppData {
  return useSyncExternalStore(subscribe, load, () => EMPTY);
}

export const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID().slice(0, 8) : Math.random().toString(36).slice(2, 10);

/* ---------- mutations ---------- */

const update = (fn: (d: AppData) => AppData) => save(fn(load()));

const patchGroup = (id: string, fn: (g: Group) => Group) =>
  update((d) => ({ ...d, groups: d.groups.map((g) => (g.id === id ? fn(g) : g)) }));

export function createGroup(name: string, type: Group["type"]): string {
  const d = load();
  const me: Member | null = d.settings.myName
    ? { id: uid(), name: d.settings.myName, promptpay: d.settings.myPromptPay || undefined }
    : null;
  const g: Group = {
    id: uid(),
    name,
    type,
    members: me ? [me] : [],
    items: [],
    payerId: me?.id ?? null,
    serviceCharge: type === "bill",
    vat: type === "bill",
    paid: {},
    createdAt: new Date().toISOString(),
  };
  update((x) => ({ ...x, groups: [g, ...x.groups] }));
  return g.id;
}

export const deleteGroup = (id: string) => update((d) => ({ ...d, groups: d.groups.filter((g) => g.id !== id) }));
export const setGroup = (id: string, patch: Partial<Group>) => patchGroup(id, (g) => ({ ...g, ...patch }));

export function addMember(groupId: string, m: Omit<Member, "id">): string {
  const id = uid();
  patchGroup(groupId, (g) => ({ ...g, members: [...g.members, { ...m, id }], payerId: g.payerId ?? id }));
  return id;
}
export const updateMember = (groupId: string, id: string, patch: Partial<Member>) =>
  patchGroup(groupId, (g) => ({ ...g, members: g.members.map((m) => (m.id === id ? { ...m, ...patch } : m)) }));

/** Removing someone also takes them out of every item they share. */
export const removeMember = (groupId: string, id: string) =>
  patchGroup(groupId, (g) => ({
    ...g,
    members: g.members.filter((m) => m.id !== id),
    payerId: g.payerId === id ? null : g.payerId,
    items: g.items.map((it) => ({
      ...it,
      payerId: it.payerId === id ? null : it.payerId,
      participants: it.participants.filter((p) => p !== id),
    })),
  }));

export function saveItem(groupId: string, item: Item) {
  patchGroup(groupId, (g) => {
    const exists = g.items.some((i) => i.id === item.id);
    return { ...g, items: exists ? g.items.map((i) => (i.id === item.id ? item : i)) : [...g.items, item] };
  });
}
export const deleteItem = (groupId: string, itemId: string) =>
  patchGroup(groupId, (g) => ({ ...g, items: g.items.filter((i) => i.id !== itemId) }));

export const togglePaid = (groupId: string, key: string) =>
  patchGroup(groupId, (g) => ({ ...g, paid: { ...g.paid, [key]: !g.paid[key] } }));

export const saveSettings = (s: AppData["settings"]) => update((d) => ({ ...d, settings: s }));

/* ---------- backup ---------- */

export const exportData = () => JSON.stringify(load(), null, 2);

export function importData(json: string): number {
  const parsed = JSON.parse(json) as AppData;
  if (parsed?.v !== 1 || !Array.isArray(parsed.groups)) throw new Error("ไฟล์นี้ไม่ใช่ข้อมูลสำรองของหารกัน");
  // Merge: groups already here are replaced by the backup's version, others are kept.
  const here = load();
  const ids = new Set(parsed.groups.map((g) => g.id));
  save({ ...here, groups: [...parsed.groups, ...here.groups.filter((g) => !ids.has(g.id))] });
  return parsed.groups.length;
}
