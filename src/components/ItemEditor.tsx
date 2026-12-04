"use client";

import { useMemo, useState } from "react";
import { Sheet } from "./ui";
import { exactGap, fmt, fmtShort, itemShares, parseBaht } from "@/lib/money";
import { deleteItem, saveItem, uid } from "@/lib/store";
import type { Group, Item, SplitMode } from "@/lib/types";

const MODES: { id: SplitMode; label: string }[] = [
  { id: "equal", label: "เท่ากัน" },
  { id: "hours", label: "ตามชั่วโมง" },
  { id: "shares", label: "ตามส่วน" },
  { id: "exact", label: "ใส่ยอดเอง" },
];

const toText = (s: number) => (s ? (s / 100).toFixed(2).replace(/\.00$/, "") : "");

export function ItemEditor({ group, item, onClose }: { group: Group; item: Item | null; onClose: () => void }) {
  const isBill = group.type === "bill";
  const allIds = group.members.map((m) => m.id);
  const drinkers = group.members.filter((m) => m.drinker).map((m) => m.id);

  const [name, setName] = useState(item?.name ?? "");
  const [price, setPrice] = useState(item ? toText(item.amount) : "");
  const [qty, setQty] = useState(1);
  const [payerId, setPayerId] = useState<string | null>(item ? item.payerId : group.payerId ?? allIds[0] ?? null);
  const [participants, setParticipants] = useState<string[]>(item?.participants ?? allIds);
  const [mode, setMode] = useState<SplitMode>(item?.mode ?? "equal");
  const [weights, setWeights] = useState<Record<string, number>>(
    item?.weights ?? Object.fromEntries(group.members.map((m) => [m.id, m.hours ?? 1])),
  );
  const [exactText, setExactText] = useState<Record<string, string>>(
    Object.fromEntries(Object.entries(item?.exact ?? {}).map(([k, v]) => [k, toText(v)])),
  );
  const [armedDelete, setArmedDelete] = useState(false);

  const unit = parseBaht(price);
  const amount = unit ? unit * qty : 0;

  const draft: Item = useMemo(
    () => ({
      id: item?.id ?? uid(),
      name: name.trim() || "รายการ",
      amount,
      payerId: isBill ? null : payerId,
      participants: allIds.filter((id) => participants.includes(id)),
      mode,
      weights,
      exact: Object.fromEntries(Object.entries(exactText).map(([k, v]) => [k, parseBaht(v) ?? 0])),
      createdAt: item?.createdAt ?? new Date().toISOString(),
    }),
    [item, name, amount, isBill, payerId, allIds, participants, mode, weights, exactText],
  );
  const shares = amount ? itemShares(draft) : {};
  const gap = mode === "exact" ? exactGap(draft) : 0;
  const weightSum = draft.participants.reduce((a, id) => a + (weights[id] ?? 1), 0);

  const problem = !amount
    ? "ใส่จำนวนเงิน"
    : draft.participants.length === 0
      ? "เลือกคนที่หารอย่างน้อย 1 คน"
      : mode === "exact" && gap !== 0
        ? gap > 0 ? `ยังขาดอีก ฿${fmt(gap)}` : `เกินมา ฿${fmt(-gap)}`
        : (mode === "hours" || mode === "shares") && weightSum <= 0
          ? "ใส่ชั่วโมงหรือจำนวนส่วนให้มากกว่า 0"
          : null;

  const toggle = (id: string) => setParticipants((ps) => (ps.includes(id) ? ps.filter((p) => p !== id) : [...ps, id]));
  const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));
  const bump = (id: string, d: number) => setWeights((w) => ({ ...w, [id]: Math.max(0, Math.round(((w[id] ?? 1) + d) * 2) / 2) }));

  function save() {
    if (problem) return;
    saveItem(group.id, draft);
    onClose();
  }

  return (
    <Sheet title={item ? "แก้รายการ" : "จดรายการ"} onClose={onClose}>
      <div className="stack" style={{ alignItems: "center", gap: 4 }}>
        <span className="small muted">จำนวนเงิน{qty > 1 ? " (ต่อชิ้น)" : ""}</span>
        <label htmlFor="price" className="sr-only">จำนวนเงิน</label>
        <input id="price" inputMode="decimal" autoFocus={!item} placeholder="0" value={price}
          onChange={(e) => setPrice(e.target.value.replace(/[^\d.,]/g, ""))}
          style={{ width: "100%", border: 0, background: "transparent", textAlign: "center", fontSize: 38, fontWeight: 700, outline: "none" }} />
        <div className="row" style={{ justifyContent: "center" }}>
          <span className="small muted">จำนวน</span>
          <button type="button" className="btn sm" aria-label="ลดจำนวน" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
          <span style={{ minWidth: 24, textAlign: "center", fontWeight: 600 }}>{qty}</span>
          <button type="button" className="btn sm" aria-label="เพิ่มจำนวน" onClick={() => setQty((q) => q + 1)}>+</button>
          {qty > 1 && unit && <span className="small muted">= ฿{fmt(amount)}</span>}
        </div>
        <label htmlFor="iname" className="sr-only">ชื่อรายการ</label>
        <input id="iname" className="input" style={{ textAlign: "center" }} maxLength={60} value={name} onChange={(e) => setName(e.target.value)}
          placeholder={isBill ? "เช่น ชุดชาบูหมู" : "เช่น ค่าห้อง, เหล้า, ค่าน้ำมัน"} />
      </div>

      {!isBill && (
        <div className="stack" style={{ gap: 8 }}>
          <span className="label">ใครจ่าย</span>
          <div className="row" role="group" aria-label="ใครจ่าย">
            {group.members.map((m) => (
              <button key={m.id} type="button" className="chip dark" aria-pressed={payerId === m.id} onClick={() => setPayerId(m.id)}>{m.name}</button>
            ))}
            <button type="button" className="chip dashed" aria-pressed={payerId === null} onClick={() => setPayerId(null)}
              style={payerId === null ? { borderStyle: "solid", color: "var(--ink)", borderColor: "var(--ink)" } : undefined}>ยังไม่จ่าย</button>
          </div>
        </div>
      )}

      <div className="stack" style={{ gap: 8 }}>
        <span className="label">หารกับใคร</span>
        <div className="row" role="group" aria-label="เลือกเร็ว">
          <button type="button" className="chip" aria-pressed={sameSet(participants, allIds)} onClick={() => setParticipants(allIds)}>ทุกคน</button>
          {drinkers.length > 0 && (
            <button type="button" className="chip" aria-pressed={sameSet(participants, drinkers)} onClick={() => setParticipants(drinkers)}>สายดื่ม ({drinkers.length})</button>
          )}
        </div>
        <div className="row" role="group" aria-label="เลือกคน">
          {group.members.map((m) => (
            <button key={m.id} type="button" className="chip" aria-pressed={participants.includes(m.id)} onClick={() => toggle(m.id)}>
              {participants.includes(m.id) ? "✓ " : ""}{m.name}
            </button>
          ))}
        </div>
        <div className="seg" role="group" aria-label="วิธีหาร" style={{ gridTemplateColumns: `repeat(${isBill ? 3 : 4}, minmax(0, 1fr))` }}>
          {MODES.filter((m) => !(isBill && m.id === "hours")).map((m) => (
            <button key={m.id} type="button" aria-pressed={mode === m.id} onClick={() => setMode(m.id)}>{m.label}</button>
          ))}
        </div>
      </div>

      {draft.participants.length > 0 && (
        <div className="card" style={{ padding: "4px 14px" }}>
          {draft.participants.map((id) => {
            const m = group.members.find((x) => x.id === id)!;
            return (
              <div key={id} className="list-row" style={{ padding: "8px 0" }}>
                <span className="grow">{m.name}</span>
                {(mode === "hours" || mode === "shares") && (
                  <span className="row" style={{ gap: 4, flexWrap: "nowrap" }}>
                    <button type="button" className="btn sm" style={{ width: 34, padding: 0 }} aria-label={`ลดของ ${m.name}`} onClick={() => bump(id, mode === "hours" ? -0.5 : -1)}>−</button>
                    <span className="small" style={{ width: 52, textAlign: "center" }}>{weights[id] ?? 1} {mode === "hours" ? "ชม." : "ส่วน"}</span>
                    <button type="button" className="btn sm" style={{ width: 34, padding: 0 }} aria-label={`เพิ่มของ ${m.name}`} onClick={() => bump(id, mode === "hours" ? 0.5 : 1)}>+</button>
                  </span>
                )}
                {mode === "exact" ? (
                  <>
                    <label htmlFor={`ex-${id}`} className="sr-only">ยอดของ {m.name}</label>
                    <input id={`ex-${id}`} className="input" inputMode="decimal" style={{ width: 96, height: 38, textAlign: "right" }} placeholder="0"
                      value={exactText[id] ?? ""} onChange={(e) => setExactText((x) => ({ ...x, [id]: e.target.value.replace(/[^\d.,]/g, "") }))} />
                  </>
                ) : (
                  <span className="amount" style={{ width: 76, textAlign: "right" }}>{amount ? fmtShort(shares[id] ?? 0) : "–"}</span>
                )}
              </div>
            );
          })}
        </div>
      )}

      {problem ? <p className="note warn">{problem}</p> : amount ? <p className="note">รวมพอดี ฿{fmt(amount)}</p> : null}

      <button type="button" className="btn big primary" disabled={!!problem} onClick={save}>{item ? "บันทึกการแก้ไข" : "บันทึกรายการ"}</button>
      {item && (
        <div className="row" style={{ justifyContent: "center" }}>
          {armedDelete ? (
            <>
              <span className="small muted">ลบรายการนี้?</span>
              <button type="button" className="btn sm danger" onClick={() => { deleteItem(group.id, item.id); onClose(); }}>ลบเลย</button>
              <button type="button" className="btn sm" onClick={() => setArmedDelete(false)}>ไม่ลบ</button>
            </>
          ) : (
            <button type="button" className="link" style={{ color: "var(--danger)" }} onClick={() => setArmedDelete(true)}>ลบรายการนี้</button>
          )}
        </div>
      )}
    </Sheet>
  );
}
