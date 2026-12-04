# หารกัน (HarnGan)

หารค่าข้าว ทริป ปาร์ตี้ คาราโอเกะ หรือกาแฟที่ทำงาน จดว่าใครจ่าย ใครกินอะไร แล้วแอปคิดให้ว่าใครต้องโอนให้ใคร พร้อม **QR พร้อมเพย์ที่ใส่ยอดไว้แล้ว**

A bill-splitting PWA for Thai friend groups: track who paid and who shared what, settle with the fewest transfers, and pay by PromptPay QR. No backend, no sign-up: data stays on the device.

**Tech:** Next.js (App Router, static export) · React 19 · TypeScript · Vitest · PWA (service worker, installable) · GitHub Actions → GitHub Pages

## ฟีเจอร์

- **2 โหมด**
  - **กินข้าว 1 บิล:** คนจ่ายร้านคนเดียว คิดเซอร์วิสชาร์จ 10% และ VAT 7% แบบร้านอาหารไทย
  - **ทริป / ปาร์ตี้:** หลายรายการ หลายคนจ่าย จดระหว่างงานได้
- **วิธีหาร 4 แบบ:** เท่ากัน / ตามชั่วโมง (ค่าห้องคาราโอเกะ) / ตามส่วน (คู่รัก, จำนวนคืนที่อยู่วิลล่า) / ใส่ยอดเอง
- **ทางลัดการเลือกคน:** แท็ก "สายดื่ม" เลือกคนหารค่าเหล้าได้ในแตะเดียว และเพิ่มคนที่มากลางทางได้
- **หักลบหนี้:** เหลือโอนน้อยครั้งที่สุด
- **QR พร้อมเพย์:** ใส่ยอดให้อัตโนมัติ (มาตรฐาน EMVCo / Thai QR) บันทึกเป็นรูปได้
- **แชร์ให้เพื่อน:** ส่งสรุปเข้า LINE หรือส่งลิงก์ เพื่อนเปิดแล้วเห็นยอดและ QR ของตัวเอง โดยไม่ต้องลงแอป
- **ที่มาของยอด:** ทุกคนเห็นว่ายอดตัวเองมาจากรายการไหน
- **ใช้แบบไม่มีเน็ตได้:** ติดตั้งลงหน้าจอโฮมได้ สำรองหรือนำเข้าข้อมูลเป็นไฟล์ได้

## การตัดสินใจในการออกแบบ (Design decisions)

- **เงินเก็บเป็นสตางค์ (integer) ทั้งระบบ:** ไม่ใช้ทศนิยม float จึงไม่มีปัญหาเศษหายหรือเกิน ส่วนการหารใช้ *largest remainder method* ผลรวมของทุกคนจึงตรงกับยอดบิลทุกสตางค์
- **คิด VAT หลังเซอร์วิสชาร์จ** แล้วกระจายตามสัดส่วนที่แต่ละคนกิน ผลตรงกับยอดบนบิลร้าน
- **Settlement:** ใช้ greedy algorithm จับคู่คนที่ติดเงินมากสุดกับคนที่รอรับมากสุด ได้จำนวนการโอนน้อย และลำดับคงที่ทุกครั้งที่ render
- **Payload พร้อมเพย์:** เขียนเองตามสเปก (TLV + CRC-16/CCITT) และมี unit test เทียบกับไลบรารี `promptpay-qr` ที่ใช้กันแพร่หลาย
- **ไม่มี backend:** ข้อมูลอยู่ใน `localStorage` ลิงก์ที่แชร์ให้เพื่อนเก็บข้อมูลสรุปไว้ใน `#hash` แบบบีบอัด (lz-string) ซึ่งเบราว์เซอร์ไม่ส่งขึ้น server แม้แต่ GitHub Pages จึงไม่มีข้อมูลไปเก็บที่ไหนเลย
- **Static export:** ใช้ query string (`/group/?id=`) แทน dynamic route เพื่อให้ deploy ขึ้น GitHub Pages ได้

## โครงสร้างโค้ด

```
src/
  lib/
    money.ts        คำนวณเงิน: allocate, itemShares, breakdown, settle
    promptpay.ts    สร้าง payload QR พร้อมเพย์ + CRC16
    share.ts        สรุปสำหรับเพื่อน → ลิงก์ (#hash)
    store.ts        เก็บข้อมูลใน localStorage (useSyncExternalStore)
    derive.ts       สถานะกลุ่ม, ยอดค้างรวม
    __tests__/      unit tests (Vitest)
  components/       ItemEditor, MemberSheet, Sheet, PromptPayQR, ตัวการ์ตูน
  app/              หน้า: / , group, settle, view (หน้าเพื่อน), howto, settings
public/             manifest, service worker, icons
```

## รันในเครื่อง

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # unit tests
npm run build    # static site → out/
```

## Deploy ขึ้น GitHub Pages

1. สร้าง repo ใหม่บน GitHub เช่น `harngan` แล้ว push โค้ดนี้ขึ้น branch `main`
2. ไปที่ repo → **Settings → Pages** → Source เลือก **GitHub Actions**
3. ทุกครั้งที่ push ระบบจะรัน test, build แล้ว deploy ให้เอง
4. เว็บจะอยู่ที่ `https://<username>.github.io/harngan/`

## ข้อจำกัด

- ข้อมูลอยู่ในเครื่องเดียว ไม่ sync ข้ามเครื่องเอง ใช้เมนูสำรองข้อมูลแทน
- เพื่อนแก้รายการผ่านลิงก์ไม่ได้ ลิงก์มีไว้ดูอย่างเดียว
- ลิงก์ที่แชร์มีชื่อ ยอด และพร้อมเพย์ของคนรับเงิน จึงควรส่งเฉพาะในกลุ่มที่เกี่ยวข้อง

## แผนต่อไป

- จดร่วมกันหลายเครื่องแบบ real-time (ต้องเพิ่ม backend เช่น Supabase)
- อ่านบิลจากรูปถ่าย (OCR)
- สรุปรายเดือนว่าใช้ไปกับเพื่อนแต่ละกลุ่มเท่าไหร่
