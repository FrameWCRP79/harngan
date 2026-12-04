"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ArrowIcon, BackIcon, Mascot } from "@/components/Cute";
import { PromptPayQR, Sheet, useToast } from "@/components/ui";
import { breakdown, fmt, fmtShort, settle, transferKey } from "@/lib/money";
import { parsePromptPayId } from "@/lib/promptpay";
import { shareUrl } from "@/lib/share";
import { togglePaid, updateMember, useAppData } from "@/lib/store";
import type { Group, Transfer } from "@/lib/types";

export default function SettlePage() {
  return (
    <Suspense fallback={null}>
      <SettleScreen />
    </Suspense>
  );
}

function SettleScreen() {
  const id = useSearchParams().get("id");
  const g = useAppData().groups.find((x) => x.id === id);
  if (!g) {
    return (
      <div className="pad stack" style={{ paddingTop: 40, textAlign: "center" }}>
        <h1 style={{ fontSize: 20 }}>ไม่พบกลุ่มนี้</h1>
        <Link href="/" className="btn">กลับหน้าแรก</Link>
      </div>
    );
  }
  return <Settle g={g} />;
}

function Settle({ g }: { g: Group }) {
  const [qrFor, setQrFor] = useState<Transfer | null>(null);
  const [toast, showToast] = useToast();
  const b = breakdown(g);
  const order = g.members.map((m) => m.id);
  const transfers = settle(b.net, order);
  const open = transfers.filter((t) => !g.paid[transferKey(t)]);
  const name = (id: string) => g.members.find((m) => m.id === id)?.name ?? "?";
  const total = g.type === "bill" ? b.totals.total : b.totals.subtotal;
  const allDone = transfers.length > 0 && open.length === 0;

  function summaryText(link: string) {
    const lines = transfers.map((t) => `${g.paid[transferKey(t)] ? "✅" : "▫️"} ${name(t.from)} → ${name(t.to)} ฿${fmt(t.amount)}`);
    return `หารกัน: ${g.name}\nยอดรวม ฿${fmt(total)}\n\n${lines.join("\n")}\n\nดูยอดของตัวเอง + QR พร้อมเพย์:\n${link}`;
  }
  function shareLine() {
    const url = `https://line.me/R/msg/text/?${encodeURIComponent(summaryText(shareUrl(g)))}`;
    window.open(url, "_blank", "noopener");
  }
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl(g));
      showToast("คัดลอกลิงก์แล้ว ส่งให้เพื่อนได้เลย");
    } catch {
      showToast("คัดลอกไม่สำเร็จ");
    }
  }

  return (
    <>
      <header className="top">
        <Link href={`/group/?id=${g.id}`} className="icon-btn" aria-label="กลับไปที่กลุ่ม"><BackIcon /></Link>
        <div className="grow">
          <h1>ใครโอนให้ใคร</h1>
          <span className="sub">{g.name} · ฿{fmt(total)}</span>
        </div>
        <span className="c-float"><Mascot size={52} mood={allDone ? "party" : "happy"} /></span>
      </header>

      <section className="pad stack" style={{ marginTop: 4 }}>
        {b.skipped.length > 0 && (
          <p className="note warn">ยังไม่นับ {b.skipped.length} รายการ ({b.skipped.map((i) => i.name).join(", ")}) เพราะยังไม่มีคนจ่ายหรือคนหาร กลับไปแก้ที่หน้ากลุ่มได้</p>
        )}
        {transfers.length === 0 ? (
          <p className="note">ไม่มีใครต้องโอนให้ใคร ทุกคนจ่ายส่วนของตัวเองพอดีแล้ว</p>
        ) : allDone ? (
          <p className="note">🎉 ทุกคนจ่ายครบแล้ว กลุ่มนี้เคลียร์เรียบร้อย</p>
        ) : (
          <p className="note">หักลบให้แล้ว เหลือโอน {transfers.length} ครั้ง · ค้างอยู่ {open.length}</p>
        )}

        {transfers.map((t) => {
          const done = !!g.paid[transferKey(t)];
          return (
            <div key={transferKey(t)} className="card row" style={{ flexWrap: "nowrap", padding: "12px 14px", ...(done ? { background: "transparent", borderStyle: "dashed" } : {}) }}>
              <span className="grow row" style={{ gap: 6, fontSize: 15 }}>
                <strong style={{ fontWeight: 600 }}>{name(t.from)}</strong><ArrowIcon /><strong style={{ fontWeight: 600 }}>{name(t.to)}</strong>
              </span>
              <span className={`amount${done ? " strike" : ""}`} style={{ fontSize: 17 }}>฿{fmtShort(t.amount)}</span>
              {done ? (
                <button type="button" className="btn sm" onClick={() => togglePaid(g.id, transferKey(t))} aria-label={`ยกเลิกจ่ายแล้ว ${name(t.from)}`}>✓ จ่ายแล้ว</button>
              ) : (
                <button type="button" className="btn sm primary" onClick={() => setQrFor(t)}>QR</button>
              )}
            </div>
          );
        })}
      </section>

      <section className="pad" style={{ marginTop: 14 }}>
        <div className="card">
          <h2 style={{ marginBottom: 8 }}>ที่มาของยอด</h2>
          <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr 1fr 1.2fr", gap: "6px 6px", fontSize: 13 }}>
            <span className="muted">ชื่อ</span><span className="muted" style={{ textAlign: "right" }}>ออกไป</span>
            <span className="muted" style={{ textAlign: "right" }}>ส่วนตัว</span><span className="muted" style={{ textAlign: "right" }}>สุทธิ</span>
            {g.members.map((m) => {
              const n = b.net[m.id];
              return [
                <span key={`${m.id}n`}>{m.name}</span>,
                <span key={`${m.id}p`} style={{ textAlign: "right" }}>{fmtShort(b.paid[m.id])}</span>,
                <span key={`${m.id}o`} style={{ textAlign: "right" }}>{fmtShort(b.owed[m.id])}</span>,
                <span key={`${m.id}x`} style={{ textAlign: "right", fontWeight: 600, color: n > 0 ? "#0A6B55" : n < 0 ? "#A33A1A" : "var(--mute)" }}>
                  {n > 0 ? `รับ ${fmtShort(n)}` : n < 0 ? `จ่าย ${fmtShort(-n)}` : "พอดี"}
                </span>,
              ];
            })}
          </div>
          <div className="stack" style={{ gap: 4, marginTop: 12 }}>
            {g.members.map((m) => (
              <details key={m.id} style={{ fontSize: 13, borderTop: "1px solid var(--line-2)", paddingTop: 8 }}>
                <summary style={{ cursor: "pointer", minHeight: 28 }}>ส่วนของ {m.name}: ฿{fmt(b.owed[m.id])}</summary>
                <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: "4px 12px", padding: "6px 0 4px" }}>
                  {b.lines[m.id].map((ln) => [
                    <span key={`${ln.itemId}a`} className="muted">{ln.name} ({ln.note})</span>,
                    <span key={`${ln.itemId}b`} style={{ textAlign: "right" }}>{fmt(ln.share)}</span>,
                  ])}
                  {b.extras[m.id].service > 0 && [<span key="s" className="muted">เซอร์วิสชาร์จ 10%</span>, <span key="sv" style={{ textAlign: "right" }}>{fmt(b.extras[m.id].service)}</span>]}
                  {b.extras[m.id].vat > 0 && [<span key="v" className="muted">VAT 7%</span>, <span key="vv" style={{ textAlign: "right" }}>{fmt(b.extras[m.id].vat)}</span>]}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      <div className="bottom stack">
        <button type="button" className="btn big primary" onClick={shareLine} disabled={transfers.length === 0}>ส่งสรุปเข้า LINE กลุ่ม</button>
        <button type="button" className="btn" onClick={copyLink} disabled={transfers.length === 0}>คัดลอกลิงก์ให้เพื่อนดูยอด + QR</button>
        <p className="small muted" style={{ textAlign: "center" }}>ลิงก์มีชื่อ ยอด และพร้อมเพย์ของคนรับเงิน ส่งเฉพาะในกลุ่มนี้นะ</p>
      </div>

      {qrFor && <QrSheet g={g} t={qrFor} onClose={() => setQrFor(null)} />}
      {toast}
    </>
  );
}

