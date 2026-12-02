import { motion } from 'framer-motion';

// Animated doctor-themed backdrop: soft clinical gradient, drifting blobs,
// floating outlined medical glyphs, and a slow ECG pulse line sweep.
// Decorative only — pointer-events disabled, kept faint for readability.
const BLUE = '#2563EB';
const ACCENT = '#0EA5E9';

function Glyph({ d, x, y, size = 44, delay = 0, dur = 9, o = 0.1 }) {
  return (
    <motion.svg
      viewBox="0 0 24 24"
      fill="none"
      stroke={BLUE}
      strokeWidth={1.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="absolute"
      style={{ left: x, top: y, width: size, height: size, opacity: o }}
      animate={{ y: [0, -18, 0], rotate: [0, 8, -6, 0] }}
      transition={{ repeat: Infinity, duration: dur, delay, ease: 'easeInOut' }}
    >
      {d}
    </motion.svg>
  );
}

const P = {
  plus: <path d="M12 5v14M5 12h14" />,
  pulse: <path d="M3 12h4l2.5-6 4 12 2.5-6H21" />,
  shield: <path d="M12 3l7.5 3v5.5c0 4.5-3 8-7.5 9.5-4.5-1.5-7.5-5-7.5-9.5V6z" />,
  heart: <path d="M12 20s-7.5-4.7-7.5-10A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 3c0 5.3-7.5 10-7.5 10z" />,
  drop: <path d="M12 3.5c3.2 4 6 7.2 6 10.4a6 6 0 1 1-12 0C6 10.7 8.8 7.5 12 3.5z" />,
  pill: <g><rect x="4" y="9" width="16" height="7" rx="3.5" transform="rotate(-35 12 12)" /><path d="M9.5 14.5l5-5" /></g>,
  scope: <g><circle cx="11" cy="11" r="6.5" /><path d="M15.8 15.8L20.5 20.5" /></g>,
  cross: <g><rect x="4" y="4" width="16" height="16" rx="4" /><path d="M12 8.5v7M8.5 12h7" /></g>,
};

function EcgLine({ top = '18%', dur = 14, o = 0.14 }) {
  const beat = 'M0 20 L90 20 L102 20 L110 8 L118 32 L126 14 L132 20 L220 20 L232 20 L240 8 L248 32 L256 14 L262 20 L350 20';
  return (
    <div className="absolute left-0 right-0 overflow-hidden pointer-events-none" style={{ top, opacity: o }}>
      <motion.svg
        viewBox="0 0 700 40"
        className="h-10"
        style={{ width: '200%', maxWidth: 'none' }}
        animate={{ x: ['0%', '-50%'] }}
        transition={{ repeat: Infinity, duration: dur, ease: 'linear' }}
        preserveAspectRatio="none"
      >
        <path d={beat} fill="none" stroke={ACCENT} strokeWidth={2} />
        <path d={beat} fill="none" stroke={ACCENT} strokeWidth={2} transform="translate(350,0)" />
      </motion.svg>
    </div>
  );
}

export default function MedicalBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
      {/* base wash */}
      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, #F1F6FD 0%, #F8FAFC 45%, #F5EFE6 130%)' }} />

      {/* drifting blobs */}
      <motion.div className="absolute -top-32 -left-32 w-[480px] h-[480px] rounded-full blur-3xl" style={{ background: '#DBEAFE', opacity: 0.55 }} animate={{ y: [0, 40, 0], x: [0, 24, 0] }} transition={{ repeat: Infinity, duration: 16, ease: 'easeInOut' }} />
      <motion.div className="absolute top-1/3 -right-40 w-[520px] h-[520px] rounded-full blur-3xl" style={{ background: '#E0F2FE', opacity: 0.6 }} animate={{ y: [0, -36, 0], x: [0, -20, 0] }} transition={{ repeat: Infinity, duration: 19, ease: 'easeInOut' }} />
      <motion.div className="absolute -bottom-40 left-1/4 w-[420px] h-[420px] rounded-full blur-3xl" style={{ background: '#FAF3E8', opacity: 0.8 }} animate={{ y: [0, 28, 0] }} transition={{ repeat: Infinity, duration: 15, ease: 'easeInOut' }} />

      {/* ECG sweeps */}
      <EcgLine top="12%" dur={16} o={0.13} />
      <EcgLine top="82%" dur={22} o={0.1} />

      {/* floating glyphs */}
      <Glyph d={P.plus} x="6%" y="22%" size={40} dur={8} o={0.12} />
      <Glyph d={P.pulse} x="88%" y="16%" size={56} dur={10} delay={1} o={0.12} />
      <Glyph d={P.shield} x="12%" y="68%" size={52} dur={11} delay={0.5} o={0.1} />
      <Glyph d={P.heart} x="84%" y="62%" size={44} dur={9} delay={1.4} o={0.11} />
      <Glyph d={P.drop} x="70%" y="84%" size={38} dur={8.5} delay={0.8} o={0.1} />
      <Glyph d={P.pill} x="22%" y="40%" size={40} dur={12} delay={2} o={0.09} />
      <Glyph d={P.scope} x="78%" y="40%" size={42} dur={10.5} delay={0.3} o={0.09} />
      <Glyph d={P.cross} x="45%" y="90%" size={36} dur={9.5} delay={1.1} o={0.08} />

      {/* faint dot grid */}
      <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(#BFDBFE 1px, transparent 1px)', backgroundSize: '26px 26px', opacity: 0.16 }} />
    </div>
  );
}
