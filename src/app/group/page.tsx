"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Avatar, BackIcon } from "@/components/Cute";
import { ItemEditor } from "@/components/ItemEditor";
import { MemberSheet } from "@/components/MemberSheet";
import { Sheet } from "@/components/ui";
import { thaiDate } from "@/lib/derive";
import { breakdown, fmt, fmtShort } from "@/lib/money";
import { addMember, deleteGroup, setGroup, useAppData } from "@/lib/store";
import type { Group, Item, Member } from "@/lib/types";

export default function GroupPage() {
  return (
    <Suspense fallback={null}>
      <GroupScreen />
    </Suspense>
  );
}

function GroupScreen() {
  const id = useSearchParams().get("id");
  const { groups } = useAppData();
  const g = groups.find((x) => x.id === id);
  if (!g) {
    return (
      <div className="pad stack" style={{ paddingTop: 40, textAlign: "center" }}>
        <h1 style={{ fontSize: 20 }}>ไม่พบกลุ่มนี้</h1>
        <p className="small muted">อาจถูกลบไปแล้ว หรือข้อมูลอยู่ในเครื่องอื่น</p>
        <Link href="/" className="btn">กลับหน้าแรก</Link>
      </div>
    );
  }
  return <GroupDetail g={g} />;
}

const MODE_LABEL: Record<string, string> = { hours: "ตามชั่วโมง", shares: "ตามส่วน", exact: "ใส่ยอดเอง" };

