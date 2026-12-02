import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../api.js';
import { DEMO_CONSENT } from '../demoData.js';
import { useSurvey } from '../store/survey.js';

const INK = '#0F172A';
const MUTED = '#64748B';

function parseConsent(text) {
  if (!text) return { title: '', guide: '', items: [] };
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const items = [];
  let title = '';
  let guide = '';
  let current = null;
  let inGuide = false;
  let waitForTitle = false;
  for (const line of lines) {
    const m = line.match(/^(\d+)\.\s*(.*)/);
    if (m) {
      if (current) items.push(current);
      const num = parseInt(m[1], 10);
      const rest = m[2];
      if (num === 1) { waitForTitle = true; current = null; continue; }
      if (num === 2) { inGuide = true; current = null; continue; }
      inGuide = false;
      waitForTitle = false;
      current = { num, heading: rest, body: [] };
      continue;
    }
    if (waitForTitle) { title = line; waitForTitle = false; continue; }
    if (inGuide) { guide += (guide ? '\n' : '') + line; continue; }
    if (line.startsWith('INFORMED CONSENT FORM')) continue;
    if (current) current.body.push(line);
  }
  if (current) items.push(current);
  return { title, guide, items };
}

const ITEM_EMOJIS = { 3: '\u{1F3AF}', 4: '\u{1F465}', 5: '\u{1F9EA}', 6: '\u{1F4AC}', 7: '\u{23F1}\u{FE0F}', 8: '\u{1F31F}', 9: '\u{2696}\u{FE0F}', 10: '\u{1F6AA}', 11: '\u{1F4B0}', 12: '\u{2694}\u{FE0F}', 13: '\u{1F512}', 14: '\u{1F6E8}\u{FE0F}', 15: '\u{1F4DD}' };

function FloatingShape({ color, size, x, y, delay, type }) {
  return (
    <motion.div className="absolute pointer-events-none" style={{ left: `${x}%`, top: `${y}%`, width: size, height: size, opacity: 0.06 }}
      animate={{ y: [0, -20, 0], x: [0, 10, 0], rotate: [0, type === 'diamond' ? 45 : 90, 0], scale: [1, 1.1, 1] }}
      transition={{ duration: 7 + delay, repeat: Infinity, ease: 'easeInOut', delay }}
    >
      {type === 'circle' && <div className="w-full h-full rounded-full" style={{ border: `2px solid ${color}` }} />}
      {type === 'diamond' && <div className="w-full h-full" style={{ border: `2px solid ${color}`, transform: 'rotate(45deg)' }} />}
      {type === 'ring' && <div className="w-full h-full rounded-full" style={{ border: `3px solid ${color}` }} />}
      {type === 'dot' && <div className="w-full h-full rounded-full" style={{ background: color }} />}
      {type === 'square' && <div className="w-full h-full rounded-md" style={{ border: `2px solid ${color}` }} />}
      {type === 'cross' && (
        <div className="relative w-full h-full">
          <div className="absolute top-1/2 left-0 w-full h-0.5 -translate-y-1/2" style={{ background: color }} />
          <div className="absolute left-1/2 top-0 h-full w-0.5 -translate-x-1/2" style={{ background: color }} />
        </div>
      )}
    </motion.div>
  );
}

