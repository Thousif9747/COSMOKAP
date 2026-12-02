import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Splash from '../components/Splash.jsx';
import MedicalBackground from '../components/MedicalBackground.jsx';
import SkinlyLogo from '../components/SkinlyLogo.jsx';

const BLUE = '#2563EB';
const ACCENT = '#0EA5E9';
const INK = '#0F172A';
const MUTED = '#64748B';

function GreenCheck() {
  return (
    <span className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5" style={{ background: '#10B981' }}>
      <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
    </span>
  );
}

function Star() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4"><path d="M12 2.5l2.9 5.9 6.6 1-4.7 4.6 1.1 6.5L12 17.4l-5.9 3.1 1.1-6.5L2.5 9.4l6.6-1z" /></svg>
  );
}

function FloatCard({ className = '', style = {}, delay = 0, children }) {
  return (
    <motion.div
      className={`absolute bg-white/95 backdrop-blur px-4 py-3 flex items-center gap-3 ${className}`}
      style={{ borderRadius: 18, boxShadow: '0 20px 45px -18px rgba(15,23,42,0.35)', border: '1px solid #EEF2F7', ...style }}
      animate={{ y: [0, -12, 0] }}
      transition={{ repeat: Infinity, duration: 4.5, delay, ease: 'easeInOut' }}
    >
      {children}
    </motion.div>
  );
}

const BULLETS = [
  'Start with a proper skin analysis — no guesswork, no trial-and-error routines.',
  'Get a personalized skin plan built just for your skin type and lifestyle.',
  'Doctor-reviewed insights from clinicians who actually care about your glow.',
];

