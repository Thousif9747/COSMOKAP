import { useEffect, useState, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../api.js';
import { DEMO_QUESTIONS } from '../demoData.js';
import OptionIcon from '../components/OptionIcon.jsx';
import { useSurvey } from '../store/survey.js';

const INK = '#0F172A';
const MUTED = '#64748B';

const SECTIONS = {
  'About You':   { emoji: '\u{1F464}', accent: '#4F46E5', ring: '#818CF8', light: '#EEF2FF', shapes: ['circle', 'dot', 'ring'] },
  'Knowledge':   { emoji: '\u{1F9E0}', accent: '#7C3AED', ring: '#A78BFA', light: '#F5F3FF', shapes: ['diamond', 'square', 'dot'] },
  'Attitude':    { emoji: '\u{1F49C}', accent: '#DB2777', ring: '#F472B6', light: '#FDF2F8', shapes: ['heart', 'circle', 'ring'] },
  'Practices':   { emoji: '\u{1F33F}', accent: '#059669', ring: '#34D399', light: '#ECFDF5', shapes: ['hexagon', 'dot', 'diamond'] },
  'Correlation': { emoji: '\u{1F517}', accent: '#D97706', ring: '#FBBF24', light: '#FFFBEB', shapes: ['triangle', 'circle', 'square'] },
};
const FALLBACK = { emoji: '\u{2728}', accent: '#475569', ring: '#94A3B8', light: '#F8FAFC', shapes: ['circle', 'dot'] };

const ENCOURAGEMENTS = [
  { at: 3, text: 'Great start! Keep it up!', emoji: '\u{1F680}' },
  { at: 10, text: "You're doing amazing!", emoji: '\u{2B50}' },
  { at: 20, text: 'Halfway there \u2014 stay awesome!', emoji: '\u{1F3AF}' },
  { at: 30, text: 'Almost done \u2014 you got this!', emoji: '\u{1F4AA}' },
  { at: 38, text: 'Final stretch!', emoji: '\u{1F3C1}' },
];

function Sparkle({ className = 'h-4 w-4' }) {
  return (<svg viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M12 2l2.09 6.26L20.18 10l-6.09 1.74L12 18l-2.09-6.26L3.82 10l6.09-1.74L12 2z" /></svg>);
}
function Shield({ className = 'h-4 w-4' }) {
  return (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 3l7.5 3v5.5c0 4.5-3 8-7.5 9.5-4.5-1.5-7.5-5-7.5-9.5V6z" /><path d="M9 11.5l2.2 2.2L15.5 9.5" /></svg>);
}
function Check({ className = 'h-5 w-5' }) {
  return (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>);
}
function Arrow({ left, className = 'h-4 w-4' }) {
  return (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className}>{left ? <path d="M19 12H5M12 19l-7-7 7-7" /> : <path d="M5 12h14M12 5l7 7-7 7" />}</svg>);
}
function Heart({ className = 'h-4 w-4' }) {
  return (<svg viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" /></svg>);
}

function Confetti({ active }) {
  if (!active) return null;
  const pieces = Array.from({ length: 40 }, (_, i) => ({
    id: i, x: Math.random() * 100, delay: Math.random() * 0.6,
    color: ['#4F46E5', '#DB2777', '#059669', '#D97706', '#7C3AED', '#EC4899', '#0EA5E9', '#F59E0B'][i % 8],
    rotation: Math.random() * 720, size: 5 + Math.random() * 8,
    type: ['circle', 'square', 'strip'][i % 3],
  }));
  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      {pieces.map((p) => (
        <motion.div key={p.id}
          initial={{ y: -30, x: `${p.x}vw`, opacity: 1, rotate: 0 }}
          animate={{ y: '110vh', opacity: [1, 1, 0], rotate: p.rotation }}
          transition={{ duration: 2.2 + Math.random() * 1.5, delay: p.delay, ease: 'easeOut' }}
          style={{ position: 'absolute', width: p.size, height: p.type === 'strip' ? p.size * 2.5 : p.size, borderRadius: p.type === 'circle' ? '50%' : p.type === 'strip' ? '2px' : '2px', background: p.color, transform: p.type === 'strip' ? 'rotate(45deg)' : undefined }}
        />
      ))}
    </div>
  );
}

function SectionBackground({ sec, sectionKey }) {
  const shapes = useMemo(() => {
    const types = sec.shapes || ['circle'];
    return Array.from({ length: 14 }, (_, i) => {
      const type = types[i % types.length];
      const size = 20 + Math.random() * 80;
      return { id: i, type, size, x: Math.random() * 95, y: Math.random() * 95, delay: Math.random() * 5, dur: 6 + Math.random() * 6, opacity: 0.04 + Math.random() * 0.06 };
    });
  }, [sectionKey]);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Gradient wash */}
      <div className="absolute inset-0 transition-all duration-1000" style={{ background: `radial-gradient(ellipse at 20% 20%, ${sec.accent}12 0%, transparent 50%), radial-gradient(ellipse at 80% 80%, ${sec.ring}10 0%, transparent 50%)` }} />
      {/* Shapes */}
      {shapes.map((s) => (
        <motion.div key={s.id} className="absolute"
          style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size, opacity: s.opacity }}
          animate={{ y: [0, -20, 0], x: [0, 12, 0], rotate: [0, s.type === 'diamond' ? 45 : 180, 0], scale: [1, 1.15, 1] }}
          transition={{ duration: s.dur, repeat: Infinity, ease: 'easeInOut', delay: s.delay }}
        >
          {s.type === 'circle' && <div className="w-full h-full rounded-full" style={{ border: `2px solid ${sec.accent}` }} />}
          {s.type === 'dot' && <div className="w-full h-full rounded-full" style={{ background: sec.ring }} />}
          {s.type === 'ring' && <div className="w-full h-full rounded-full" style={{ border: `3px solid ${sec.accent}`, opacity: 0.5 }} />}
          {s.type === 'diamond' && <div className="w-full h-full" style={{ border: `2px solid ${sec.ring}`, transform: 'rotate(45deg)' }} />}
          {s.type === 'square' && <div className="w-full h-full rounded-md" style={{ border: `2px solid ${sec.accent}` }} />}
          {s.type === 'hexagon' && <div className="w-full h-full" style={{ border: `2px solid ${sec.accent}`, borderRadius: '30%', transform: 'rotate(30deg)' }} />}
          {s.type === 'triangle' && <div style={{ width: 0, height: 0, borderLeft: `${s.size / 2}px solid transparent`, borderRight: `${s.size / 2}px solid transparent`, borderBottom: `${s.size}px solid ${sec.accent}18` }} />}
          {s.type === 'heart' && <div className="text-center" style={{ fontSize: s.size, color: `${sec.accent}15`, lineHeight: 1 }}>&#x2665;</div>}
        </motion.div>
      ))}
    </div>
  );
}

