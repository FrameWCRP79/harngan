"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Mascot } from "@/components/Cute";
import { Benefits } from "@/components/Benefits";
import { InstallGuide } from "@/components/InstallGuide";
import { Sheet } from "@/components/ui";
import { groupStatus, myBalance, thaiDate } from "@/lib/derive";
import { fmtShort } from "@/lib/money";
import { parsePromptPayId } from "@/lib/promptpay";
import { createGroup, saveSettings, useAppData } from "@/lib/store";
import type { GroupType } from "@/lib/types";

export default function Home() {
  const data = useAppData();
  const router = useRouter();
  const [newType, setNewType] = useState<GroupType | null>(null);
  const [newName, setNewName] = useState("");

  const { groups, settings } = data;
  const withStatus = groups.map((g) => ({ g, s: groupStatus(g) }));
  const active = withStatus.filter(({ s }) => !s.settled);
  const done = withStatus.filter(({ s }) => s.settled);
  const bal = myBalance(groups, settings.myName);

  function create(e: React.FormEvent) {
    e.preventDefault();
    if (!newType || !newName.trim()) return;
    const id = createGroup(newName.trim(), newType);
    router.push(`/group/?id=${id}`);
  }

  return (
    <>
      <header className="top" style={{ paddingTop: 18 }}>
        <div className="grow">
          <span className="sub">{settings.myName ? `สวัสดี ${settings.myName}` : "หารค่าข้าว ทริป ปาร์ตี้"}</span>
          <h1 style={{ fontSize: 26 }}>หารกัน</h1>
          <div className="row" style={{ gap: 14 }}>
            <Link href="/howto/" className="small" style={{ fontWeight: 600 }}>? วิธีใช้</Link>
            <Link href="/settings/" className="small" style={{ fontWeight: 600 }}>ตั้งค่า</Link>
          </div>
        </div>
        <span className="c-float"><Mascot size={60} /></span>
      </header>

      {!settings.myName && (
        <>
          <div className="pad" style={{ marginTop: 8 }}><Benefits /></div>
          <Onboarding />
        </>
      )}

      {settings.myName && (
        <section className="pad" style={{ marginTop: 8 }}>
          <div className="card" style={{ background: "var(--ink)", color: "#fff", border: 0, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <div className="stack" style={{ gap: 2 }}>
              <span className="small" style={{ color: "#C9C3B8" }}>เพื่อนค้างจ่ายเรา</span>
              <strong style={{ fontSize: 22, color: "#7FD8BE" }}>฿{fmtShort(bal.toReceive)}</strong>
            </div>
            <div className="stack" style={{ gap: 2 }}>
              <span className="small" style={{ color: "#C9C3B8" }}>เราค้างจ่ายเพื่อน</span>
              <strong style={{ fontSize: 22, color: "#FFB59A" }}>฿{fmtShort(bal.toPay)}</strong>
            </div>
          </div>
        </section>
      )}

      {settings.myName && (
        <div className="pad" style={{ marginTop: 12 }}>
          <InstallGuide variant="card" />
        </div>
      )}

      <section className="pad stack" style={{ marginTop: 14 }}>
        <h2 style={{ fontSize: 15, fontWeight: 600, padding: "0 4px" }}>กำลังใช้งาน</h2>
        {active.length === 0 && <p className="card small muted">ยังไม่มีกลุ่ม เริ่มกลุ่มใหม่ด้านล่างได้เลย</p>}
        {active.map(({ g, s }) => (
          <Link key={g.id} href={`/group/?id=${g.id}`} className="card row" style={{ textDecoration: "none", color: "inherit", flexWrap: "nowrap" }}>
            <span className="avatar" aria-hidden="true" style={{ width: 44, height: 44, borderRadius: 12, background: g.type === "bill" ? "#FCE9DC" : "#EFE7FA", fontSize: 20 }}>
              {g.type === "bill" ? "🍜" : "🎉"}
            </span>
            <span className="grow stack" style={{ gap: 0 }}>
              <strong style={{ fontSize: 16, fontWeight: 600 }}>{g.name}</strong>
              <span className="small muted">
                {g.members.length} คน · {g.items.length} รายการ{s.open.length ? ` · ค้างโอน ${s.open.length}` : ""}
              </span>
            </span>
            <span className="amount">฿{fmtShort(s.total)}</span>
          </Link>
        ))}
      </section>

      {done.length > 0 && (
        <section className="pad stack" style={{ marginTop: 16 }}>
          <h2 style={{ fontSize: 15, fontWeight: 600, padding: "0 4px" }} className="muted">เคลียร์แล้ว</h2>
          {done.map(({ g, s }) => (
            <Link key={g.id} href={`/group/?id=${g.id}`} className="row" style={{ padding: "12px 14px", borderRadius: 16, border: "1px dashed #C9C2B5", textDecoration: "none", color: "var(--mute)", flexWrap: "nowrap" }}>
              <span className="grow stack" style={{ gap: 0 }}>
                <span style={{ color: "var(--ink)", fontWeight: 500 }}>{g.name}</span>
                <span className="small">{thaiDate(g.createdAt)} · ทุกคนจ่ายครบ ✓</span>
              </span>
              <span className="amount">฿{fmtShort(s.total)}</span>
            </Link>
          ))}
        </section>
      )}

      <div className="bottom stack">
        <span className="small muted" style={{ padding: "0 4px" }}>เริ่มกลุ่มใหม่</span>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <button type="button" className="btn big" onClick={() => { setNewType("bill"); setNewName(""); }}>กินข้าว 1 บิล</button>
          <button type="button" className="btn big primary" onClick={() => { setNewType("trip"); setNewName(""); }}>ทริป / ปาร์ตี้</button>
        </div>
      </div>

      {newType && (
        <Sheet title={newType === "bill" ? "บิลใหม่" : "กลุ่มใหม่"} onClose={() => setNewType(null)}>
          <form className="stack" onSubmit={create}>
            <div className="field">
              <label htmlFor="gname">ชื่อ{newType === "bill" ? "บิล" : "กลุ่ม"}</label>
              <input id="gname" className="input" autoFocus maxLength={60} value={newName} onChange={(e) => setNewName(e.target.value)}
                placeholder={newType === "bill" ? "เช่น ชาบูหลังเลิกงาน" : "เช่น คาราโอเกะคืนศุกร์, พูลวิลล่าหัวหิน"} />
            </div>
            <p className="small muted">
              {newType === "bill"
                ? "กินมื้อเดียว มีคนจ่ายร้านคนเดียว คิดเซอร์วิสชาร์จและ VAT ให้"
                : "หลายรายการ หลายคนจ่าย หารตามชั่วโมงหรือเฉพาะสายดื่มได้"}
            </p>
            <button type="submit" className="btn big primary" disabled={!newName.trim()}>สร้าง</button>
          </form>
        </Sheet>
      )}
    </>
  );
}

function Onboarding() {
  const [name, setName] = useState("");
  const [pp, setPp] = useState("");
  const ppOk = !pp || parsePromptPayId(pp);
  return (
    <section className="pad" style={{ marginTop: 8 }}>
      <form className="card stack" onSubmit={(e) => { e.preventDefault(); if (name.trim() && ppOk) saveSettings({ myName: name.trim(), myPromptPay: pp.replace(/\D/g, "") }); }}>
        <h2>เริ่มต้นใช้งาน</h2>
        <p className="small muted">ใส่ชื่อที่เพื่อนเรียก ระบบจะใส่คุณเข้าทุกกลุ่มที่สร้างให้อัตโนมัติ</p>
        <div className="field">
          <label htmlFor="myname">ชื่อของคุณ</label>
          <input id="myname" className="input" value={name} maxLength={30} onChange={(e) => setName(e.target.value)} placeholder="เช่น เฟรม" />
        </div>
        <div className="field">
          <label htmlFor="mypp">พร้อมเพย์สำหรับรับเงิน <span className="muted small">(ไม่บังคับ)</span></label>
          <input id="mypp" className="input" inputMode="numeric" value={pp} onChange={(e) => setPp(e.target.value)} placeholder="เบอร์มือถือ หรือเลขบัตรประชาชน" />
          {!ppOk && <span className="small" style={{ color: "var(--danger)" }}>ใส่เบอร์ 10 หลัก หรือเลขบัตร 13 หลัก</span>}
          <span className="small muted">เก็บไว้ในเครื่องนี้เท่านั้น ใช้สร้าง QR ให้เพื่อนโอนมาหาคุณ</span>
        </div>
        <button type="submit" className="btn primary" disabled={!name.trim() || !ppOk}>เริ่มเลย</button>
      </form>
    </section>
  );
}
