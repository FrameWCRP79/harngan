/** What the app is for, in four lines — shown to first-time visitors and on the how-to page. */
const POINTS: [string, string][] = [
  ["🧮", "ไม่ต้องนั่งกดเครื่องคิดเลข ใครกินอะไร หารกี่คน เซอร์วิสชาร์จ VAT แอปคิดให้ตรงทุกสตางค์"],
  ["🔁", "หลายคนออกเงินก็ไม่งง หักลบให้ เหลือโอนน้อยครั้งที่สุด"],
  ["📱", "เพื่อนสแกน QR พร้อมเพย์จ่ายได้ทันที ยอดใส่ไว้ให้แล้ว ไม่ต้องพิมพ์เลขบัญชี"],
  ["🔒", "ไม่ต้องสมัคร ไม่เก็บข้อมูลขึ้น server ข้อมูลอยู่ในมือถือคุณ"],
];

export function Benefits({ title = "หารกันช่วยอะไร" }: { title?: string }) {
  return (
    <section className="card stack" style={{ gap: 8 }}>
      <h2>{title}</h2>
      <p className="small muted">ใช้ได้ทั้งกินข้าว พูลวิลล่า คาราโอเกะ วงเหล้า หรือกาแฟกับที่ทำงาน</p>
      <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 8 }}>
        {POINTS.map(([icon, text]) => (
          <li key={text} className="row" style={{ flexWrap: "nowrap", alignItems: "flex-start", gap: 10 }}>
            <span aria-hidden="true" style={{ fontSize: 18, lineHeight: 1.4 }}>{icon}</span>
            <span className="small" style={{ color: "var(--ink-2)", lineHeight: 1.6 }}>{text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