function isAnswered(q, value) {
  if (!q?.isRequired) return true;
  if (value === null || value === undefined) return false;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === 'string') return value.trim().length > 0;
  return true;
}

function likertOptions(q) {
  if (q.options?.length) return q.options;
  return [1, 2, 3, 4, 5].map((v) => ({ label: String(v), value: v }));
}

const LIKERT_EMOJIS = ['\u{1F624}', '\u{1F61F}', '\u{1F610}', '\u{1F60A}', '\u{1F929}'];

export default function Survey() {
  const { sessionId, questions, index, answers, direction, setQuestions, setIndex, setAnswer } = useSurvey();
  const [loading, setLoading] = useState(true);
  const [syncError, setSyncError] = useState('');
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [finishing, setFinishing] = useState(false);
  const pendingSave = useRef(Promise.resolve());
  const failedAnswers = useRef(new Map());
  const advancing = useRef(false);
  const demo = sessionId?.startsWith('demo-');
  const [textDraft, setTextDraft] = useState('');
  const [shake, setShake] = useState(0);
  const [autoAdvancing, setAutoAdvancing] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [justSwitchedSection, setJustSwitchedSection] = useState(false);
  const autoTimer = useRef(null);
  const prevSection = useRef(null);
  const nav = useNavigate();

  useEffect(() => () => { if (autoTimer.current) clearTimeout(autoTimer.current); }, []);

  useEffect(() => {
    if (!sessionId) { nav('/consent'); return; }
    setLoading(true);
    setSyncError('');
    const request = demo ? Promise.resolve(DEMO_QUESTIONS) : api.get('/api/questions/active');
    request.then((qs) => {
      setQuestions(qs); setLoading(false);
      const q = qs[index];
      if (q && answers[q.id] !== undefined && q.questionType === 'text') setTextDraft(String(answers[q.id] ?? ''));
    }).catch(() => {
      setQuestions([]);
      setSyncError('The survey couldn’t load. Check your connection and try again.');
      setLoading(false);
    });
  }, [sessionId, demo, loadAttempt]);

  const q = questions[index] || null;
  const total = questions.length;
  const lastQuestion = index + 1 === total;
  const sec = q ? (SECTIONS[q.sectionLabel] || FALLBACK) : FALLBACK;

  useEffect(() => {
    if (!q) return;
    if (prevSection.current && prevSection.current !== q.sectionLabel) {
      setShowConfetti(true); setJustSwitchedSection(true);
      setTimeout(() => setShowConfetti(false), 2500);
      setTimeout(() => setJustSwitchedSection(false), 1800);
    }
    prevSection.current = q.sectionLabel;
  }, [q?.sectionLabel]);

  const pct = total ? Math.round(((index + 1) / total) * 100) : 0;
  const minsLeft = total ? Math.max(1, Math.ceil(((total - index) * 7) / 60)) : 0;
  const selected = q ? answers[q.id] : undefined;
  const ok = q ? isAnswered(q, q.questionType === 'text' ? textDraft : selected) : false;
  const encouragement = ENCOURAGEMENTS.find((e) => index === e.at);

  const sectionList = useMemo(() => {
    const seen = new Map();
    questions.forEach((qq) => { if (!seen.has(qq.sectionLabel)) seen.set(qq.sectionLabel, qq.sectionLabel); });
    return Array.from(seen.values());
  }, [questions]);
  const currentSectionIdx = sectionList.indexOf(q?.sectionLabel);

  function autoAdvance() {
    if (index + 1 >= total) finish();
    else { const nq = questions[index + 1]; setTextDraft(nq.questionType === 'text' ? String(answers[nq.id] ?? '') : ''); setIndex(index + 1, 1); }
  }

  async function save(qid, value, shouldAutoAdvance = false) {
    if (advancing.current || finishing) return false;
    if (shouldAutoAdvance) advancing.current = true;
    setAnswer(qid, value);
    setSyncError('');
    const write = pendingSave.current.then(async () => {
      if (!demo) await api.post('/api/answers', { sessionId, questionId: qid, answerValue: value });
      failedAnswers.current.delete(qid);
      return true;
    }).catch(() => {
      failedAnswers.current.set(qid, value);
      setSyncError('This answer hasn’t synced yet. Check your connection and try again.');
      return false;
    });
    pendingSave.current = write;
    const saved = await write;
    if (shouldAutoAdvance && saved) {
      setAutoAdvancing(true);
      autoTimer.current = setTimeout(() => {
        advancing.current = false;
        setAutoAdvancing(false);
        autoAdvance();
      }, 450);
    } else if (shouldAutoAdvance) {
      advancing.current = false;
    }
    return saved;
  }

  async function goNext() {
    if (finishing || advancing.current) return;
    if (!ok) { setShake((s) => s + 1); return; }
    if (q.questionType === 'text' && !(await save(q.id, textDraft))) return;
    if (failedAnswers.current.has(q.id) && !(await save(q.id, failedAnswers.current.get(q.id)))) return;
    if (!(await pendingSave.current)) return;
    autoAdvance();
  }

  function goBack() {
    if (index === 0 || finishing || (advancing.current && !autoAdvancing)) return;
    if (autoTimer.current) clearTimeout(autoTimer.current);
    setAutoAdvancing(false);
    advancing.current = false;
    const pq = questions[index - 1];
    setTextDraft(pq.questionType === 'text' ? String(answers[pq.id] ?? '') : '');
    setIndex(index - 1, -1);
  }

  async function finish() {
    if (finishing) return;
    setFinishing(true);
    setSyncError('');
    try {
      await pendingSave.current;
      if (!demo) {
        for (const [questionId, answerValue] of failedAnswers.current) {
          await api.post('/api/answers', { sessionId, questionId, answerValue });
          failedAnswers.current.delete(questionId);
        }
        await api.post(`/api/sessions/${sessionId}/complete`, {});
      }
      nav('/done');
    } catch {
      setSyncError('The survey couldn’t be submitted. Check your connection and try again.');
    } finally {
      setFinishing(false);
    }
  }

  function toggleMulti(value) {
    const cur = Array.isArray(selected) ? [...selected] : [];
    const i = cur.indexOf(value);
    if (i >= 0) cur.splice(i, 1); else cur.push(value);
    save(q.id, cur);
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #EEF2FF 0%, #F5F3FF 50%, #FDF2F8 100%)' }}>
        <motion.div className="text-center" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
          <motion.div className="w-16 h-16 mx-auto mb-5 rounded-3xl flex items-center justify-center text-3xl" style={{ background: 'linear-gradient(135deg, #4F46E5, #7C3AED)' }} animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.1, 1] }} transition={{ duration: 2, repeat: Infinity }}>
            {'\u{2728}'}
          </motion.div>
          <p className="text-lg font-bold" style={{ color: INK }}>Preparing your assessment</p>
          <p className="text-sm mt-1" style={{ color: MUTED }}>Loading your personalized questions...</p>
        </motion.div>
      </div>
    );
  }

  if (!questions.length) {
    return <div className="min-h-screen flex items-center justify-center" style={{ background: '#F8FAFC' }}><p className="text-sm" style={{ color: MUTED }}>{syncError || "No active questions. Please contact the clinic."} {syncError && <button className="underline" onClick={() => setLoadAttempt((n) => n + 1)}>Retry</button>}</p></div>;
  }

  return (
    <div className="min-h-screen relative overflow-hidden transition-colors duration-700" style={{ background: sec.light }}>
      <Confetti active={showConfetti} />
      <SectionBackground sec={sec} sectionKey={q?.sectionLabel} />

      <div className="relative z-10 mx-auto w-full max-w-[800px] px-3 sm:px-4 md:px-6 pt-3 sm:pt-5 md:pt-8 pb-8 sm:pb-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-3 sm:mb-4">
          <div className="flex items-center gap-2 sm:gap-3">
            <motion.div className="w-9 h-9 sm:w-11 sm:h-11 rounded-2xl flex items-center justify-center text-white font-bold text-base sm:text-lg shadow-lg" style={{ background: `linear-gradient(135deg, ${sec.accent}, ${sec.ring})` }} whileHover={{ scale: 1.05, rotate: 5 }}>
              {sec.emoji}
            </motion.div>
            <div>
              <p className="font-bold leading-tight text-sm sm:text-base" style={{ color: INK }}>COSMOKAP</p>
              <p className="text-[10px] sm:text-xs font-medium" style={{ color: sec.accent }}>{q?.sectionLabel}</p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border" style={{ color: sec.accent, borderColor: sec.ring, background: 'white' }}>
            <Shield className="h-3.5 w-3.5" /> Dermatologist Reviewed
          </div>
        </div>

        {/* Section pills */}
        <div className="flex gap-1.5 sm:gap-2 mb-3 sm:mb-5 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none', WebkitOverflowScrolling: 'touch' }}>
          <style>{`.sec-pills::-webkit-scrollbar{display:none}`}</style>
          {sectionList.map((sl, si) => {
            const s = SECTIONS[sl] || FALLBACK;
            const isCurrent = sl === q?.sectionLabel;
            const isPast = si < currentSectionIdx;
            return (
              <motion.div key={sl} className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full text-[10px] sm:text-xs font-semibold whitespace-nowrap border transition-all duration-300"
                style={{ background: isCurrent ? s.accent : isPast ? s.light : 'white', color: isCurrent ? 'white' : isPast ? s.accent : MUTED, borderColor: isCurrent ? s.accent : isPast ? s.ring : '#E2E8F0' }}
                animate={isCurrent ? { scale: [1, 1.05, 1] } : {}} transition={{ duration: 0.4 }}
              >
                <span>{s.emoji}</span><span className="hidden sm:inline">{sl}</span>
                {isPast && <Check className="h-3 w-3" />}
              </motion.div>
            );
          })}
        </div>

        {/* Progress */}
        <div className="mb-3 sm:mb-5 p-3 sm:p-4 rounded-2xl" style={{ background: 'white', boxShadow: '0 4px 16px -6px rgba(0,0,0,0.08)', border: '1px solid #F1F5F9' }}>
          <div className="flex items-center justify-between mb-2.5 sm:mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center text-sm sm:text-base" style={{ background: `${sec.accent}15`, color: sec.accent }}>
                {sec.emoji}
              </div>
              <div>
                <p className="text-[13px] sm:text-sm font-bold leading-tight" style={{ color: INK }}>
                  Question {index + 1} of {total}
                </p>
                <p className="text-[10px] sm:text-[11px] font-medium" style={{ color: MUTED }}>{sec.label} section</p>
              </div>
            </div>
            <div className="text-right">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full" style={{ background: `${sec.accent}12` }}>
                <span className="text-[13px] sm:text-sm font-black" style={{ color: sec.accent }}>{pct}%</span>
              </div>
              <p className="text-[9px] sm:text-[10px] font-medium mt-0.5" style={{ color: MUTED }}>{minsLeft} min left</p>
            </div>
          </div>
          <div className="h-3 sm:h-3.5 rounded-full overflow-hidden" style={{ background: `${sec.accent}12` }}>
            <motion.div className="h-full rounded-full relative" style={{ background: `linear-gradient(90deg, ${sec.accent}, ${sec.ring})` }} initial={false} animate={{ width: `${pct}%` }} transition={{ type: 'spring', stiffness: 80, damping: 18 }}>
              <motion.div className="absolute right-0 top-1/2 -translate-y-1/2 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-white shadow-lg border-[3px]" style={{ borderColor: sec.accent }} animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 1.5, repeat: Infinity }} />
            </motion.div>
          </div>
        </div>

        {/* Encouragement */}
        <AnimatePresence>
          {encouragement && (
            <motion.div initial={{ opacity: 0, y: -10, height: 0 }} animate={{ opacity: 1, y: 0, height: 'auto' }} exit={{ opacity: 0, y: -10, height: 0 }}
              className="mb-3 sm:mb-4 px-4 py-2.5 sm:py-3 rounded-2xl flex items-center gap-2 text-sm font-semibold"
              style={{ background: 'white', color: sec.accent, border: `2px solid ${sec.ring}`, boxShadow: `0 4px 12px -4px ${sec.accent}33` }}
            >
              <span className="text-lg">{encouragement.emoji}</span> {encouragement.text}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Section intro */}
        <AnimatePresence>
          {justSwitchedSection && (
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: -10 }}
              transition={{ type: 'spring', stiffness: 200, damping: 20 }}
              className="mb-4 sm:mb-6 p-4 sm:p-6 rounded-3xl text-center"
              style={{ background: `linear-gradient(135deg, ${sec.accent}, ${sec.ring})`, color: 'white' }}
            >
              <motion.p className="text-4xl sm:text-5xl mb-2" animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 0.6 }}>{sec.emoji}</motion.p>
              <p className="text-lg sm:text-xl font-bold">{q?.sectionLabel}</p>
              <p className="text-xs sm:text-sm opacity-80 mt-1">Let's continue with a new section</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Question card */}
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div key={q.id + shake} custom={direction}
            initial={{ opacity: 0, x: 80 * direction, scale: 0.96 }}
            animate={{ opacity: 1, x: shake ? [0, -12, 12, -6, 6, 0] : 0, scale: 1 }}
            exit={{ opacity: 0, x: -80 * direction, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 260, damping: 28 }}
            className="bg-white/90 backdrop-blur-sm p-4 sm:p-6 md:p-8"
            style={{ borderRadius: 28, boxShadow: `0 24px 60px -24px ${sec.accent}30, 0 0 0 1px ${sec.ring}20`, border: `1px solid ${sec.ring}30` }}
          >
            <div className="flex items-center gap-2 mb-3 sm:mb-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] sm:text-xs font-bold" style={{ background: sec.light, color: sec.accent }}>
                {sec.emoji} {q.sectionLabel}
              </span>
              {q.isRequired && <span className="text-[10px] sm:text-[11px] font-semibold px-2 py-0.5 rounded-full" style={{ background: '#FEF2F2', color: '#DC2626' }}>Required</span>}
            </div>

            <h1 className="text-lg sm:text-xl md:text-2xl leading-snug font-bold mb-1" style={{ color: INK }}>{q.questionText}</h1>
            <p className="text-[11px] sm:text-xs mb-5 sm:mb-6" style={{ color: MUTED }}>
              {q.questionType === 'multi_select' ? 'Select all that apply \u2014 then hit Continue.' : q.questionType === 'text' ? 'Share anything that may help.' : "Tap an option \u2014 we'll move you along."}
            </p>

            {/* single_choice */}
            {q.questionType === 'single_choice' && (
              <div className="grid gap-2.5 sm:gap-3">
                {(q.options || []).map((o, oi) => {
                  const on = selected === o.value;
                  return (
                    <motion.button key={o.value} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: oi * 0.04 }} whileTap={{ scale: 0.975 }} whileHover={{ scale: 1.01 }}
                      onClick={() => save(q.id, o.value, true)}
                      className="w-full text-left flex items-center gap-3 sm:gap-4 px-3.5 py-3 sm:px-5 sm:py-3.5 rounded-2xl border-2 transition-all duration-200 cursor-pointer"
                      style={{ borderColor: on ? sec.accent : '#E2E8F0', background: on ? sec.light : 'white', boxShadow: on ? `0 8px 24px -8px ${sec.accent}40` : 'none' }}
                    >
                      <span className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center shrink-0 transition-all" style={{ background: on ? sec.accent : sec.light, color: on ? 'white' : sec.accent }}>
                        <OptionIcon value={o.value} />
                      </span>
                      <span className="flex-1 text-[13px] sm:text-[15px] font-semibold" style={{ color: INK }}>{o.label}</span>
                      <motion.span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center border-2 transition-all shrink-0"
                        style={{ borderColor: on ? sec.accent : '#CBD5E1', background: on ? sec.accent : 'transparent', color: on ? 'white' : 'transparent' }}
                        animate={on ? { scale: [1, 1.3, 1] } : {}} transition={{ duration: 0.3 }}
                      ><Check className="h-3 w-3 sm:h-3.5 sm:w-3.5" /></motion.span>
                    </motion.button>
                  );
                })}
              </div>
            )}

            {/* likert */}
            {q.questionType === 'likert' && (
              <div>
                <div className="grid grid-cols-5 gap-1.5 sm:gap-2.5">
                  {likertOptions(q).map((o, oi) => {
                    const on = selected === o.value;
                    return (
                      <motion.button key={o.value} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: oi * 0.06 }} whileTap={{ scale: 0.9 }} whileHover={{ scale: 1.05 }}
                        onClick={() => save(q.id, o.value, true)} title={o.label}
                        className="flex flex-col items-center gap-1 sm:gap-2 py-3 sm:py-4 rounded-2xl border-2 transition-all duration-200"
                        style={{ borderColor: on ? sec.accent : '#E2E8F0', background: on ? sec.light : 'white', boxShadow: on ? `0 10px 24px -10px ${sec.accent}50` : 'none' }}
                      >
                        <motion.span className="text-xl sm:text-2xl" animate={on ? { scale: [1, 1.3, 1], rotate: [0, 10, -10, 0] } : {}} transition={{ duration: 0.4 }}>{LIKERT_EMOJIS[oi]}</motion.span>
                        <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-[10px] sm:text-xs font-bold transition-colors"
                          style={on ? { background: sec.accent, color: 'white' } : { background: '#F1F5F9', color: MUTED }}>{typeof o.value === 'number' ? o.value : String(o.label).charAt(0)}</span>
                        <span className="text-[8px] sm:text-[10px] leading-tight text-center px-0.5 hidden sm:block font-medium" style={{ color: on ? sec.accent : MUTED }}>{o.label}</span>
                      </motion.button>
                    );
                  })}
                </div>
                <div className="flex justify-between text-[10px] sm:text-xs mt-2.5 sm:mt-3 font-medium" style={{ color: MUTED }}>
                  <span>Strongly Disagree</span><span>Strongly Agree</span>
                </div>
              </div>
            )}

            {/* multi_select */}
            {q.questionType === 'multi_select' && (
              <div className="grid sm:grid-cols-2 gap-2.5 sm:gap-3">
                {(q.options || []).map((o, oi) => {
                  const on = Array.isArray(selected) && selected.includes(o.value);
                  return (
                    <motion.button key={o.value} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: oi * 0.04 }} whileTap={{ scale: 0.975 }} whileHover={{ scale: 1.01 }}
                      onClick={() => toggleMulti(o.value)}
                      className="w-full text-left flex items-center gap-3 px-3.5 py-3 sm:px-4 sm:py-3.5 rounded-2xl border-2 transition-all cursor-pointer"
                      style={{ borderColor: on ? sec.accent : '#E2E8F0', background: on ? sec.light : 'white', boxShadow: on ? `0 8px 20px -8px ${sec.accent}35` : 'none' }}
                    >
                      <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 transition-all" style={{ background: on ? sec.accent : '#F1F5F9', color: on ? 'white' : MUTED }}>
                        <OptionIcon value={o.value} />
                      </span>
                      <span className="flex-1 text-[12px] sm:text-[14px] font-semibold" style={{ color: INK }}>{o.label}</span>
                      <motion.span className="w-5 h-5 rounded-lg flex items-center justify-center border-2 shrink-0 transition-all"
                        style={{ borderColor: on ? sec.accent : '#CBD5E1', background: on ? sec.accent : 'transparent', color: on ? 'white' : 'transparent' }}
                        animate={on ? { scale: [1, 1.3, 1] } : {}}
                      ><Check className="h-3 w-3" /></motion.span>
                    </motion.button>
                  );
                })}
              </div>
            )}

            {/* yesno */}
            {q.questionType === 'yesno' && (
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {[{ v: 'Yes', e: '\u{1F44D}' }, { v: 'No', e: '\u{270B}' }].map(({ v, e }) => {
                  const on = selected === v;
                  return (
                    <motion.button key={v} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} whileTap={{ scale: 0.93 }} whileHover={{ scale: 1.03 }}
                      onClick={() => save(q.id, v, true)}
                      className="flex-col !gap-2 !py-6 sm:!py-8 justify-center w-full text-left flex items-center gap-3 px-3.5 py-3 sm:px-5 sm:py-4 rounded-2xl border-2 transition-all cursor-pointer"
                      style={{ borderColor: on ? sec.accent : '#E2E8F0', background: on ? sec.light : 'white', boxShadow: on ? `0 12px 28px -10px ${sec.accent}45` : 'none' }}
                    >
                      <motion.span className="text-3xl sm:text-4xl" animate={on ? { scale: [1, 1.3, 1], rotate: [0, 15, -15, 0] } : {}} transition={{ duration: 0.5 }}>{e}</motion.span>
                      <span className="text-base sm:text-lg font-bold" style={{ color: on ? sec.accent : INK }}>{v}</span>
                    </motion.button>
                  );
                })}
              </div>
            )}

            {/* text */}
            {q.questionType === 'text' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <textarea value={textDraft} onChange={(e) => setTextDraft(e.target.value)} rows={4}
                  placeholder="Share anything that may help your doctor..."
                  className="w-full rounded-2xl border-2 p-4 text-[14px] sm:text-[15px] outline-none transition-colors resize-none"
                  style={{ borderColor: '#E2E8F0', color: INK, background: 'white' }}
                  onFocus={(e) => e.target.style.borderColor = sec.accent}
                  onBlur={(e) => e.target.style.borderColor = '#E2E8F0'}
                />
              </motion.div>
            )}

            {!ok && q.isRequired && (
              <motion.p initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="text-[11px] sm:text-xs font-semibold mt-3" style={{ color: '#DC2626' }}>Please select an answer to continue.</motion.p>
            )}
            {syncError && <p role="alert" className="mt-3 text-sm text-red-700">{syncError}{lastQuestion && <button className="ml-2 underline" disabled={finishing} onClick={finish}>Retry submission</button>}</p>}
            {autoAdvancing && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[11px] sm:text-xs font-semibold mt-3 flex items-center gap-1.5" style={{ color: sec.accent }}>
                <motion.span className="w-3 h-3 rounded-full border-2 inline-block" style={{ borderColor: sec.ring, borderTopColor: sec.accent }} animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }} />
                Moving to next...
              </motion.p>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between mt-5 sm:mt-7 pt-4 sm:pt-5 border-t" style={{ borderColor: '#F1F5F9' }}>
              <motion.button onClick={goBack} disabled={index === 0 || finishing} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all disabled:opacity-30 hover:bg-white/60" style={{ color: MUTED }}
              ><Arrow left /> Back</motion.button>
              <div className="flex items-center gap-2 sm:gap-3">
                {!q.isRequired && (
                  <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                    onClick={() => { if (autoTimer.current) clearTimeout(autoTimer.current); setAutoAdvancing(false); autoAdvance(); }}
                    className="text-xs sm:text-sm font-semibold hover:underline px-3 py-2" style={{ color: MUTED }}>Skip</motion.button>
                )}
                {(q.questionType === 'multi_select' || q.questionType === 'text') && (
                  <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                    onClick={() => { if (autoTimer.current) clearTimeout(autoTimer.current); setAutoAdvancing(false); goNext(); }}
                    className="flex items-center gap-1.5 sm:gap-2 px-5 sm:px-7 py-2.5 sm:py-3 rounded-full text-white text-[13px] sm:text-sm font-bold transition-all"
                    style={{ background: `linear-gradient(135deg, ${sec.accent}, ${sec.ring})`, boxShadow: `0 8px 20px -6px ${sec.accent}55`, opacity: ok ? 1 : 0.45 }}
                  >{index + 1 >= total ? 'Complete' : 'Continue'} <Arrow /></motion.button>
                )}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Trust */}
        <div className="flex flex-wrap items-center justify-center gap-x-4 sm:gap-x-6 gap-y-1.5 sm:gap-y-2 mt-4 sm:mt-5 text-[10px] sm:text-xs font-medium" style={{ color: MUTED }}>
          {[{ icon: <Heart className="h-2.5 w-2.5 sm:h-3 sm:w-3" />, text: 'Made with care', color: '#F43F5E' },
            { icon: <Shield className="h-2.5 w-2.5 sm:h-3 sm:w-3" />, text: 'Secure & Private', color: '#10B981' },
            { icon: <Sparkle className="h-2.5 w-2.5 sm:h-3 sm:w-3" />, text: 'AI-Powered Insights', color: '#8B5CF6' }
          ].map((t) => (
            <span key={t.text} className="flex items-center gap-1 sm:gap-1.5">
              <span className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full flex items-center justify-center" style={{ background: `${t.color}18`, color: t.color }}>{t.icon}</span>
              {t.text}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}



