import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../api.js';
import AdminLayout from '../components/AdminLayout.jsx';

const SECTION_COLORS = {
  'About You': '#4F46E5', 'Knowledge': '#7C3AED', 'Attitude': '#DB2777', 'Practices': '#059669', 'Correlation': '#D97706',
};
const SECTION_EMOJIS = { 'About You': '\u{1F464}', 'Knowledge': '\u{1F9E0}', 'Attitude': '\u{1F49C}', 'Practices': '\u{1F33F}', 'Correlation': '\u{1F517}' };

function labelOf(q, v) {
  if (Array.isArray(v)) return v.map((x) => labelOf(q, x)).join(', ');
  const opts = Array.isArray(q.options) ? q.options : (q.options ? JSON.parse(q.options) : []);
  const opt = opts.find((o) => String(o.value) === String(v));
  return opt ? opt.label : String(v ?? '\u2014');
}

export default function ResponseDetail() {
  const { sessionId } = useParams();
  const [data, setData] = useState(null);
  const nav = useNavigate();
  const role = localStorage.getItem('admin_role');
  const adminEmail = localStorage.getItem('admin_email');

  useEffect(() => {
    api.get(`/api/admin/responses/${sessionId}`).then(setData).catch(() => {});
  }, [sessionId]);

  if (!data) return (
    <AdminLayout activeNav="responses" setActiveNav={() => {}} role={role} adminEmail={adminEmail}>
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="w-8 h-8 mx-auto mb-3 rounded-full border-[3px] border-slate-200 animate-spin" style={{ borderTopColor: '#4F46E5' }} />
          <p className="text-xs sm:text-sm" style={{ color: '#64748B' }}>Loading response...</p>
        </div>
      </div>
    </AdminLayout>
  );

  const { consent, answers, questionSet } = data;
  const ansMap = Object.fromEntries(answers.map((a) => [a.questionId, a.answerValue]));
  const sections = [...new Set(questionSet.map((q) => q.sectionLabel))];
  const answeredCount = questionSet.filter((q) => ansMap[q.id] !== undefined).length;

  return (
    <AdminLayout activeNav="responses" setActiveNav={() => {}} role={role} adminEmail={adminEmail}>
      <Link to="/admin" className="text-[10px] sm:text-xs font-medium hover:underline flex items-center gap-1 mb-3 sm:mb-4" style={{ color: '#64748B' }}>{'\u{2190}'} Back to Dashboard</Link>

      {/* Patient header */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl p-4 sm:p-5 lg:p-6 mb-4 sm:mb-5" style={{ boxShadow: '0 4px 16px -6px rgba(0,0,0,0.08)' }}>
        <div className="flex items-start gap-3 sm:gap-4">
          <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center text-white text-lg sm:text-xl font-bold shrink-0"
            style={{ background: 'linear-gradient(135deg, #4F46E5, #7C3AED)' }}>
            {(consent.participantName || 'U').charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-base sm:text-lg lg:text-xl font-bold truncate" style={{ color: '#0F172A' }}>{consent.participantName || 'Anonymous'}</h1>
            <div className="flex flex-wrap gap-2 sm:gap-3 mt-1.5 sm:mt-2 text-[10px] sm:text-xs" style={{ color: '#64748B' }}>
              <span className="flex items-center gap-1">{'\u{1F4C5}'} Age: {consent.participantAge || '\u2014'}</span>
              <span className="flex items-center gap-1">{'\u{1F4DE}'} {consent.contact || '\u2014'}</span>
              <span className="flex items-center gap-1">{'\u{1F4C6}'} {new Date(consent.agreedAt).toLocaleDateString()}</span>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full text-[10px] sm:text-xs font-bold shrink-0"
            style={consent.completed ? { background: '#ECFDF5', color: '#059669' } : { background: '#FEF3C7', color: '#D97706' }}>
            {consent.completed ? '\u{2705} Done' : '\u{23F3} Active'}
          </span>
        </div>
        <div className="mt-3 sm:mt-4 flex items-center gap-3">
          <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
            <div className="h-full rounded-full" style={{ width: `${Math.round((answeredCount / questionSet.length) * 100)}%`, background: 'linear-gradient(90deg, #4F46E5, #818CF8)' }} />
          </div>
          <span className="text-[10px] sm:text-xs font-bold shrink-0" style={{ color: '#4F46E5' }}>{answeredCount}/{questionSet.length}</span>
        </div>
      </motion.div>

      {/* Answers by section */}
      {sections.map((sec) => {
        const secQs = questionSet.filter((q) => q.sectionLabel === sec);
        const color = SECTION_COLORS[sec] || '#475569';
        return (
          <div key={sec} className="mb-4 sm:mb-5">
            <div className="flex items-center gap-2 mb-2 sm:mb-3">
              <span className="text-sm sm:text-base">{SECTION_EMOJIS[sec] || '\u{2728}'}</span>
              <h2 className="text-xs sm:text-sm font-bold" style={{ color: '#0F172A' }}>{sec}</h2>
              <div className="h-0.5 flex-1 rounded-full" style={{ background: `${color}20` }} />
            </div>
            <div className="space-y-2 sm:space-y-2.5">
              {secQs.map((q, i) => {
                const answer = ansMap[q.id];
                const hasAnswer = answer !== undefined;
                return (
                  <motion.div key={q.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                    className="bg-white rounded-2xl p-3 sm:p-4 flex items-start gap-2.5 sm:gap-3" style={{ boxShadow: '0 2px 8px -2px rgba(0,0,0,0.04)', border: `1px solid ${hasAnswer ? color + '20' : '#F1F5F9'}` }}>
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center text-[10px] sm:text-xs font-bold shrink-0"
                      style={{ background: hasAnswer ? `${color}12` : '#F1F5F9', color: hasAnswer ? color : '#94A3B8' }}>
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] sm:text-[13px] font-semibold leading-snug mb-1" style={{ color: '#0F172A' }}>{q.questionText}</p>
                      {hasAnswer ? (
                        <p className="text-[10px] sm:text-xs font-bold" style={{ color }}>
                          {labelOf(q, answer)}
                        </p>
                      ) : (
                        <p className="text-[10px] sm:text-xs italic" style={{ color: '#94A3B8' }}>No answer</p>
                      )}
                    </div>
                    {hasAnswer && <span className="text-xs sm:text-sm shrink-0">{'\u{2714}\u{FE0F}'}</span>}
                  </motion.div>
                );
              })}
            </div>
          </div>
        );
      })}
    </AdminLayout>
  );
}
