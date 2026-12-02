import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useSurvey } from '../store/survey.js';

const SECTIONS = {
  'About You':   { emoji: '\u{1F464}', accent: '#4F46E5', ring: '#818CF8' },
  'Knowledge':   { emoji: '\u{1F9E0}', accent: '#7C3AED', ring: '#A78BFA' },
  'Attitude':    { emoji: '\u{1F49C}', accent: '#DB2777', ring: '#F472B6' },
  'Practices':   { emoji: '\u{1F33F}', accent: '#059669', ring: '#34D399' },
  'Correlation': { emoji: '\u{1F517}', accent: '#D97706', ring: '#FBBF24' },
};

function labelOf(q, v) {
  if (Array.isArray(v)) return v.map((x) => labelOf(q, x)).join(', ');
  const opt = q?.options?.find((o) => String(o.value) === String(v));
  return opt ? opt.label : String(v ?? '\u2014');
}

function Confetti() {
  const pieces = Array.from({ length: 60 }, (_, i) => ({
    id: i, x: Math.random() * 100, delay: Math.random() * 1.2,
    color: ['#4F46E5', '#DB2777', '#059669', '#D97706', '#7C3AED', '#EC4899', '#0EA5E9', '#F59E0B', '#10B981', '#EF4444'][i % 10],
    rotation: Math.random() * 720, size: 4 + Math.random() * 8,
    type: ['circle', 'square', 'strip'][i % 3],
  }));
  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      {pieces.map((p) => (
        <motion.div key={p.id}
          initial={{ y: -30, x: `${p.x}vw`, opacity: 1, rotate: 0 }}
          animate={{ y: '110vh', opacity: [1, 1, 0], rotate: p.rotation }}
          transition={{ duration: 2.5 + Math.random() * 2, delay: p.delay, ease: 'easeOut' }}
          style={{ position: 'absolute', width: p.size, height: p.type === 'strip' ? p.size * 2.5 : p.size, borderRadius: p.type === 'circle' ? '50%' : '2px', background: p.color }}
        />
      ))}
    </div>
  );
}

export default function ThankYou() {
  const { answers, questions, reset, sessionId } = useSurvey();
  const [visible, setVisible] = useState(false);

  useEffect(() => { setTimeout(() => setVisible(true), 300); }, []);

  const answered = Object.keys(answers).length;

  const sectionGroups = {};
  questions.forEach((q) => {
    if (answers[q.id] !== undefined) {
      if (!sectionGroups[q.sectionLabel]) sectionGroups[q.sectionLabel] = [];
      sectionGroups[q.sectionLabel].push(q);
    }
  });

  return (
    <div className="min-h-screen relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #EEF2FF 0%, #F5F3FF 30%, #FDF2F8 60%, #ECFDF5 100%)' }}>
      <Confetti />

      {/* Floating shapes */}
      {[
        { color: '#4F46E5', size: 120, x: 5, y: 10 }, { color: '#DB2777', size: 80, x: 85, y: 15 },
        { color: '#059669', size: 60, x: 75, y: 75 }, { color: '#D97706', size: 90, x: 10, y: 80 },
        { color: '#7C3AED', size: 50, x: 50, y: 5 },
      ].map((s, i) => (
        <motion.div key={i} className="absolute rounded-full opacity-[0.06] pointer-events-none"
          style={{ width: s.size, height: s.size, background: s.color, left: `${s.x}%`, top: `${s.y}%` }}
          animate={{ y: [0, -18, 0], x: [0, 10, 0], scale: [1, 1.12, 1] }}
          transition={{ duration: 7 + i, repeat: Infinity, ease: 'easeInOut', delay: i * 0.8 }}
        />
      ))}

      <div className="relative z-10 min-h-screen flex items-center justify-center p-4 sm:p-6">
        <motion.div initial={{ opacity: 0, y: 30, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 140, damping: 20 }}
          className="max-w-lg w-full bg-white/80 backdrop-blur-sm p-6 sm:p-10 text-center"
          style={{ borderRadius: 32, boxShadow: '0 32px 80px -32px rgba(79,70,229,0.25), 0 0 0 1px rgba(129,140,248,0.15)' }}
        >
          {/* Animated badge */}
          <motion.div initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.2, type: 'spring', stiffness: 200, damping: 12 }}
            className="w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-5 rounded-full flex items-center justify-center text-white text-4xl sm:text-5xl"
            style={{ background: 'linear-gradient(135deg, #059669, #34D399)', boxShadow: '0 20px 40px -12px rgba(5,150,105,0.5)' }}
          >
            {'\u{2714}\u{FE0F}'}
          </motion.div>

          <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
            className="text-2xl sm:text-3xl font-bold mb-2" style={{ color: '#0F172A' }}>
            Assessment Complete!
          </motion.h1>

          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }}
            className="text-sm sm:text-base mb-6" style={{ color: '#64748B' }}>
            You answered <span className="font-bold" style={{ color: '#4F46E5' }}>{answered}</span> question{answered === 1 ? '' : 's'}. {sessionId?.startsWith('demo-') ? 'This was an offline demo. Your answers stayed on this device.' : 'Your responses have been submitted to the study.'}
          </motion.p>

          {/* Section recap */}
          {Object.keys(sectionGroups).length > 0 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}
              className="text-left mb-6 space-y-3 max-h-64 overflow-y-auto pr-1" style={{ scrollbarWidth: 'thin' }}
            >
              <p className="text-[10px] sm:text-xs font-bold tracking-[0.15em] uppercase" style={{ color: '#64748B' }}>Your Skin Profile Recap</p>
              {Object.entries(sectionGroups).map(([secLabel, qs]) => {
                const sec = SECTIONS[secLabel] || { emoji: '\u{2728}', accent: '#475569', ring: '#94A3B8' };
                return (
                  <div key={secLabel} className="rounded-2xl p-3 sm:p-4" style={{ background: `${sec.accent}08`, border: `1px solid ${sec.ring}30` }}>
                    <p className="text-[11px] sm:text-xs font-bold mb-2 flex items-center gap-1.5" style={{ color: sec.accent }}>
                      <span>{sec.emoji}</span> {secLabel}
                    </p>
                    {qs.slice(0, 3).map((q) => (
                      <div key={q.id} className="mb-1.5 last:mb-0">
                        <p className="text-[11px] sm:text-xs font-medium" style={{ color: '#0F172A' }}>{q.questionText.slice(0, 60)}{q.questionText.length > 60 ? '...' : ''}</p>
                        <p className="text-[10px] sm:text-[11px] font-semibold" style={{ color: sec.accent }}>{String(labelOf(q, answers[q.id])).slice(0, 80)}</p>
                      </div>
                    ))}
                    {qs.length > 3 && <p className="text-[10px] mt-1" style={{ color: '#64748B' }}>+{qs.length - 3} more</p>}
                  </div>
                );
              })}
              <p className="text-[10px] italic" style={{ color: '#94A3B8' }}>This is a recap for your reference \u2014 not a diagnosis.</p>
            </motion.div>
          )}

          {/* Actions */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65 }} className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/" onClick={reset}
              className="inline-block px-8 py-3.5 rounded-full text-white font-bold text-sm sm:text-base transition-all hover:scale-105"
              style={{ background: 'linear-gradient(135deg, #4F46E5, #7C3AED)', boxShadow: '0 12px 28px -10px rgba(79,70,229,0.5)' }}>
              Back to Home
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}

