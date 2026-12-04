"use client";

import { useState } from "react";
import { Sheet } from "./ui";
import { parsePromptPayId } from "@/lib/promptpay";
import { removeMember, updateMember } from "@/lib/store";
import type { Group, Member } from "@/lib/types";

export function MemberSheet({ group, member, onClose }: { group: Group; member: Member; onClose: () => void }) {
  const [name, setName] = useState(member.name);
  const [pp, setPp] = useState(member.promptpay ?? "");
  const [drinker, setDrinker] = useState(!!member.drinker);
  const [hours, setHours] = useState(member.hours ? String(member.hours) : "");
  const [armed, setArmed] = useState(false);
  const ppOk = !pp.trim() || !!parsePromptPayId(pp);
  const used = group.items.filter((i) => i.payerId === member.id || i.participants.includes(member.id)).length;

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !ppOk) return;
    const h = Number(hours);
    updateMember(group.id, member.id, {
      name: name.trim(),
      promptpay: pp.replace(/\D/g, "") || undefined,
      drinker,
      hours: h > 0 ? h : undefined,
    });
    onClose();
  }

  return (
    <Sheet title={`แก้ข้อมูล ${member.name}`} onClose={onClose}>
      <form className="stack" onSubmit={save}>
        <div className="field">
          <label htmlFor="mname">ชื่อ</label>
          <input id="mname" className="input" maxLength={30} value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="mpp">พร้อมเพย์ <span className="small muted">(ใส่เฉพาะคนที่ต้องรับเงิน)</span></label>
          <input id="mpp" className="input" inputMode="numeric" value={pp} onChange={(e) => setPp(e.target.value)} placeholder="เบอร์มือถือ หรือเลขบัตรประชาชน" />
          {!ppOk && <span className="small" style={{ color: "var(--danger)" }}>ใส่เบอร์ 10 หลัก หรือเลขบัตร 13 หลัก</span>}
        </div>
        {group.type === "trip" && (
          <>
            <label className="switch">
              <span>สายดื่ม <span className="small muted">(เลือกเร็วตอนหารค่าเหล้า)</span></span>
              <input type="checkbox" checked={drinker} onChange={(e) => setDrinker(e.target.checked)} />
            </label>
            <div className="field">
              <label htmlFor="mhours">อยู่กี่ชั่วโมง <span className="small muted">(ค่าเริ่มต้นตอนหารตามชั่วโมง)</span></label>
              <input id="mhours" className="input" inputMode="decimal" value={hours} onChange={(e) => setHours(e.target.value.replace(/[^\d.]/g, ""))} placeholder="เช่น 3" />
            </div>
          </>
        )}
        <button type="submit" className="btn big primary" disabled={!name.trim() || !ppOk}>บันทึก</button>
      </form>
      <div className="row" style={{ justifyContent: "center" }}>
        {armed ? (
          <>
            <span className="small muted">{used ? `ลบแล้วจะเอาออกจาก ${used} รายการด้วย` : "ลบคนนี้ออกจากกลุ่ม?"}</span>
            <button type="button" className="btn sm danger" onClick={() => { removeMember(group.id, member.id); onClose(); }}>ลบเลย</button>
            <button type="button" className="btn sm" onClick={() => setArmed(false)}>ไม่ลบ</button>
          </>
        ) : (
          <button type="button" className="link" style={{ color: "var(--danger)" }} onClick={() => setArmed(true)}>ลบคนนี้ออกจากกลุ่ม</button>
        )}
      </div>
    </Sheet>
  );
}
