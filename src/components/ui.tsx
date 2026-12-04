"use client";

import { useEffect, useState, type ReactNode } from "react";
import QRCode from "qrcode";
import { fmt } from "@/lib/money";
import { maskPromptPay, promptPayPayload } from "@/lib/promptpay";
import type { Satang } from "@/lib/types";

/** Bottom sheet. Closes on backdrop tap or Escape. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);
  return (
    <div className="backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <span className="grip" aria-hidden="true" />
        <div className="between" style={{ alignItems: "center" }}>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>{title}</h2>
          <button type="button" className="link" onClick={onClose}>ปิด</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function useToast() {
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 2200);
    return () => clearTimeout(t);
  }, [msg]);
  const node = msg ? <div className="toast" role="status">{msg}</div> : null;
  return [node, setMsg] as const;
}

/** PromptPay QR with the amount filled in. */
export function PromptPayQR({ promptpay, amount, receiver }: { promptpay: string; amount: Satang; receiver: string }) {
  const [svg, setSvg] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [png, setPng] = useState<string>("");

  useEffect(() => {
    try {
      const payload = promptPayPayload(promptpay, amount);
      QRCode.toString(payload, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#1C1A17", light: "#FFFFFF" } })
        .then(setSvg)
        .catch(() => setError("สร้าง QR ไม่สำเร็จ"));
      QRCode.toDataURL(payload, { margin: 2, width: 640 }).then(setPng).catch(() => {});
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "สร้าง QR ไม่สำเร็จ");
    }
  }, [promptpay, amount]);

  if (error) return <p className="note warn">{error}</p>;
  return (
    <div className="qr-box">
      {/* svg string comes from the qrcode library, built from our own payload */}
      <div role="img" aria-label={`QR พร้อมเพย์ ${fmt(amount)} บาท ให้ ${receiver}`} dangerouslySetInnerHTML={{ __html: svg }} />
      <strong style={{ fontSize: 22 }}>฿{fmt(amount)}</strong>
      <span className="small" style={{ fontWeight: 600 }}>พร้อมเพย์ · {receiver} · {maskPromptPay(promptpay)}</span>
      <span className="small muted">สแกนจากแอปธนาคารไหนก็ได้ ยอดใส่มาให้แล้ว</span>
      {png && (
        <a className="btn sm" href={png} download={`promptpay-${receiver}-${fmt(amount)}.png`}>บันทึกรูป QR</a>
      )}
    </div>
  );
}

/** Money input that keeps the raw text while typing. */
export function MoneyInput({ id, value, onChange, big, label }: { id: string; value: string; onChange: (v: string) => void; big?: boolean; label: string }) {
  return (
    <>
      <label htmlFor={id} className="sr-only">{label}</label>
      <input
        id={id}
        className="input"
        inputMode="decimal"
        placeholder="0.00"
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/[^\d.,]/g, ""))}
        style={big ? { height: 64, fontSize: 34, fontWeight: 700, textAlign: "center", background: "transparent", border: 0 } : undefined}
      />
    </>
  );
}
