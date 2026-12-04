import type { Metadata, Viewport } from "next";
import "@fontsource/ibm-plex-sans-thai/400.css";
import "@fontsource/ibm-plex-sans-thai/500.css";
import "@fontsource/ibm-plex-sans-thai/600.css";
import "@fontsource/ibm-plex-sans-thai/700.css";
import "./globals.css";
import { CuteBackground } from "@/components/Cute";
import { RegisterSW } from "@/components/RegisterSW";

const base = process.env.NEXT_PUBLIC_BASE_PATH || "";

export const metadata: Metadata = {
  title: "หารกัน — หารค่าข้าว ทริป ปาร์ตี้ จ่ายด้วย QR พร้อมเพย์",
  description: "จดว่าใครจ่าย ใครกินอะไร แล้วคิดให้ว่าใครต้องโอนให้ใคร พร้อม QR พร้อมเพย์ ไม่ต้องสมัคร ข้อมูลอยู่ในเครื่อง",
  manifest: `${base}/manifest.webmanifest`,
  icons: { icon: `${base}/icon-192.png`, apple: `${base}/apple-touch-icon.png` },
  appleWebApp: { capable: true, title: "หารกัน", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#FFF6EE",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body>
        <CuteBackground />
        <div className="shell">{children}</div>
        <RegisterSW />
      </body>
    </html>
  );
}