function QrSheet({ g, t, onClose }: { g: Group; t: Transfer; onClose: () => void }) {
  const receiver = g.members.find((m) => m.id === t.to)!;
  const payer = g.members.find((m) => m.id === t.from)!;
  const [pp, setPp] = useState("");
  const ok = !!parsePromptPayId(pp);
  return (
    <Sheet title={`${payer.name} โอนให้ ${receiver.name}`} onClose={onClose}>
      {receiver.promptpay ? (
        <PromptPayQR promptpay={receiver.promptpay} amount={t.amount} receiver={receiver.name} />
      ) : (
        <form className="stack" onSubmit={(e) => { e.preventDefault(); if (ok) updateMember(g.id, receiver.id, { promptpay: pp.replace(/\D/g, "") }); }}>
          <p className="small">ยังไม่มีพร้อมเพย์ของ {receiver.name} ใส่ครั้งเดียว ครั้งหน้าใช้ได้เลย</p>
          <label htmlFor="rpp" className="sr-only">พร้อมเพย์ของ {receiver.name}</label>
          <input id="rpp" className="input" inputMode="numeric" autoFocus value={pp} onChange={(e) => setPp(e.target.value)} placeholder="เบอร์มือถือ หรือเลขบัตรประชาชน" />
          <button type="submit" className="btn primary" disabled={!ok}>สร้าง QR</button>
        </form>
      )}
      <button type="button" className="btn big dark" onClick={() => { togglePaid(g.id, transferKey(t)); onClose(); }}>✓ {payer.name} จ่ายแล้ว</button>
    </Sheet>
  );
}
