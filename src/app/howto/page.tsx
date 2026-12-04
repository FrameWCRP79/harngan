"use client";

import Link from "next/link";
import { useState } from "react";
import { BackIcon, Mascot } from "@/components/Cute";
import { Benefits } from "@/components/Benefits";
import { InstallGuide } from "@/components/InstallGuide";

const BILL = [
  ["ตั้งชื่อบิลและเพิ่มคน", "กด “กินข้าว 1 บิล” ตั้งชื่อ แล้วเพิ่มทุกคนที่มากิน เลือกว่าใครเป็นคนจ่ายร้าน"],
  ["ใส่รายการอาหาร", "กด + จดรายการ ใส่ราคาและชื่อ สั่งหลายจานกด + ที่จำนวนได้ เช่น 2 × 399"],
  ["เลือกว่าใครกินอะไร", "แตะชื่อคนที่หารรายการนั้น หารไม่เท่ากันเลือก “ตามส่วน” หรือ “ใส่ยอดเอง”"],
  ["ติ๊กเซอร์วิสชาร์จ / VAT", "ทำตามบิลร้าน แอปคิด VAT หลังเซอร์วิส แล้วเช็กยอดรวมให้ตรงกับบิล"],
  ["สรุปยอด แล้วให้เพื่อนสแกน QR", "กด QR ที่ชื่อเพื่อน ยอดใส่ไว้แล้ว โอนแล้วกด ✓ จ่ายแล้ว หรือส่งสรุปเข้า LINE กลุ่ม"],
];
const TRIP = [
  ["สร้างกลุ่มและเพิ่มสมาชิก", "แตะชื่อเพื่อติดแท็ก “สายดื่ม” หรือใส่ชั่วโมงที่อยู่ เพื่อนมาทีหลังก็เพิ่มได้"],
  ["จ่ายเงินเมื่อไหร่ กด + จดรายการ", "ใส่ยอด ชื่อรายการ และใครจ่าย ยังไม่มีใครจ่ายเลือก “ยังไม่จ่าย” ไว้ก่อน"],
  ["เลือกหารกับใครและวิธีหาร", "ทางลัด ทุกคน / สายดื่ม หรือแตะชื่อเอง แล้วเลือกหารเท่ากัน ตามชั่วโมง ตามส่วน หรือใส่ยอดเอง"],
  ["สรุปยอด", "แอปหักลบให้ เหลือรายการโอนน้อยครั้งที่สุด แต่ละรายการมีปุ่ม QR ของคนรับ"],
  ["ทุกคนจ่ายครบ", "กลุ่มย้ายไป “เคลียร์แล้ว” กาแฟที่ทำงานเปิดกลุ่มรอบใหม่ทุกสัปดาห์ได้"],
];
const FAQ = [
  ["หารแล้วมีเศษสตางค์", "แอปปัดให้ยอดรวมตรงกับบิลพอดีทุกสตางค์ เศษ 1–2 สตางค์ไปอยู่กับคนที่ใกล้ที่สุด"],
  ["จดผิดทำยังไง", "แตะรายการนั้นเพื่อแก้หรือลบ ยอดทุกคนคำนวณใหม่ทันที"],
  ["เพื่อนต้องมีแอปไหม", "ไม่ต้อง สแกน QR บนจอเรา หรือเปิดลิงก์สรุปที่ส่งเข้า LINE ก็เห็นยอดและ QR ของตัวเอง"],
  ["ข้อมูลเก็บที่ไหน", "อยู่ในเบราว์เซอร์ของเครื่องนี้เท่านั้น ไม่มีการส่งขึ้น server ก่อนเปลี่ยนเครื่องให้ดาวน์โหลดไฟล์สำรองในหน้าตั้งค่า"],
  ["ทำไมไม่มีใน App Store", "หารกันเป็นเว็บแอป ติดตั้งจากเบราว์เซอร์ได้เลยตามขั้นตอนด้านบน ไม่ต้องโหลดจาก store และอัปเดตเองอัตโนมัติ"],
  ["QR ปลอดภัยไหม", "QR ใช้รับเงินเข้าพร้อมเพย์ของคนรับเท่านั้น ไม่มีรหัสหรือข้อมูลบัญชีอยู่ในนั้น"],
];

