/** Original doodles for this app (not based on any existing character). */

export function Mascot({ size = 60, mood = "happy" }: { size?: number; mood?: "happy" | "party" }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 64 64">
      <path d="M32 6c10 0 22 9 24 26 2 15-9 26-24 26S6 47 8 32C10 15 22 6 32 6z" fill="#FFFFFF" stroke="#2B2420" strokeWidth="2.5" />
      <path d="M14 40h36v8a18 18 0 0 1-36 0z" fill="#2E2A26" opacity=".9" />
      {mood === "party" ? (
        <>
          <path d="M20 31q4-5 8 0M36 31q4-5 8 0" fill="none" stroke="#2B2420" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M26 35q6 6 12 0z" fill="#2B2420" />
        </>
      ) : (
        <>
          <circle cx="24" cy="30" r="2.6" fill="#2B2420" />
          <circle cx="40" cy="30" r="2.6" fill="#2B2420" />
          <path d="M28 35q4 3.5 8 0" fill="none" stroke="#2B2420" strokeWidth="2.2" strokeLinecap="round" />
        </>
      )}
      <ellipse cx="19" cy="36" rx="4" ry="2.4" fill="#FFB3A7" />
      <ellipse cx="45" cy="36" rx="4" ry="2.4" fill="#FFB3A7" />
    </svg>
  );
}

const Star = ({ s, c }: { s: number; c: string }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><path d="M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6z" fill={c} /></svg>
);
const Heart = ({ s }: { s: number }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z" fill="#FF9EB1" stroke="#2B2420" strokeWidth="1.8" strokeLinejoin="round" /></svg>
);
const Coin = ({ s }: { s: number }) => (
  <svg width={s} height={s} viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="#FFD96A" stroke="#2B2420" strokeWidth="2.5" /><circle cx="20" cy="20" r="11" fill="none" stroke="#E0A92E" strokeWidth="2" /><text x="20" y="26" textAnchor="middle" fontSize="15" fontWeight="700" fill="#2B2420" fontFamily="system-ui">฿</text></svg>
);
const Tea = ({ s }: { s: number }) => (
  <svg width={s} height={s} viewBox="0 0 48 48"><path d="M30 4l-4 10" stroke="#2B2420" strokeWidth="2.5" strokeLinecap="round" /><path d="M12 14h24l-3 28a3 3 0 0 1-3 2H18a3 3 0 0 1-3-2z" fill="#F7C9A0" stroke="#2B2420" strokeWidth="2.5" strokeLinejoin="round" /><path d="M10 14h28" stroke="#2B2420" strokeWidth="2.5" strokeLinecap="round" /><circle cx="20" cy="37" r="2.2" fill="#4A3426" /><circle cx="26" cy="38" r="2.2" fill="#4A3426" /><circle cx="29" cy="33" r="2.2" fill="#4A3426" /><circle cx="20" cy="25" r="1.6" fill="#2B2420" /><circle cx="28" cy="25" r="1.6" fill="#2B2420" /><path d="M22 28q2 2 4 0" fill="none" stroke="#2B2420" strokeWidth="1.8" strokeLinecap="round" /></svg>
);
const Cloud = ({ w }: { w: number }) => (
  <svg width={w} height={w / 2} viewBox="0 0 64 32"><path d="M14 28a10 10 0 0 1 2-19.8A13 13 0 0 1 40 6a10 10 0 0 1 12 8 8 8 0 0 1-2 14z" fill="#FFFFFF" opacity=".95" /></svg>
);

/** Decorative layer behind every screen. Pinned to the viewport edges so it never covers content. */
export function CuteBackground() {
  const pos = (top: string, left: string, delay = 0): React.CSSProperties => ({ top, left, animationDelay: `${delay}s` });
  return (
    <div className="cute-bg" aria-hidden="true">
      <span className="c-drift" style={pos("9%", "62%")}><Cloud w={78} /></span>
      <span className="c-drift" style={pos("48%", "-4%", 3)}><Cloud w={64} /></span>
      <span className="c-sway" style={pos("calc(100% - 70px)", "4px", 0.6)}><Tea s={44} /></span>
      <span className="c-float" style={pos("30%", "calc(100% - 34px)", 1.2)}><Coin s={30} /></span>
      <span className="c-float" style={pos("66%", "calc(100% - 30px)", 2)}><Coin s={24} /></span>
      <span className="c-float" style={pos("44%", "calc(100% - 28px)", 0.8)}><Heart s={22} /></span>
      <span className="c-float" style={pos("80%", "6px", 1.6)}><Heart s={18} /></span>
      <span className="c-twinkle" style={pos("16%", "calc(100% - 24px)")}><Star s={18} c="#FFC94D" /></span>
      <span className="c-twinkle" style={pos("34%", "6px", 1)}><Star s={16} c="#9ED9C6" /></span>
      <span className="c-twinkle" style={pos("72%", "8px", 1.8)}><Star s={14} c="#C9B6F2" /></span>
      <span className="c-twinkle" style={pos("calc(100% - 26px)", "52%", 0.5)}><Star s={14} c="#FFB3A7" /></span>
    </div>
  );
}

const AVATAR = [
  ["#E3EEF9", "#1D4F86"], ["#FCE9DC", "#8A3D0C"], ["#EFE7FA", "#5A2E8E"], ["#E6F2EE", "#0A5A48"],
  ["#FDF0C8", "#7A5200"], ["#FBE4EA", "#8E2648"], ["#E4F4F7", "#0E5B6B"],
];
/** First consonant of a Thai name (skips leading vowels เ แ โ ใ ไ), or first letter otherwise. */
function initial(name: string): string {
  const chars = Array.from(name.trim());
  return chars.find((c) => !"เแโใไ".includes(c)) ?? chars[0] ?? "?";
}

export function Avatar({ name, index, size = 28 }: { name: string; index: number; size?: number }) {
  const [bg, fg] = AVATAR[index % AVATAR.length];
  return (
    <span className="avatar" aria-hidden="true" style={{ background: bg, color: fg, width: size, height: size }}>
      {initial(name)}
    </span>
  );
}

export const BackIcon = () => (
  <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
);
export const ArrowIcon = () => (
  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6B655C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