export default function Landing() {
  const [entered, setEntered] = useState(false);
  const [heroMissing, setHeroMissing] = useState(false);
  const [heroOk, setHeroOk] = useState(false);

  return (
    <div className="min-h-screen relative overflow-hidden" style={{ background: '#FFFFFF' }}>
      <MedicalBackground />
      <AnimatePresence>{!entered && <Splash onStart={() => setEntered(true)} onClose={() => setEntered(true)} />}</AnimatePresence>

      {/* top brand bar */}
      <header className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-8 pt-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <SkinlyLogo className="h-10 w-10" imgClassName="h-10 w-10 object-contain" />
          <span className="text-xl font-bold tracking-tight" style={{ color: INK }}>COSMOKAP</span>
        </div>
        <div className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-semibold" style={{ color: BLUE }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-4 w-4"><path d="M12 3l7.5 3v5.5c0 4.5-3 8-7.5 9.5-4.5-1.5-7.5-5-7.5-9.5V6z" /><path d="M9 11.5l2.2 2.2L15.5 9.5" /></svg>
          Dermatologist Reviewed
        </div>
      </header>

      {/* hero */}
      <main className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-8 pt-8 sm:pt-14 pb-16 grid lg:grid-cols-2 gap-10 lg:gap-6 items-center">
        <motion.div initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }}>
          <h1 className="font-extrabold tracking-tight leading-[1.08] text-4xl sm:text-5xl xl:text-[3.4rem]" style={{ color: INK }}>
            Tired of Breakouts? Maybe it&rsquo;s time to{' '}
            <span className="relative inline-block" style={{ color: BLUE }}>
              understand your skin
              <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 300 14" fill="none" preserveAspectRatio="none">
                <motion.path
                  d="M4 10 C 60 3, 150 3, 296 8"
                  stroke={BLUE} strokeWidth={5} strokeLinecap="round"
                  initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.5, duration: 0.7, ease: 'easeOut' }}
                />
                <motion.path
                  d="M8 13 C 90 8, 200 8, 292 12"
                  stroke={ACCENT} strokeWidth={3} strokeLinecap="round" opacity={0.7}
                  initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.75, duration: 0.6, ease: 'easeOut' }}
                />
              </svg>
            </span>{' '}
            for good.
          </h1>

          <p className="mt-6 text-base sm:text-lg leading-relaxed" style={{ color: '#334155' }}>
            Tired of hiding spots with creams and filters? Take our 3-minute assessment, fix the root cause,
            and get a personalized skin profile built for you — plus a recap you can actually use.
          </p>

          <ul className="mt-7 space-y-4">
            {BULLETS.map((b, i) => (
              <motion.li
                key={b} initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 + i * 0.15 }}
                className="flex gap-3 text-[15px] leading-relaxed" style={{ color: INK }}
              >
                <GreenCheck />
                <span>{b}</span>
              </motion.li>
            ))}
          </ul>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }} className="mt-8">
            <Link
              to="/consent"
              className="inline-flex items-center gap-2 px-9 py-4 rounded-2xl text-white text-base font-bold transition-transform hover:scale-[1.03]"
              style={{ background: `linear-gradient(135deg, ${BLUE}, ${ACCENT})`, boxShadow: '0 16px 34px -12px rgba(37,99,235,0.6)' }}
            >
              Start My Skin Assessment
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
            </Link>
            <p className="mt-4 flex items-center gap-1.5 text-sm font-semibold" style={{ color: INK }}>
              <span style={{ color: '#F59E0B' }}><Star /></span>
              Trusted by 10,000+ Patients&nbsp;<span style={{ color: MUTED }}>| 4.8/5 Patient Rating</span>
            </p>
          </motion.div>
        </motion.div>

        {/* visual */}
        {/* Mobile visual - compact card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.2 }}
          className="relative mx-auto w-full max-w-[440px] md:hidden"
        >
          <div className="relative overflow-hidden p-6 text-center" style={{ borderRadius: '2rem', background: 'linear-gradient(165deg, #DBEAFE 0%, #F0F9FF 40%, #F5EFE6 100%)', boxShadow: '0 24px 48px -20px rgba(37,99,235,0.3)' }}>
            {!heroMissing && (
              <img src="/hero.jpg" alt="Healthy skin" className="w-32 h-32 mx-auto rounded-2xl object-cover mb-3" style={{ objectPosition: '72% center' }}
                onLoad={() => setHeroOk(true)} onError={() => setHeroMissing(true)} />
            )}
            {!heroOk && (
              <motion.div animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}>
                <SkinlyLogo className="h-20 w-20 mx-auto" imgClassName="h-24 w-24 object-contain drop-shadow-xl" />
              </motion.div>
            )}
            <p className="text-lg font-bold tracking-tight mt-2" style={{ color: INK }}>COSMOKAP</p>
            <p className="text-[10px] tracking-[0.2em] uppercase mt-1" style={{ color: MUTED }}>Healthy Skin • Happier You</p>
            <div className="flex justify-center gap-2 mt-4">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/80 text-[10px] font-semibold" style={{ color: BLUE }}>
                <span style={{ color: '#F59E0B' }}>{'\u{2B50}'}</span> 4.8 Rating
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/80 text-[10px] font-semibold" style={{ color: '#10B981' }}>
                {'\u{2705}'} Dermatologist Reviewed
              </div>
            </div>
          </div>
        </motion.div>

        {/* Desktop visual - full hero */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.2 }}
          className="relative mx-auto w-full max-w-[440px] hidden md:block"
        >
          <div
            className="relative overflow-hidden"
            style={{ borderRadius: '2.5rem', aspectRatio: '4/4.6', background: 'linear-gradient(165deg, #DBEAFE 0%, #F0F9FF 40%, #F5EFE6 100%)', boxShadow: '0 40px 80px -32px rgba(37,99,235,0.35)' }}
          >
            {!heroMissing && (
              <img
                src="/hero.jpg" alt="Model with healthy glowing skin"
                className="absolute inset-0 w-full h-full object-cover"
                style={{ borderRadius: '2.5rem', objectPosition: '72% center' }}
                onLoad={() => setHeroOk(true)}
                onError={() => setHeroMissing(true)}
              />
            )}
            {!heroOk && (
              <>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut' }}>
                <SkinlyLogo className="h-36 w-36" imgClassName="h-44 w-44 object-contain drop-shadow-xl" />
              </motion.div>
              <p className="mt-3 text-2xl font-bold tracking-tight" style={{ color: INK }}>COSMOKAP</p>
              <p className="text-xs tracking-[0.3em] uppercase mt-1" style={{ color: MUTED }}>Healthy Skin • Happier You</p>
            </div>
            <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full" style={{ background: 'radial-gradient(circle, rgba(14,165,233,0.35), transparent 70%)' }} />
            <div className="absolute -bottom-20 -left-20 w-72 h-72 rounded-full" style={{ background: 'radial-gradient(circle, rgba(37,99,235,0.25), transparent 70%)' }} />
              </>
            )}
          </div>

          <FloatCard className="gap-3" style={{ top: '8%', left: '-8%' }} delay={0.4}>
            <span className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold" style={{ background: `linear-gradient(135deg, ${BLUE}, ${ACCENT})` }}>4.8</span>
            <span><span className="flex" style={{ color: '#F59E0B' }}><Star /><Star /><Star /><Star /><Star /></span><span className="text-xs font-semibold" style={{ color: MUTED }}>Patient rating</span></span>
          </FloatCard>

          <FloatCard style={{ bottom: '22%', right: '-6%' }} delay={1.4}>
            <span className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: '#DBEAFE', color: BLUE }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-5 w-5"><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>
            </span>
            <span className="text-sm font-bold" style={{ color: INK }}>3 min<span className="block text-xs font-medium" style={{ color: MUTED }}>20 quick questions</span></span>
          </FloatCard>

          <FloatCard style={{ bottom: '4%', left: '6%' }} delay={2.2}>
            <span className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: '#D1FAE5', color: '#10B981' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-5 w-5"><path d="M12 3l7.5 3v5.5c0 4.5-3 8-7.5 9.5-4.5-1.5-7.5-5-7.5-9.5V6z" /><path d="M9 11.5l2.2 2.2L15.5 9.5" /></svg>
            </span>
            <span className="text-sm font-bold" style={{ color: INK }}>Dermatologist<span className="block text-xs font-medium" style={{ color: MUTED }}>Reviewed method</span></span>
          </FloatCard>
        </motion.div>
      </main>
    </div>
  );
}