function GroupDetail({ g }: { g: Group }) {
  const [editing, setEditing] = useState<Item | "new" | null>(null);
  const [memberEdit, setMemberEdit] = useState<Member | null>(null);
  const [newMember, setNewMember] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const isBill = g.type === "bill";
  const b = breakdown(g);
  const nameOf = (id: string | null) => g.members.find((m) => m.id === id)?.name ?? "–";
  const who = (it: Item) =>
    it.participants.length === g.members.length && g.members.length > 1
      ? "ทุกคน"
      : it.participants.map(nameOf).join(", ") || "ยังไม่เลือกคน";

  function add(e: React.FormEvent) {
    e.preventDefault();
    const n = newMember.trim();
    if (!n) return;
    addMember(g.id, { name: n });
    setNewMember("");
  }

  const canSettle = g.members.length >= 2 && g.items.length > 0;

  return (
    <>
      <header className="top">
        <Link href="/" className="icon-btn" aria-label="กลับหน้าแรก"><BackIcon /></Link>
        <div className="grow">
          <h1>{g.name}</h1>
          <span className="sub">{isBill ? "กินข้าว 1 บิล" : "ทริป / ปาร์ตี้"} · {thaiDate(g.createdAt)}</span>
        </div>
        <button type="button" className="btn sm" onClick={() => setSettingsOpen(true)}>แก้ไข</button>
      </header>

      <section className="pad stack" style={{ marginTop: 6 }}>
        <div className="between" style={{ padding: "0 4px" }}>
          <h2 style={{ fontSize: 15, fontWeight: 600 }}>คนในกลุ่ม · {g.members.length} คน</h2>
          <span className="small muted">แตะชื่อเพื่อแก้</span>
        </div>
        <div className="row">
          {g.members.map((m, i) => (
            <button key={m.id} type="button" className="chip" style={{ paddingLeft: 5 }} onClick={() => setMemberEdit(m)}>
              <Avatar name={m.name} index={i} size={26} />
              {m.name}
              {m.drinker && <span className="tag">สายดื่ม</span>}
              {m.hours && <span className="small muted">{m.hours} ชม.</span>}
            </button>
          ))}
        </div>
        <form className="row" style={{ flexWrap: "nowrap" }} onSubmit={add}>
          <label htmlFor="newm" className="sr-only">ชื่อคนที่จะเพิ่ม</label>
          <input id="newm" className="input" maxLength={30} value={newMember} onChange={(e) => setNewMember(e.target.value)} placeholder={isBill ? "+ เพิ่มคน" : "+ เพิ่มคน (มากลางทางก็ได้)"} />
          <button type="submit" className="btn dark" disabled={!newMember.trim()}>เพิ่ม</button>
        </form>
      </section>

      {isBill && g.members.length > 0 && (
        <section className="pad" style={{ marginTop: 12 }}>
          <div className="card stack" style={{ gap: 8 }}>
            <span className="label">ใครจ่ายร้าน</span>
            <div className="row" role="group" aria-label="ใครจ่ายร้าน">
              {g.members.map((m) => (
                <button key={m.id} type="button" className="chip dark" aria-pressed={g.payerId === m.id} onClick={() => setGroup(g.id, { payerId: m.id })}>{m.name}</button>
              ))}
            </div>
            <label className="switch"><span>เซอร์วิสชาร์จ 10%</span><input type="checkbox" checked={g.serviceCharge} onChange={(e) => setGroup(g.id, { serviceCharge: e.target.checked })} /></label>
            <label className="switch"><span>VAT 7% <span className="small muted">(คิดหลังเซอร์วิส)</span></span><input type="checkbox" checked={g.vat} onChange={(e) => setGroup(g.id, { vat: e.target.checked })} /></label>
          </div>
        </section>
      )}

      <section className="pad" style={{ marginTop: 12 }}>
        <div className="card" style={{ paddingTop: 6, paddingBottom: 6 }}>
          {g.items.length === 0 ? (
            <p className="small muted" style={{ padding: "10px 0" }}>
              {g.members.length < 2 ? "เพิ่มคนในกลุ่มก่อน แล้วกด “จดรายการ”" : "ยังไม่มีรายการ กด “จดรายการ” ด้านล่าง"}
            </p>
          ) : (
            [...g.items].reverse().map((it) => (
              <button key={it.id} type="button" className="list-row" onClick={() => setEditing(it)}>
                <span className="grow stack" style={{ gap: 0 }}>
                  <span style={{ fontWeight: 500 }}>{it.name}</span>
                  <span className="small muted">
                    {isBill ? "" : it.payerId ? `${nameOf(it.payerId)}จ่าย · ` : "ยังไม่มีคนจ่าย · "}
                    {who(it)}
                    {MODE_LABEL[it.mode] ? ` · ${MODE_LABEL[it.mode]}` : ""}
                  </span>
                </span>
                <span className="amount">{fmtShort(it.amount)}</span>
              </button>
            ))
          )}
        </div>
      </section>

      {g.items.length > 0 && (
        <section className="pad" style={{ marginTop: 12 }}>
          <div className="card stack" style={{ gap: 4 }}>
            {isBill && (g.serviceCharge || g.vat) && (
              <>
                <div className="between small muted"><span>รวมอาหาร</span><span>{fmt(b.totals.subtotal)}</span></div>
                {g.serviceCharge && <div className="between small muted"><span>เซอร์วิสชาร์จ 10%</span><span>{fmt(b.totals.service)}</span></div>}
                {g.vat && <div className="between small muted"><span>VAT 7%</span><span>{fmt(b.totals.vat)}</span></div>}
              </>
            )}
            <div className="between"><strong>ยอดรวมทั้งหมด</strong><strong style={{ fontSize: 22 }}>฿{fmt(isBill ? b.totals.total : b.totals.subtotal)}</strong></div>
            {b.skipped.length > 0 && (
              <p className="note warn" style={{ marginTop: 6 }}>
                {b.skipped.length} รายการยังไม่นับในสรุป ({b.skipped.map((i) => i.name).join(", ")}) {isBill ? "เลือกคนจ่ายร้านก่อน" : "ใส่คนจ่ายหรือคนหารให้ครบ"}
              </p>
            )}
          </div>
        </section>
      )}

      <div className="bottom" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <button type="button" className="btn big dark" disabled={g.members.length === 0} onClick={() => setEditing("new")}>+ จดรายการ</button>
        {canSettle ? (
          <Link href={`/settle/?id=${g.id}`} className="btn big primary">สรุปยอด</Link>
        ) : (
          <button type="button" className="btn big primary" disabled>สรุปยอด</button>
        )}
      </div>

      {editing && <ItemEditor group={g} item={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}
      {memberEdit && <MemberSheet group={g} member={memberEdit} onClose={() => setMemberEdit(null)} />}
      {settingsOpen && <GroupSettings g={g} onClose={() => setSettingsOpen(false)} />}
    </>
  );
}

function GroupSettings({ g, onClose }: { g: Group; onClose: () => void }) {
  const router = useRouter();
  const [name, setName] = useState(g.name);
  const [armed, setArmed] = useState(false);
  return (
    <Sheet title="แก้ไขกลุ่ม" onClose={onClose}>
      <form className="stack" onSubmit={(e) => { e.preventDefault(); if (name.trim()) { setGroup(g.id, { name: name.trim() }); onClose(); } }}>
        <div className="field">
          <label htmlFor="gn">ชื่อกลุ่ม</label>
          <input id="gn" className="input" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <button type="submit" className="btn big primary" disabled={!name.trim()}>บันทึก</button>
      </form>
      <div className="row" style={{ justifyContent: "center" }}>
        {armed ? (
          <>
            <span className="small muted">ลบกลุ่มนี้และทุกรายการ กู้คืนไม่ได้</span>
            <button type="button" className="btn sm danger" onClick={() => { deleteGroup(g.id); router.push("/"); }}>ลบเลย</button>
            <button type="button" className="btn sm" onClick={() => setArmed(false)}>ไม่ลบ</button>
          </>
        ) : (
          <button type="button" className="link" style={{ color: "var(--danger)" }} onClick={() => setArmed(true)}>ลบกลุ่มนี้</button>
        )}
      </div>
    </Sheet>
  );
}
