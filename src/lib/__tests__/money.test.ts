import { describe, expect, it } from "vitest";
// Reference implementation, used only to cross-check our payload in tests.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const generatePayload = require("promptpay-qr");
import { allocate, breakdown, parseBaht, settle, fmt } from "../money";
import { crc16, promptPayPayload } from "../promptpay";
import type { Group, Item } from "../types";

const item = (p: Partial<Item> & Pick<Item, "id" | "name" | "amount" | "participants">): Item => ({
  payerId: null, mode: "equal", weights: {}, exact: {}, createdAt: "", ...p,
});
const members = (names: string[]) => names.map((n) => ({ id: n, name: n }));

describe("allocate", () => {
  it("adds up exactly and spreads leftover satang", () => {
    const r = allocate(1000, [["a", 1], ["b", 1], ["c", 1]]);
    expect(Object.values(r).reduce((x, y) => x + y)).toBe(1000);
    expect(r).toEqual({ a: 334, b: 333, c: 333 });
  });
});

describe("parseBaht", () => {
  it("reads common inputs", () => {
    expect(parseBaht("1,300")).toBe(130000);
    expect(parseBaht("฿99.5")).toBe(9950);
    expect(parseBaht("0")).toBeNull();
    expect(parseBaht("abc")).toBeNull();
  });
});

describe("bill with service + VAT (the shabu example)", () => {
  const g: Group = {
    id: "g", name: "ชาบู", type: "bill", members: members(["เฟรม", "ต้น", "มายด์", "บี"]),
    payerId: "เฟรม", serviceCharge: true, vat: true, paid: {}, createdAt: "",
    items: [
      item({ id: "1", name: "ชุดชาบูหมู", amount: 79800, participants: ["เฟรม", "ต้น", "มายด์", "บี"] }),
      item({ id: "2", name: "วากิว", amount: 45900, participants: ["เฟรม", "ต้น"] }),
      item({ id: "3", name: "ชาไทย", amount: 13000, participants: ["มายด์", "บี"] }),
      item({ id: "4", name: "น้ำแข็ง", amount: 6000, participants: ["เฟรม", "ต้น", "มายด์", "บี"] }),
    ],
  };
  const b = breakdown(g);
  it("matches the restaurant total", () => expect(fmt(b.totals.total)).toBe("1,703.12"));
  it("gives each person their share", () => {
    expect(b.owed).toEqual({ เฟรม: 52259, ต้น: 52259, มายด์: 32897, บี: 32897 });
  });
  it("settles to the payer", () => {
    expect(settle(b.net, ["เฟรม", "ต้น", "มายด์", "บี"])).toEqual([
      { from: "ต้น", to: "เฟรม", amount: 52259 },
      { from: "มายด์", to: "เฟรม", amount: 32897 },
      { from: "บี", to: "เฟรม", amount: 32897 },
    ]);
  });
});

describe("karaoke trip: hours split, drinkers, several payers", () => {
  const all = ["เฟรม", "ต้น", "มายด์", "บี", "แนน"];
  const g: Group = {
    id: "k", name: "คาราโอเกะ", type: "trip", members: members(all), payerId: null,
    serviceCharge: false, vat: false, paid: {}, createdAt: "",
    items: [
      item({ id: "room", name: "ค่าห้อง", amount: 130000, payerId: "ต้น", participants: all, mode: "hours",
        weights: { เฟรม: 3, ต้น: 3, มายด์: 3, บี: 3, แนน: 1 } }),
      item({ id: "drink", name: "เหล้า", amount: 160000, payerId: "เฟรม", participants: ["เฟรม", "ต้น", "มายด์", "บี"] }),
      item({ id: "food", name: "ของกิน", amount: 50000, payerId: "เฟรม", participants: all }),
      item({ id: "soda", name: "น้ำอัดลม", amount: 6000, payerId: "แนน", participants: ["แนน"] }),
    ],
  };
  const b = breakdown(g);
  it("computes net per person", () => {
    expect(b.net).toEqual({ เฟรม: 130000, ต้น: 50000, มายด์: -80000, บี: -80000, แนน: -20000 });
  });
  it("needs only 4 transfers", () => {
    expect(settle(b.net, all)).toEqual([
      { from: "มายด์", to: "เฟรม", amount: 80000 },
      { from: "บี", to: "เฟรม", amount: 50000 },
      { from: "บี", to: "ต้น", amount: 30000 },
      { from: "แนน", to: "ต้น", amount: 20000 },
    ]);
  });
  it("skips items with no payer yet", () => {
    const g2 = { ...g, items: [...g.items, item({ id: "x", name: "ค้าง", amount: 1000, participants: all })] };
    const b2 = breakdown(g2);
    expect(b2.skipped.map((i) => i.id)).toEqual(["x"]);
    expect(b2.net).toEqual(b.net);
  });
});

describe("PromptPay", () => {
  it("CRC-16/CCITT-FALSE check value", () => expect(crc16("123456789")).toBe("29B1"));
  it("matches the reference library for phone + amount", () => {
    expect(promptPayPayload("0812345678", 52259)).toBe(generatePayload("0812345678", { amount: 522.59 }));
  });
  it("matches the reference library for national ID, no amount", () => {
    expect(promptPayPayload("1-1111-11111-11-1")).toBe(generatePayload("1111111111111", {}));
  });
});
