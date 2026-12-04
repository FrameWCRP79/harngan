import type { Satang } from "./types";

/**
 * Thai QR Payment (PromptPay) payload, EMVCo merchant-presented format.
 * Bank apps read it and fill in the receiver and amount; it contains no secrets.
 */

const tlv = (id: string, value: string) => id + String(value.length).padStart(2, "0") + value;

/** CRC-16/CCITT-FALSE (poly 0x1021, init 0xFFFF), as the spec requires. */
export function crc16(data: string): string {
  let crc = 0xffff;
  for (let i = 0; i < data.length; i++) {
    crc ^= data.charCodeAt(i) << 8;
    for (let b = 0; b < 8; b++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

export type PromptPayKind = "phone" | "nationalId" | "ewallet";

/** Normalise and classify a PromptPay ID; null if it isn't one. */
export function parsePromptPayId(raw: string): { kind: PromptPayKind; digits: string } | null {
  const d = raw.replace(/\D/g, "");
  if (d.length === 10 && d.startsWith("0")) return { kind: "phone", digits: d };
  if (d.length === 13) return { kind: "nationalId", digits: d };
  if (d.length === 15) return { kind: "ewallet", digits: d };
  return null;
}

export function promptPayPayload(id: string, amount?: Satang): string {
  const p = parsePromptPayId(id);
  if (!p) throw new Error("เบอร์หรือเลขพร้อมเพย์ไม่ถูกต้อง");
  const target =
    p.kind === "phone"
      ? tlv("01", ("0000000000000" + "66" + p.digits.slice(1)).slice(-13))
      : p.kind === "nationalId"
        ? tlv("02", p.digits)
        : tlv("03", p.digits);
  const merchant = tlv("00", "A000000677010111") + target;
  let s =
    tlv("00", "01") +
    tlv("01", amount ? "12" : "11") + // 12 = one-time (has amount), 11 = reusable
    tlv("29", merchant) +
    tlv("58", "TH") +
    tlv("53", "764") + // THB
    (amount ? tlv("54", (amount / 100).toFixed(2)) : "") +
    "6304";
  s += crc16(s);
  return s;
}

/** "08x-xxx-x512" style masking for display. */
export function maskPromptPay(id: string): string {
  const p = parsePromptPayId(id);
  if (!p) return id;
  const d = p.digits;
  return p.kind === "phone" ? `${d.slice(0, 2)}x-xxx-x${d.slice(-3)}` : `x-xxxx-xxxxx-${d.slice(-3)}`;
}
