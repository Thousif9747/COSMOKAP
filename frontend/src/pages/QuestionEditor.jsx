import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../api.js';
import AdminLayout from '../components/AdminLayout.jsx';

const TYPES = ['single_choice', 'multi_select', 'likert', 'yesno', 'text'];
const TYPE_LABELS = { single_choice: 'Single Choice', multi_select: 'Multi Select', likert: 'Likert Scale', yesno: 'Yes / No', text: 'Free Text' };
const TYPE_EMOJIS = { single_choice: '\u{1F50D}', multi_select: '\u{2705}', likert: '\u{1F4CA}', yesno: '\u{2753}', text: '\u{270D}\u{FE0F}' };
const SECTION_COLORS = {
  'About You': '#4F46E5', 'Knowledge': '#7C3AED', 'Attitude': '#DB2777', 'Practices': '#059669', 'Correlation': '#D97706',
};

export default function QuestionEditor() {
  const [qs, setQs] = useState([]);
  const [consent, setConsent] = useState([]);
  const [newConsent, setNewConsent] = useState('');
  const [form, setForm] = useState({ sectionLabel: 'About You', questionText: '', questionType: 'single_choice', optionsText: 'Option A\nOption B' });
  const [showAdd, setShowAdd] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const nav = useNavigate();
  const role = localStorage.getItem('admin_role');
  const adminEmail = localStorage.getItem('admin_email');

  function load() {
    api.get('/api/admin/questions').then(setQs).catch(() => {});
    api.get('/api/admin/consent-text').then((d) => { setConsent(d); setNewConsent(d[0]?.content || ''); }).catch(() => {});
  }
  useEffect(load, []);

  async function move(i, dir) {
    const arr = [...qs]; const j = i + dir;
    if (j < 0 || j >= arr.length) return;
    [arr[i], arr[j]] = [arr[j], arr[i]];
    setQs(arr);
    await api.put('/api/admin/questions/reorder', { ids: arr.map((q) => q.id) });
  }

  async function toggleActive(q) {
    const updated = await api.put(`/api/admin/questions/${q.id}`, { isActive: !q.isActive });
    setQs(qs.map((x) => (x.id === q.id ? updated : x)));
  }

  async function remove(id) {
    if (!confirm('Delete this question?')) return;
    await api.del(`/api/admin/questions/${id}`);
    setQs(qs.filter((q) => q.id !== id));
  }

  async function updateText(q, patch) {
    const updated = await api.put(`/api/admin/questions/${q.id}`, patch);
    setQs(qs.map((x) => (x.id === q.id ? updated : x)));
  }

  async function add() {
    if (!form.questionText.trim()) return alert('Enter question text');
    let options = null;
    if (['single_choice', 'multi_select'].includes(form.questionType)) {
      options = form.optionsText.split('\n').map((s) => s.trim()).filter(Boolean).map((label) => ({ label, value: label.toLowerCase().replace(/\s+/g, '_') }));
    } else if (form.questionType === 'likert') {
      options = [{ label: 'Strongly Disagree', value: 1 }, { label: 'Disagree', value: 2 }, { label: 'Neutral', value: 3 }, { label: 'Agree', value: 4 }, { label: 'Strongly Agree', value: 5 }];
    }
    const q = await api.post('/api/admin/questions', { sectionLabel: form.sectionLabel, questionText: form.questionText, questionType: form.questionType, options });
    setQs([...qs, q]);
    setForm({ ...form, questionText: '' });
    setShowAdd(false);
  }

  async function saveConsent() {
    if (!newConsent.trim()) return;
    await api.put('/api/admin/consent-text', { content: newConsent });
    load();
    alert('Consent text updated (new version).');
  }

  const sections = [...new Set(qs.map((q) => q.sectionLabel))];

  return (
    <AdminLayout activeNav="questions" setActiveNav={() => {}} role={role} adminEmail={adminEmail} extraSidebar="Question Editor">
      {/* Top bar */}
      <div className="flex items-center justify-between gap-3 mb-4 sm:mb-5">
        <div className="min-w-0">
          <h1 className="text-lg sm:text-xl lg:text-2xl font-bold truncate" style={{ color: '#0F172A' }}>{'\u{270F}\u{FE0F}'} Question Editor</h1>
          <p className="text-[10px] sm:text-xs" style={{ color: '#64748B' }}>{qs.length} questions across {sections.length} sections</p>
        </div>
        <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
          onClick={() => setShowAdd(!showAdd)}
          className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-[10px] sm:text-sm font-bold text-white shrink-0"
          style={{ background: 'linear-gradient(135deg, #4F46E5, #7C3AED)', boxShadow: '0 6px 16px -4px rgba(79,70,229,0.4)' }}>
          {showAdd ? '\u{2716}\u{FE0F}' : '\u{2795}'} <span className="hidden sm:inline">{showAdd ? 'Cancel' : 'Add Question'}</span>
        </motion.button>
      </div>

      {/* Add form */}
      <AnimatePresence>
        {showAdd && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="bg-white rounded-2xl p-4 sm:p-5 mb-4 sm:mb-5 overflow-hidden" style={{ boxShadow: '0 4px 16px -6px rgba(0,0,0,0.08)' }}>
            <h3 className="text-xs sm:text-sm font-bold mb-3" style={{ color: '#0F172A' }}>New Question</h3>
            <div className="grid sm:grid-cols-2 gap-2 sm:gap-3 mb-3">
              <div>
                <label className="text-[10px] sm:text-[11px] font-semibold mb-1 block" style={{ color: '#64748B' }}>Section</label>
                <select value={form.sectionLabel} onChange={(e) => setForm({ ...form, sectionLabel: e.target.value })}
                  className="w-full border rounded-xl px-3 py-2.5 text-xs sm:text-sm outline-none focus:border-indigo-400" style={{ borderColor: '#E2E8F0' }}>
                  {['About You', 'Knowledge', 'Attitude', 'Practices', 'Correlation'].map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[10px] sm:text-[11px] font-semibold mb-1 block" style={{ color: '#64748B' }}>Type</label>
                <select value={form.questionType} onChange={(e) => setForm({ ...form, questionType: e.target.value })}
                  className="w-full border rounded-xl px-3 py-2.5 text-xs sm:text-sm outline-none focus:border-indigo-400" style={{ borderColor: '#E2E8F0' }}>
                  {TYPES.map((t) => <option key={t} value={t}>{TYPE_EMOJIS[t]} {TYPE_LABELS[t]}</option>)}
                </select>
              </div>
            </div>
            <div className="mb-3">
              <label className="text-[10px] sm:text-[11px] font-semibold mb-1 block" style={{ color: '#64748B' }}>Question Text</label>
              <input value={form.questionText} onChange={(e) => setForm({ ...form, questionText: e.target.value })}
                placeholder="Enter your question..."
                className="w-full border rounded-xl px-3 py-2.5 text-xs sm:text-sm outline-none focus:border-indigo-400" style={{ borderColor: '#E2E8F0' }} />
            </div>
            {['single_choice', 'multi_select'].includes(form.questionType) && (
              <div className="mb-3">
                <label className="text-[10px] sm:text-[11px] font-semibold mb-1 block" style={{ color: '#64748B' }}>Options (one per line)</label>
                <textarea value={form.optionsText} onChange={(e) => setForm({ ...form, optionsText: e.target.value })} rows={3}
                  className="w-full border rounded-xl px-3 py-2.5 text-xs sm:text-sm outline-none focus:border-indigo-400 resize-none" style={{ borderColor: '#E2E8F0' }} />
              </div>
            )}
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={add}
              className="px-5 sm:px-6 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white" style={{ background: 'linear-gradient(135deg, #059669, #34D399)' }}>
              {'\u{2714}\u{FE0F}'} Add
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Questions by section */}
      {sections.map((sec) => {
        const secQs = qs.filter((q) => q.sectionLabel === sec);
        const color = SECTION_COLORS[sec] || '#475569';
        return (
          <div key={sec} className="mb-4 sm:mb-5">
            <div className="flex items-center gap-2 mb-2 sm:mb-3">
              <div className="w-3 h-3 rounded-full shrink-0" style={{ background: color }} />
              <h2 className="text-xs sm:text-sm font-bold truncate" style={{ color: '#0F172A' }}>{sec}</h2>
              <span className="text-[9px] sm:text-[10px] font-semibold px-1.5 sm:px-2 py-0.5 rounded-full shrink-0" style={{ background: `${color}15`, color }}>{secQs.length} Qs</span>
            </div>
            {secQs.map((q, i) => {
              const globalIdx = qs.indexOf(q);
              const isExpanded = expandedId === q.id;
              return (
                <motion.div key={q.id} layout className={`bg-white rounded-2xl mb-2 sm:mb-2.5 overflow-hidden transition-all ${q.isActive ? '' : 'opacity-50'}`}
                  style={{ boxShadow: '0 2px 8px -2px rgba(0,0,0,0.04)', border: `1px solid ${isExpanded ? color + '40' : '#F1F5F9'}` }}>
                  <div className="flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2.5 sm:py-3 cursor-pointer hover:bg-slate-50/50 transition-colors"
                    onClick={() => setExpandedId(isExpanded ? null : q.id)}>
                    <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center text-[10px] sm:text-xs font-bold shrink-0"
                      style={{ background: `${color}12`, color }}>{TYPE_EMOJIS[q.questionType]}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] sm:text-[13px] font-semibold truncate" style={{ color: '#0F172A' }}>{q.questionText}</p>
                      <p className="text-[9px] sm:text-[10px]" style={{ color: '#94A3B8' }}>{TYPE_LABELS[q.questionType]}</p>
                    </div>
                    <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                      <span className="text-[9px] sm:text-[10px] font-semibold px-1.5 sm:px-2 py-0.5 rounded-full"
                        style={q.isActive ? { background: '#ECFDF5', color: '#059669' } : { background: '#FEF2F2', color: '#DC2626' }}>
                        {q.isActive ? 'Active' : 'Off'}
                      </span>
                      <span className="text-[10px] sm:text-sm" style={{ color: '#94A3B8' }}>{isExpanded ? '\u{25B2}' : '\u{25BC}'}</span>
                    </div>
                  </div>
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                        <div className="px-3 sm:px-4 pb-3 sm:pb-4 pt-1 border-t" style={{ borderColor: '#F1F5F9' }}>
                          <div className="mb-3">
                            <label className="text-[9px] sm:text-[10px] font-semibold mb-1 block" style={{ color: '#64748B' }}>Edit Question Text</label>
                            <input value={q.questionText} onChange={(e) => setQs(qs.map((x) => (x.id === q.id ? { ...x, questionText: e.target.value } : x)))}
                              onBlur={(e) => updateText(q, { questionText: e.target.value })}
                              className="w-full border rounded-xl px-3 py-2 text-xs sm:text-sm outline-none focus:border-indigo-400" style={{ borderColor: '#E2E8F0' }} />
                          </div>
                          <div className="flex flex-wrap gap-1.5 sm:gap-2">
                            <button onClick={() => move(globalIdx, -1)} disabled={globalIdx === 0}
                              className="px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg text-[10px] sm:text-xs font-semibold border transition-all hover:bg-slate-50 disabled:opacity-30" style={{ borderColor: '#E2E8F0', color: '#475569' }}>
                              {'\u{2B06}\u{FE0F}'} Up
                            </button>
                            <button onClick={() => move(globalIdx, 1)} disabled={globalIdx === qs.length - 1}
                              className="px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg text-[10px] sm:text-xs font-semibold border transition-all hover:bg-slate-50 disabled:opacity-30" style={{ borderColor: '#E2E8F0', color: '#475569' }}>
                              {'\u{2B07}\u{FE0F}'} Down
                            </button>
                            <select value={q.questionType} onChange={(e) => updateText(q, { questionType: e.target.value })}
                              className="border rounded-lg px-1.5 sm:px-2 py-1 sm:py-1.5 text-[10px] sm:text-xs font-semibold outline-none" style={{ borderColor: '#E2E8F0' }}>
                              {TYPES.map((t) => <option key={t} value={t}>{TYPE_LABELS[t]}</option>)}
                            </select>
                            <button onClick={() => toggleActive(q)}
                              className="px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg text-[10px] sm:text-xs font-semibold border transition-all hover:bg-slate-50"
                              style={{ borderColor: q.isActive ? '#FCA5A5' : '#A7F3D0', color: q.isActive ? '#DC2626' : '#059669' }}>
                              {q.isActive ? '\u{23F8}\u{FE0F} Off' : '\u{25B6}\u{FE0F} On'}
                            </button>
                            <button onClick={() => remove(q.id)}
                              className="px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg text-[10px] sm:text-xs font-semibold border transition-all hover:bg-red-50"
                              style={{ borderColor: '#FCA5A5', color: '#DC2626' }}>
                              {'\u{1F5D1}\u{FE0F}'} Del
                            </button>
                          </div>
                          {q.options && (
                            <div className="mt-2 sm:mt-3 flex flex-wrap gap-1 sm:gap-1.5">
                              {(Array.isArray(q.options) ? q.options : JSON.parse(q.options)).map((o) => (
                                <span key={o.value} className="text-[9px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 rounded-full font-medium" style={{ background: '#F1F5F9', color: '#475569' }}>{o.label}</span>
                              ))}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        );
      })}

      {/* Consent editor */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 mt-5 sm:mt-6" style={{ boxShadow: '0 4px 16px -6px rgba(0,0,0,0.08)' }}>
        <h3 className="text-xs sm:text-sm font-bold mb-1 flex items-center gap-2" style={{ color: '#0F172A' }}>{'\u{1F4DD}'} Consent Text</h3>
        <p className="text-[9px] sm:text-[10px] mb-2 sm:mb-3" style={{ color: '#94A3B8' }}>Past versions: {consent.map((c) => `v${c.version}`).join(', ') || 'none'}</p>
        <textarea value={newConsent} onChange={(e) => setNewConsent(e.target.value)} rows={8}
          className="w-full border rounded-xl p-3 mb-3 text-xs sm:text-sm outline-none focus:border-indigo-400 resize-none" style={{ borderColor: '#E2E8F0' }} />
        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={saveConsent}
          className="px-5 sm:px-6 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white" style={{ background: 'linear-gradient(135deg, #0F172A, #334155)' }}>
          {'\u{1F4BE}'} Save as New Version
        </motion.button>
      </div>
    </AdminLayout>
  );
}