export default function HowTo() {
  const [mode, setMode] = useState<"bill" | "trip">("bill");
  const steps = mode === "bill" ? BILL : TRIP;
  return (
    <>
      <header className="top">
        <Link href="/" className="icon-btn" aria-label="กลับหน้าแรก"><BackIcon /></Link>
        <h1 className="grow">วิธีใช้</h1>
      </header>

      <section className="pad stack" style={{ marginTop: 6 }}>
        <div className="card row" style={{ flexWrap: "nowrap" }}>
          <span className="c-float"><Mascot size={60} /></span>
          <p className="small" style={{ lineHeight: 1.6 }}>จดว่าใครจ่าย ใครกินอะไร แล้วแอปคิดให้ว่าใครต้องโอนให้ใคร พร้อม QR พร้อมเพย์ ไม่ต้องสมัคร</p>
        </div>

        <Benefits />

        <div className="seg" role="tablist" aria-label="เลือกโหมด" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <button type="button" role="tab" aria-selected={mode === "bill"} aria-pressed={mode === "bill"} onClick={() => setMode("bill")} style={{ minHeight: 44, fontSize: 14 }}>กินข้าว 1 บิล</button>
          <button type="button" role="tab" aria-selected={mode === "trip"} aria-pressed={mode === "trip"} onClick={() => setMode("trip")} style={{ minHeight: 44, fontSize: 14 }}>ทริป / ปาร์ตี้</button>
        </div>

        <ol className="card" style={{ listStyle: "none", margin: 0, paddingTop: 4, paddingBottom: 4 }}>
          {steps.map(([t, d], i) => (
            <li key={t} className="list-row" style={{ alignItems: "flex-start" }}>
              <span className="avatar" style={{ background: "var(--brand)", color: "#fff", fontSize: 14 }}>{i + 1}</span>
              <span className="stack" style={{ gap: 2 }}>
                <strong style={{ fontSize: 15 }}>{t}</strong>
                <span className="small" style={{ color: "var(--ink-2)" }}>{d}</span>
              </span>
            </li>
          ))}
        </ol>

        {mode === "trip" && (
          <div className="card stack" style={{ gap: 8 }}>
            <h2>วิธีหาร 4 แบบ</h2>
            <div style={{ display: "grid", gridTemplateColumns: "92px 1fr", gap: "6px 10px", fontSize: 13 }}>
              <strong>เท่ากัน</strong><span style={{ color: "var(--ink-2)" }}>หารเท่าทุกคนที่เลือก</span>
              <strong>ตามชั่วโมง</strong><span style={{ color: "var(--ink-2)" }}>ค่าห้องคาราโอเกะ คนมาสายหรือกลับก่อนจ่ายน้อยลง</span>
              <strong>ตามส่วน</strong><span style={{ color: "var(--ink-2)" }}>คู่รักนับ 2 ส่วน หรือวิลล่าตามจำนวนคืนที่อยู่</span>
              <strong>ใส่ยอดเอง</strong><span style={{ color: "var(--ink-2)" }}>พิมพ์ยอดของแต่ละคนเอง ต้องรวมได้เท่ายอดรายการ</span>
            </div>
          </div>
        )}

        <InstallGuide variant="full" />

        <div className="card">
          <h2 style={{ marginBottom: 4 }}>คำถามที่พบบ่อย</h2>
          {FAQ.map(([q, a]) => (
            <details key={q} style={{ borderTop: "1px solid var(--line-2)", padding: "10px 0", fontSize: 14 }}>
              <summary style={{ cursor: "pointer", minHeight: 28, fontWeight: 500 }}>{q}</summary>
              <p className="small" style={{ marginTop: 6, color: "var(--ink-2)" }}>{a}</p>
            </details>
          ))}
        </div>
      </section>

      <div className="bottom">
        <Link href="/" className="btn big primary">เริ่มใช้เลย</Link>
      </div>
    </>
  );
}