export default function Consent() {
  const [doc, setDoc] = useState(null);
  const [agreed, setAgreed] = useState(false);
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');
  const [scrolledToBottom, setScrolledToBottom] = useState(false);
  const nav = useNavigate();
  const { setSession, reset } = useSurvey();

  useEffect(() => {
    api.get('/api/consent/active').then(setDoc).catch(() => setDoc({ ...DEMO_CONSENT }));
  }, []);

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (!agreed) return setError('Please confirm your consent to continue.');
    if (!doc) return setError('Please wait for the consent information to load.');
    if (doc.demoMode) {
      reset();
      setSession(`demo-${Date.now()}`);
      nav('/survey');
      return;
    }
    try {
      const r = await api.post('/api/consent', { participantName: name, participantAge: age, contact: address, agreed });
      reset();
      setSession(r.sessionId);
      nav('/survey');
    } catch {
      setError('We couldn’t start your survey. Check your connection and try again.');
    }
  }

  const parsed = parseConsent(doc?.content);

  const shapes = [
    { color: '#4F46E5', size: 140, x: 3, y: 8, delay: 0, type: 'circle' },
    { color: '#7C3AED', size: 80, x: 82, y: 12, delay: 1.2, type: 'diamond' },
    { color: '#DB2777', size: 60, x: 70, y: 70, delay: 2.5, type: 'ring' },
    { color: '#059669', size: 100, x: 10, y: 78, delay: 0.8, type: 'dot' },
    { color: '#D97706', size: 50, x: 55, y: 5, delay: 3, type: 'square' },
    { color: '#0EA5E9', size: 70, x: 90, y: 55, delay: 1.8, type: 'cross' },
    { color: '#8B5CF6', size: 40, x: 35, y: 85, delay: 2, type: 'circle' },
    { color: '#EC4899', size: 55, x: 45, y: 15, delay: 0.5, type: 'diamond' },
  ];

  return (
    <div className="min-h-screen relative overflow-hidden" style={{ background: 'linear-gradient(160deg, #EEF2FF 0%, #F5F3FF 35%, #FDF2F8 65%, #ECFDF5 100%)' }}>
      {/* Animated background shapes */}
      {shapes.map((s, i) => <FloatingShape key={i} {...s} />)}

      {/* Gradient wash */}
      <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 30% 20%, rgba(79,70,229,0.06) 0%, transparent 50%), radial-gradient(ellipse at 70% 80%, rgba(219,39,119,0.05) 0%, transparent 50%)' }} />

      <div className="relative z-10 mx-auto w-full max-w-[720px] px-3 sm:px-6 py-5 sm:py-8">
        <motion.div initial={{ opacity: 0, y: 28, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 140, damping: 20 }}
          className="bg-white/80 backdrop-blur-sm p-5 sm:p-7"
          style={{ borderRadius: 28, boxShadow: '0 32px 80px -24px rgba(79,70,229,0.2), 0 0 0 1px rgba(129,140,248,0.12)' }}
        >
          {/* Header */}
          <div className="flex items-start gap-3 mb-5">
            <motion.div initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.15, type: 'spring', stiffness: 200 }}
              className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center text-white shrink-0"
              style={{ background: 'linear-gradient(135deg, #4F46E5, #7C3AED)', boxShadow: '0 8px 20px -6px rgba(79,70,229,0.45)' }}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 sm:h-6 sm:w-6">
                <path d="M12 3l7.5 3v5.5c0 4.5-3 8-7.5 9.5-4.5-1.5-7.5-5-7.5-9.5V6z" /><path d="M9 11.5l2.2 2.2L15.5 9.5" />
              </svg>
            </motion.div>
            <div className="flex-1">
              <motion.h1 initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
                className="text-lg sm:text-xl font-bold leading-tight" style={{ color: INK }}>Informed Consent</motion.h1>
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
                className="text-[11px] sm:text-xs mt-0.5" style={{ color: MUTED }}>Cross-Sectional Study · MIMS, Mandya · ~1 hour</motion.p>
            </div>
            <motion.span initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.35 }}
              className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1.5 rounded-full"
              style={{ background: 'linear-gradient(135deg, #EEF2FF, #F5F3FF)', color: '#4F46E5', border: '1px solid #C7D2FE' }}>
              15 points · ~2 min
            </motion.span>
          </div>

          {doc?.demoMode && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[11px] font-bold rounded-full px-3 py-1 mb-3 inline-block" style={{ background: '#FEF3C7', color: '#92400E' }}>
              Offline demo
            </motion.p>
          )}

          {/* Study info card */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
            className="p-3.5 sm:p-4 rounded-2xl mb-4" style={{ background: 'linear-gradient(135deg, #EEF2FF, #F5F3FF)', border: '1px solid #C7D2FE' }}
          >
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-sm">{'\u{1F4DA}'}</span>
              <p className="text-xs sm:text-sm font-bold" style={{ color: '#4F46E5' }}>{parsed.title || 'Knowledge, Attitude and Practices on the use of Cosmetics'}</p>
            </div>
            <p className="text-[11px] sm:text-xs leading-relaxed" style={{ color: '#6366F1' }}>
              {parsed.guide ? parsed.guide.replace(/\n/g, ' · ') : 'Dr. Manjushri K.R. · Dr. Harish M.R.'}
            </p>
          </motion.div>

          {/* Consent items */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
            className="rounded-2xl overflow-hidden mb-4" style={{ border: '1px solid #E2E8F0' }}
          >
            <div className="px-4 py-2.5 flex items-center justify-between" style={{ background: 'linear-gradient(135deg, #F8FAFC, #F1F5F9)' }}>
              <p className="text-[11px] sm:text-xs font-bold tracking-wider uppercase flex items-center gap-1.5" style={{ color: '#64748B' }}>
                <span>{'\u{1F4DD}'}</span> Please Read Carefully
              </p>
              <p className="text-[10px] sm:text-[11px]" style={{ color: '#94A3B8' }}>{parsed.items.length || 13} items</p>
            </div>
            <div className="px-3 sm:px-4 max-h-[34vh] overflow-y-auto" style={{ scrollbarWidth: 'thin', scrollbarColor: '#CBD5E1 transparent' }}
              onScroll={(e) => { const el = e.target; if (el.scrollTop + el.clientHeight >= el.scrollHeight - 20) setScrolledToBottom(true); }}
            >
              {parsed.items.map((item, i) => (
                <motion.div key={item.num} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.55 + i * 0.04 }}
                  className="flex gap-3 py-3 border-b last:border-b-0" style={{ borderColor: '#F1F5F9' }}
                >
                  <span className="shrink-0 w-8 h-8 rounded-xl flex items-center justify-center text-sm"
                    style={{ background: 'linear-gradient(135deg, #EEF2FF, #E0E7FF)', color: '#4F46E5' }}>
                    {ITEM_EMOJIS[item.num] || '\u{2714}\u{FE0F}'}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] sm:text-[13px] font-semibold leading-snug" style={{ color: INK }}>{item.heading}</p>
                    {item.body.length > 0 && (
                      <p className="text-[11px] sm:text-xs leading-relaxed mt-0.5" style={{ color: MUTED }}>{item.body.join(' · ').replace(/^- /g, '')}</p>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
            {!scrolledToBottom && (
              <div className="px-4 py-2 text-center text-[10px] sm:text-[11px] font-medium" style={{ color: '#94A3B8', background: '#F8FAFC', borderTop: '1px solid #F1F5F9' }}>
                {'\u{1F447}'} Scroll down to read all items
              </div>
            )}
          </motion.div>

          <motion.form onSubmit={submit} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
            {/* Participant details */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 mb-3">
              {[
                { value: name, set: setName, placeholder: 'Full Name', icon: '\u{1F464}' },
                { value: age, set: setAge, placeholder: 'Age', icon: '\u{1F4C5}' },
                { value: address, set: setAddress, placeholder: 'Contact', icon: '\u{1F4DE}' },
              ].map((inp) => (
                <div key={inp.placeholder} className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs pointer-events-none">{inp.icon}</span>
                  <input value={inp.value} onChange={(e) => inp.set(e.target.value)} placeholder={inp.placeholder}
                    className="w-full pl-8 pr-3 py-2.5 sm:py-3 text-xs sm:text-sm rounded-xl outline-none transition-all focus:ring-2 focus:ring-indigo-200"
                    style={{ border: '1.5px solid #E2E8F0', color: INK, background: 'white' }} />
                </div>
              ))}
            </div>

            {/* Consent checkbox */}
            <motion.label whileHover={{ scale: 1.005 }} whileTap={{ scale: 0.995 }}
              className="flex items-start gap-3 p-3.5 sm:p-4 rounded-2xl cursor-pointer mb-3 transition-all"
              style={{ border: `2px solid ${agreed ? '#4F46E5' : '#E2E8F0'}`, background: agreed ? 'linear-gradient(135deg, #EEF2FF, #F5F3FF)' : '#F8FAFC' }}
            >
              <motion.span className="w-5 h-5 sm:w-6 sm:h-6 rounded-lg flex items-center justify-center border-2 shrink-0 mt-0.5 transition-all"
                style={agreed ? { borderColor: '#4F46E5', background: '#4F46E5', color: '#fff' } : { borderColor: '#CBD5E1', color: 'transparent' }}
                animate={agreed ? { scale: [1, 1.2, 1] } : {}}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} className="h-3 w-3 sm:h-3.5 sm:w-3.5"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
              </motion.span>
              <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="sr-only" />
              <div>
                <span className="text-[12px] sm:text-[13px] font-semibold leading-relaxed block" style={{ color: INK }}>
                  I voluntarily consent to participate.
                </span>
                <span className="text-[10px] sm:text-[11px] leading-relaxed block mt-0.5" style={{ color: MUTED }}>
                  I can withdraw anytime without reason. My data stays confidential.
                </span>
              </div>
            </motion.label>

            {error && (
              <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="text-[11px] sm:text-xs font-semibold mb-2 px-3 py-2 rounded-xl" style={{ color: '#DC2626', background: '#FEF2F2' }}>
                {error}
              </motion.p>
            )}

            <motion.button type="submit" whileHover={{ scale: 1.01, boxShadow: '0 16px 32px -10px rgba(79,70,229,0.55)' }} whileTap={{ scale: 0.99 }}
              className="w-full py-3.5 sm:py-4 rounded-2xl text-white text-sm sm:text-base font-bold transition-all"
              style={{ background: 'linear-gradient(135deg, #4F46E5, #7C3AED)', boxShadow: '0 12px 28px -10px rgba(79,70,229,0.5)' }}>
              I Agree \u2014 Begin Assessment
            </motion.button>

            <p className="text-center text-[10px] sm:text-[11px] mt-3 flex items-center justify-center gap-1.5" style={{ color: '#94A3B8' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-3 w-3"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
              Institution Ethics Committee, MIMS, Mandya · Secure & private
            </p>
          </motion.form>
        </motion.div>
      </div>
    </div>
  );
}

