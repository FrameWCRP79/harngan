"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowIcon, Mascot } from "@/components/Cute";
import { PromptPayQR } from "@/components/ui";
import { fmt, fmtShort } from "@/lib/money";
import { decodeSummary, type SharedSummary } from "@/lib/share";

/** What a friend sees when opening the shared link: read-only, nothing stored. */
export default function ViewPage() {
  const [s, setS] = useState<SharedSummary | null | undefined>(undefined);
  const [me, setMe] = useState<string | null>(null);

  useEffect(() => {
    const read = () => setS(decodeSummary(window.location.hash));
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  if (s === undefined) return null;
  if (!s) {
    return (
      <div className="pad stack" style={{ paddingTop: 40, alignItems: "center", textAlign: "center" }}>
        <Mascot size={72} />
        <h1 style={{ fontSize: 20 }}>เปิดสรุปไม่ได้</h1>
        <p className="small muted">ลิงก์อาจถูกตัดตอนคัดลอก ลองขอลิงก์ใหม่จากเพื่อน</p>
        <Link href="/" className="btn">ไปที่หน้าแอป</Link>
      </div>
    );
  }

  const name = (id: string) => s.m.find((m) => m.i === id)?.n ?? "?";
  const pp = (id: string) => s.m.find((m) => m.i === id)?.p;
  const mine = me ? s.x.filter((t) => t.f === me || t.t === me) : [];

  return (
    <>
      <header className="top">
        <div className="grow">
          <span className="sub">สรุปจากเพื่อน · หารกัน</span>
          <h1>{s.n}</h1>
          <span className="sub">ยอดรวม ฿{fmt(s.tt)} · {s.m.length} คน</span>
        </div>
        <span className="c-float"><Mascot size={56} /></span>
      </header>

      {!me ? (
        <section className="pad stack" style={{ marginTop: 8 }}>
          <div className="card stack">
            <h2>คุณคือใคร</h2>
            <div className="row">
              {s.m.map((m) => (
                <button key={m.i} type="button" className="chip" onClick={() => setMe(m.i)}>{m.n}</button>
              ))}
            </div>
          </div>
          <div className="card">
            <h2 style={{ marginBottom: 6 }}>ทั้งหมด</h2>
            {s.x.length === 0 && <p className="small muted">ไม่มีใครต้องโอน</p>}
            {s.x.map((t) => (
              <div key={`${t.f}>${t.t}`} className="list-row" style={{ padding: "10px 0" }}>
                <span className="grow row" style={{ gap: 6 }}>{name(t.f)} <ArrowIcon /> {name(t.t)}</span>
                <span className={`amount${t.ok ? " strike" : ""}`}>฿{fmtShort(t.a)}</span>
              </div>
            ))}
          </div>
        </section>
      ) : (
        <section className="pad stack" style={{ marginTop: 8 }}>
          <div className="between" style={{ padding: "0 4px" }}>
            <h2 style={{ fontSize: 17 }}>สวัสดี {name(me)}</h2>
            <button type="button" className="link" onClick={() => setMe(null)}>ไม่ใช่ฉัน</button>
          </div>

          {mine.length === 0 && <p className="note">คุณไม่ต้องโอนให้ใคร และไม่มีใครต้องโอนให้คุณ</p>}

          {mine.map((t) => (
            <div key={`${t.f}>${t.t}`} className="card strong stack">
              <div className="between" style={{ alignItems: "center" }}>
                <strong style={{ fontSize: 16 }}>{t.f === me ? `โอนให้ ${name(t.t)}` : `${name(t.f)} จะโอนให้คุณ`}</strong>
                <strong className={t.ok ? "strike" : ""} style={{ fontSize: 22 }}>฿{fmt(t.a)}</strong>
              </div>
              {t.ok ? (
                <p className="note">✓ จ่ายแล้ว</p>
              ) : t.f === me && pp(t.t) ? (
                <PromptPayQR promptpay={pp(t.t) as string} amount={t.a} receiver={name(t.t)} />
              ) : t.f === me ? (
                <p className="note warn">ยังไม่มีพร้อมเพย์ของ {name(t.t)} ในลิงก์นี้ ขอเลขจากเพื่อนได้เลย</p>
              ) : null}
            </div>
          ))}

          <div className="card">
            <h2 style={{ marginBottom: 6 }}>ส่วนของคุณ ฿{fmt(s.o[me] ?? 0)}</h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: "4px 12px", fontSize: 14 }}>
              {(s.l[me] ?? []).map(([item, share, note], i) => [
                <span key={`a${i}`} className="muted">{item} ({note})</span>,
                <span key={`b${i}`} style={{ textAlign: "right" }}>{fmt(share)}</span>,
              ])}
              {(s.e[me]?.[0] ?? 0) > 0 && [<span key="s" className="muted">เซอร์วิสชาร์จ 10%</span>, <span key="sv" style={{ textAlign: "right" }}>{fmt(s.e[me][0])}</span>]}
              {(s.e[me]?.[1] ?? 0) > 0 && [<span key="v" className="muted">VAT 7%</span>, <span key="vv" style={{ textAlign: "right" }}>{fmt(s.e[me][1])}</span>]}
              {(s.p[me] ?? 0) > 0 && [<span key="p" className="muted">คุณออกเงินไปแล้ว</span>, <span key="pv" style={{ textAlign: "right" }}>−{fmt(s.p[me])}</span>]}
            </div>
          </div>
        </section>
      )}

      <div className="bottom">
        <p className="small muted" style={{ textAlign: "center" }}>
          หน้านี้ดูได้อย่างเดียว ถ้ายอดผิด บอกคนที่ส่งลิงก์มาให้แก้แล้วส่งใหม่ · <Link href="/">ลองใช้หารกัน</Link>
        </p>
      </div>
    </>
  );
}
