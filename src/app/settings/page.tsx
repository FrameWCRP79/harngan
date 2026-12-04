"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { BackIcon } from "@/components/Cute";
import { useToast } from "@/components/ui";
import { parsePromptPayId } from "@/lib/promptpay";
import { exportData, importData, saveSettings, useAppData } from "@/lib/store";

export default function SettingsPage() {
  const { settings, groups } = useAppData();
  const [name, setName] = useState(settings.myName);
  const [pp, setPp] = useState(settings.myPromptPay);
  const [toast, show] = useToast();
  const file = useRef<HTMLInputElement>(null);
  const ppOk = !pp.trim() || !!parsePromptPayId(pp);

  function download() {
    const blob = new Blob([exportData()], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `harngan-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  async function onImport(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const n = importData(await f.text());
      show(`นำเข้า ${n} กลุ่มแล้ว`);
    } catch (err) {
      show(err instanceof Error ? err.message : "นำเข้าไม่สำเร็จ");
    }
    e.target.value = "";
  }

  return (
    <>
      <header className="top">
        <Link href="/" className="icon-btn" aria-label="กลับหน้าแรก"><BackIcon /></Link>
        <h1 className="grow">ตั้งค่า</h1>
      </header>

      <section className="pad stack" style={{ marginTop: 6 }}>
        <form className="card stack" onSubmit={(e) => { e.preventDefault(); if (name.trim() && ppOk) { saveSettings({ myName: name.trim(), myPromptPay: pp.replace(/\D/g, "") }); show("บันทึกแล้ว"); } }}>
          <h2>ข้อมูลของฉัน</h2>
          <div className="field">
            <label htmlFor="n">ชื่อที่เพื่อนเรียก</label>
            <input id="n" className="input" maxLength={30} value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="p">พร้อมเพย์สำหรับรับเงิน</label>
            <input id="p" className="input" inputMode="numeric" value={pp} onChange={(e) => setPp(e.target.value)} placeholder="เบอร์มือถือ หรือเลขบัตรประชาชน" />
            {!ppOk && <span className="small" style={{ color: "var(--danger)" }}>ใส่เบอร์ 10 หลัก หรือเลขบัตร 13 หลัก</span>}
            <span className="small muted">ใช้กับกลุ่มที่สร้างใหม่ กลุ่มเดิมแก้ได้ที่ชื่อของคุณในกลุ่มนั้น</span>
          </div>
          <button type="submit" className="btn primary" disabled={!name.trim() || !ppOk}>บันทึก</button>
        </form>

        <div className="card stack">
          <h2>สำรองข้อมูล</h2>
          <p className="small muted">ข้อมูลทั้งหมด ({groups.length} กลุ่ม) อยู่ในเบราว์เซอร์ของเครื่องนี้เท่านั้น ก่อนเปลี่ยนเครื่องหรือล้างเบราว์เซอร์ ให้ดาวน์โหลดไฟล์สำรองไว้</p>
          <button type="button" className="btn" onClick={download}>ดาวน์โหลดไฟล์สำรอง</button>
          <label className="btn" style={{ cursor: "pointer" }}>
            นำเข้าจากไฟล์สำรอง
            <input ref={file} type="file" accept="application/json,.json" className="sr-only" onChange={onImport} />
          </label>
        </div>

        <div className="card stack" style={{ gap: 6 }}>
          <h2>ติดตั้งเป็นแอป</h2>
          <p className="small muted">iPhone: เปิดใน Safari กดปุ่มแชร์ แล้วเลือก “เพิ่มไปยังหน้าจอโฮม”</p>
          <p className="small muted">Android: เปิดใน Chrome กดเมนู ⋮ แล้วเลือก “ติดตั้งแอป” หรือ “เพิ่มลงในหน้าจอหลัก”</p>
        </div>
      </section>
      {toast}
    </>
  );
}
