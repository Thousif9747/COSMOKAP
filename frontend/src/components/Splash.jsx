import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import SkinlyLogo from './SkinlyLogo.jsx';

const BLUE = '#2563EB';
const ACCENT = '#0EA5E9';
const INK = '#0F172A';
const MUTED = '#64748B';

// Premium minimal entry popup — appears shortly after the app opens.
export default function Splash({ onStart, onClose }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setShow(true), 700);
    return () => clearTimeout(t);
  }, []);

  if (!show) return null;

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(15,23,42,0.45)', backdropFilter: 'blur(6px)' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={onClose}
    >
      <motion.div
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, scale: 0.92, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 12 }}
        transition={{ type: 'spring', stiffness: 260, damping: 26 }}
        className="relative w-full max-w-md bg-white overflow-hidden"
        style={{ borderRadius: 24, boxShadow: '0 32px 80px -24px rgba(15,23,42,0.4)' }}
      >
        <div className="h-1.5" style={{ background: `linear-gradient(90deg, ${BLUE}, ${ACCENT})` }} />
        <button onClick={onClose} aria-label="Close" className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 transition-colors">×</button>

        <div className="px-8 py-8 text-center">
          <div className="flex justify-center mb-4"><SkinlyLogo className="h-16 w-16" imgClassName="h-16 w-16 object-contain" /></div>
          <h2 className="text-2xl font-semibold" style={{ color: INK }}>Welcome to COSMOKAP</h2>
          <p className="text-sm mt-1 mb-5" style={{ color: MUTED }}>Your advanced skin assessment takes about 3 minutes.</p>

          <div className="text-left text-sm space-y-2.5 mb-6 rounded-2xl p-4" style={{ background: '#F8FAFC', color: MUTED }}>
            {['Personalized skin insights', 'Dermatologist-reviewed method', 'Secure and private by design'].map((t) => (
              <p key={t} className="flex items-center gap-2.5">
                <span className="w-5 h-5 rounded-full flex items-center justify-center shrink-0" style={{ background: '#DBEAFE', color: BLUE }}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" className="h-3 w-3"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                </span>
                {t}
              </p>
            ))}
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={onStart}
            className="w-full py-3.5 rounded-full text-white font-bold transition-shadow"
            style={{ background: `linear-gradient(135deg, ${BLUE}, ${ACCENT})`, boxShadow: '0 12px 28px -10px rgba(37,99,235,0.55)' }}
          >
            Begin Assessment
          </motion.button>
          <button onClick={onClose} className="mt-3 text-xs font-medium hover:underline" style={{ color: MUTED }}>Not now</button>
          <Link to="/admin/login" className="block mt-2 text-xs font-medium" style={{ color: BLUE }}>Doctor login</Link>
        </div>
      </motion.div>
    </motion.div>
  );
}

