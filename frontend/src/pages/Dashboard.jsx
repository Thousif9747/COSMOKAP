import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api, apiUrl } from '../api.js';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import AdminLayout from '../components/AdminLayout.jsx';

export default function Dashboard() {
  const [rows, setRows] = useState([]);
  const [stats, setStats] = useState(null);
  const [status, setStatus] = useState('');
  const [activeNav, setActiveNav] = useState('dashboard');
  const nav = useNavigate();
  const role = localStorage.getItem('admin_role');
  const adminEmail = localStorage.getItem('admin_email');

  function load() {
    api.get(`/api/admin/responses${status ? `?status=${status}` : ''}`).then(setRows).catch(() => {});
    api.get('/api/admin/stats').then(setStats).catch(() => {});
  }
  useEffect(load, [status]);

  async function downloadExport(format) {
    const token = localStorage.getItem('admin_token');
    const r = await fetch(apiUrl(`/api/admin/export?format=${format}`), { headers: { Authorization: `Bearer ${token}` } });
    if (!r.ok) return alert('Export failed');
    const blob = await r.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = format === 'xlsx' ? 'responses.xlsx' : 'responses.csv'; a.click();
    URL.revokeObjectURL(url);
  }

  const completedCount = rows.filter((r) => r.completed).length;
  const inProgressCount = rows.filter((r) => !r.completed).length;
  const statCards = [
    { label: 'Total Sessions', value: stats?.totalSessions || 0, icon: '\u{1F464}', color: '#4F46E5', bg: '#EEF2FF' },
    { label: 'Completed', value: stats?.completed || 0, icon: '\u{2705}', color: '#059669', bg: '#ECFDF5' },
    { label: 'Active Questions', value: stats?.questions?.length || 0, icon: '\u{2753}', color: '#7C3AED', bg: '#F5F3FF' },
    { label: 'In Progress', value: inProgressCount, icon: '\u{23F3}\u{FE0F}', color: '#D97706', bg: '#FFFBEB' },
  ];

  const recentPatients = rows.slice(0, 5);

  return (
    <AdminLayout activeNav={activeNav} setActiveNav={setActiveNav} role={role} adminEmail={adminEmail}>
      {/* Welcome banner */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl p-4 sm:p-5 lg:p-6 mb-4 sm:mb-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4"
        style={{ background: 'linear-gradient(135deg, #EEF2FF, #F5F3FF)', border: '1px solid #C7D2FE' }}>
        <div>
          <p className="text-[10px] sm:text-xs font-bold uppercase tracking-wider mb-1" style={{ color: '#6366F1' }}>Good Morning,</p>
          <h2 className="text-lg sm:text-xl lg:text-2xl font-bold mb-1" style={{ color: '#0F172A' }}>Dr. {adminEmail || 'Admin'} {'\u{1F44B}'}</h2>
          <p className="text-xs sm:text-sm" style={{ color: '#64748B' }}>Here's what's happening with your clinic today.</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white text-[10px] sm:text-xs font-semibold" style={{ color: '#4F46E5', border: '1px solid #C7D2FE' }}>
          {'\u{1F4C5}'} {new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}
        </div>
      </motion.div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 lg:gap-4 mb-4 sm:mb-5">
        {statCards.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
            className="bg-white rounded-2xl p-3 sm:p-4 lg:p-5 border border-slate-100 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-sm sm:text-lg" style={{ background: s.bg, color: s.color }}>{s.icon}</div>
              <p className="text-[10px] sm:text-xs font-semibold" style={{ color: '#64748B' }}>{s.label}</p>
            </div>
            <p className="text-xl sm:text-2xl lg:text-3xl font-black" style={{ color: '#0F172A' }}>{s.value}</p>
          </motion.div>
        ))}
      </div>

      {activeNav === 'dashboard' && (
        <>
          <div className="grid lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-5 mb-4 sm:mb-5">
            {/* Recent Patients table */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 overflow-hidden" style={{ boxShadow: '0 2px 8px -2px rgba(0,0,0,0.04)' }}>
              <div className="px-4 sm:px-5 py-3 sm:py-4 flex items-center justify-between border-b border-slate-100">
                <h3 className="text-xs sm:text-sm font-bold flex items-center gap-2" style={{ color: '#0F172A' }}>{'\u{1F465}'} Recent Patients</h3>
                <Link to="#" onClick={() => setActiveNav('responses')} className="text-[10px] sm:text-xs font-semibold" style={{ color: '#4F46E5' }}>View All {'\u{2192}'}</Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs sm:text-sm">
                  <thead>
                    <tr className="text-left border-b border-slate-100" style={{ background: '#F8FAFC' }}>
                      <th className="px-3 sm:px-4 py-2.5 font-semibold" style={{ color: '#64748B' }}>Patient</th>
                      <th className="px-3 sm:px-4 py-2.5 font-semibold hidden sm:table-cell" style={{ color: '#64748B' }}>Age</th>
                      <th className="px-3 sm:px-4 py-2.5 font-semibold" style={{ color: '#64748B' }}>Progress</th>
                      <th className="px-3 sm:px-4 py-2.5 font-semibold" style={{ color: '#64748B' }}>Status</th>
                      <th className="px-3 sm:px-4 py-2.5 font-semibold" style={{ color: '#64748B' }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentPatients.map((r, i) => (
                      <tr key={r.sessionId} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                        <td className="px-3 sm:px-4 py-3">
                          <div className="flex items-center gap-2 sm:gap-2.5">
                            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-white text-[10px] sm:text-xs font-bold shrink-0"
                              style={{ background: ['#4F46E5', '#DB2777', '#059669', '#D97706', '#7C3AED'][i % 5] }}>
                              {(r.participantName || 'U').charAt(0).toUpperCase()}
                            </div>
                            <span className="font-medium truncate max-w-[100px] sm:max-w-none" style={{ color: '#0F172A' }}>{r.participantName || '\u2014'}</span>
                          </div>
                        </td>
                        <td className="px-3 sm:px-4 py-3 hidden sm:table-cell" style={{ color: '#475569' }}>{r.participantAge || '\u2014'}</td>
                        <td className="px-3 sm:px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 flex-1 max-w-[60px] rounded-full bg-slate-100 overflow-hidden">
                              <div className="h-full rounded-full" style={{ width: `${r.completionPct}%`, background: 'linear-gradient(90deg, #4F46E5, #818CF8)' }} />
                            </div>
                            <span className="text-[9px] sm:text-[10px] font-bold" style={{ color: '#4F46E5' }}>{r.completionPct}%</span>
                          </div>
                        </td>
                        <td className="px-3 sm:px-4 py-3">
                          <span className="inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-semibold"
                            style={r.completed ? { background: '#ECFDF5', color: '#059669' } : { background: '#FEF3C7', color: '#D97706' }}>
                            {r.completed ? '\u{2705} Done' : '\u{23F3} Pending'}
                          </span>
                        </td>
                        <td className="px-3 sm:px-4 py-3">
                          <Link to={`/admin/responses/${r.sessionId}`} className="text-[10px] sm:text-xs font-semibold hover:underline" style={{ color: '#4F46E5' }}>View</Link>
                        </td>
                      </tr>
                    ))}
                    {!recentPatients.length && (
                      <tr><td colSpan={5} className="px-4 py-8 text-center text-xs sm:text-sm" style={{ color: '#94A3B8' }}>{'\u{1F4ED}'} No responses yet</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right sidebar cards */}
            <div className="space-y-3 sm:space-y-4 lg:space-y-5">
              <div className="bg-white rounded-2xl p-3.5 sm:p-4 lg:p-5 border border-slate-100" style={{ boxShadow: '0 2px 8px -2px rgba(0,0,0,0.04)' }}>
                <h3 className="text-xs sm:text-sm font-bold mb-3 flex items-center gap-2" style={{ color: '#0F172A' }}>{'\u{1F525}'} Top Concerns</h3>
                {[
                  { label: 'Acne & Breakouts', pct: 32, color: '#4F46E5' },
                  { label: 'Pigmentation', pct: 24, color: '#7C3AED' },
                  { label: 'Anti-Aging', pct: 18, color: '#DB2777' },
                  { label: 'Hair Fall', pct: 15, color: '#059669' },
                  { label: 'Others', pct: 11, color: '#D97706' },
                ].map((c) => (
                  <div key={c.label} className="mb-2.5 last:mb-0">
                    <div className="flex justify-between text-[10px] sm:text-[11px] font-medium mb-1">
                      <span style={{ color: '#475569' }}>{c.label}</span>
                      <span style={{ color: c.color }}>{c.pct}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${c.pct}%`, background: c.color }} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-2xl p-3.5 sm:p-4 lg:p-5 border border-slate-100" style={{ boxShadow: '0 2px 8px -2px rgba(0,0,0,0.04)' }}>
                <h3 className="text-xs sm:text-sm font-bold mb-3 flex items-center gap-2" style={{ color: '#0F172A' }}>{'\u{26A1}'} Quick Actions</h3>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { icon: '\u{1F4CB}', label: 'Edit Questions', action: () => nav('/admin/questions'), show: role === 'super_admin', color: '#4F46E5', bg: '#EEF2FF' },
                    { icon: '\u{1F4E5}', label: 'Export CSV', action: () => downloadExport('csv'), color: '#059669', bg: '#ECFDF5' },
                    { icon: '\u{1F4CA}', label: 'Export Excel', action: () => downloadExport('xlsx'), color: '#7C3AED', bg: '#F5F3FF' },
                  ].filter((a) => a.show !== false).map((a) => (
                    <button key={a.label} onClick={a.action}
                      className="flex flex-col items-center gap-1 sm:gap-1.5 p-2.5 sm:p-3 rounded-xl transition-all hover:scale-105"
                      style={{ background: a.bg, color: a.color }}>
                      <span className="text-base sm:text-lg">{a.icon}</span>
                      <span className="text-[9px] sm:text-[10px] font-semibold">{a.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl p-3.5 sm:p-4 text-white" style={{ background: 'linear-gradient(135deg, #4F46E5, #7C3AED)' }}>
                <p className="text-[11px] sm:text-xs font-bold mb-1">{'\u{1F33F}'} Small steps make a big difference</p>
                <p className="text-[9px] sm:text-[10px] opacity-80">Healthy skin, happy patients. You're making a difference.</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 mb-4">
            <span className="text-[10px] sm:text-xs font-semibold" style={{ color: '#64748B' }}>Filter:</span>
            <select value={status} onChange={(e) => setStatus(e.target.value)}
              className="bg-white border rounded-xl px-3 py-2 text-[10px] sm:text-xs font-medium outline-none focus:border-indigo-400 transition-all"
              style={{ borderColor: '#E2E8F0', color: '#0F172A' }}>
              <option value="">All Sessions</option>
              <option value="completed">Completed</option>
              <option value="in-progress">In Progress</option>
            </select>
          </div>
        </>
      )}

      {activeNav === 'responses' && (
        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden" style={{ boxShadow: '0 2px 8px -2px rgba(0,0,0,0.04)' }}>
          <div className="px-4 sm:px-5 py-3 sm:py-4 border-b border-slate-100 flex items-center justify-between gap-3">
            <h3 className="text-xs sm:text-sm font-bold" style={{ color: '#0F172A' }}>{'\u{1F465}'} All Patients</h3>
            <select value={status} onChange={(e) => setStatus(e.target.value)}
              className="bg-slate-100 rounded-lg px-2 sm:px-3 py-1.5 text-[10px] sm:text-xs font-medium outline-none shrink-0" style={{ color: '#0F172A' }}>
              <option value="">All</option>
              <option value="completed">Completed</option>
              <option value="in-progress">In Progress</option>
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm">
              <thead>
                <tr className="text-left border-b border-slate-100" style={{ background: '#F8FAFC' }}>
                  <th className="px-3 sm:px-4 py-3 font-semibold" style={{ color: '#64748B' }}>Patient</th>
                  <th className="px-3 sm:px-4 py-3 font-semibold hidden sm:table-cell" style={{ color: '#64748B' }}>Age</th>
                  <th className="px-3 sm:px-4 py-3 font-semibold hidden md:table-cell" style={{ color: '#64748B' }}>Consent</th>
                  <th className="px-3 sm:px-4 py-3 font-semibold" style={{ color: '#64748B' }}>Progress</th>
                  <th className="px-3 sm:px-4 py-3 font-semibold" style={{ color: '#64748B' }}>Status</th>
                  <th className="px-3 sm:px-4 py-3 font-semibold" style={{ color: '#64748B' }}></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={r.sessionId} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                    <td className="px-3 sm:px-4 py-3">
                      <div className="flex items-center gap-2 sm:gap-2.5">
                        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-white text-[10px] sm:text-xs font-bold shrink-0"
                          style={{ background: ['#4F46E5', '#DB2777', '#059669', '#D97706', '#7C3AED'][i % 5] }}>
                          {(r.participantName || 'U').charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium truncate max-w-[100px] sm:max-w-none" style={{ color: '#0F172A' }}>{r.participantName || '\u2014'}</span>
                      </div>
                    </td>
                    <td className="px-3 sm:px-4 py-3 hidden sm:table-cell" style={{ color: '#475569' }}>{r.participantAge || '\u2014'}</td>
                    <td className="px-3 sm:px-4 py-3 hidden md:table-cell text-[10px] sm:text-xs" style={{ color: '#94A3B8' }}>{new Date(r.agreedAt).toLocaleDateString()}</td>
                    <td className="px-3 sm:px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 flex-1 max-w-[60px] rounded-full bg-slate-100 overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${r.completionPct}%`, background: 'linear-gradient(90deg, #4F46E5, #818CF8)' }} />
                        </div>
                        <span className="text-[9px] sm:text-[10px] font-bold" style={{ color: '#4F46E5' }}>{r.completionPct}%</span>
                      </div>
                    </td>
                    <td className="px-3 sm:px-4 py-3">
                      <span className="inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-semibold"
                        style={r.completed ? { background: '#ECFDF5', color: '#059669' } : { background: '#FEF3C7', color: '#D97706' }}>
                        {r.completed ? '\u{2705} Done' : '\u{23F3} In Progress'}
                      </span>
                    </td>
                    <td className="px-3 sm:px-4 py-3">
                      <Link to={`/admin/responses/${r.sessionId}`} className="text-[10px] sm:text-xs font-semibold hover:underline" style={{ color: '#4F46E5' }}>View</Link>
                    </td>
                  </tr>
                ))}
                {!rows.length && <tr><td colSpan={6} className="px-4 py-10 text-center text-xs sm:text-sm" style={{ color: '#94A3B8' }}>{'\u{1F4ED}'} No responses yet</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeNav === 'analytics' && stats && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs sm:text-sm font-bold flex items-center gap-2" style={{ color: '#0F172A' }}>{'\u{1F4CA}'} Question Analytics</h3>
            <div className="flex gap-1.5">
              <button onClick={() => downloadExport('csv')} className="px-2 sm:px-3 py-1.5 rounded-lg text-[10px] sm:text-[11px] font-semibold text-white" style={{ background: '#059669' }}>CSV</button>
              <button onClick={() => downloadExport('xlsx')} className="px-2 sm:px-3 py-1.5 rounded-lg text-[10px] sm:text-[11px] font-semibold text-white" style={{ background: '#047857' }}>Excel</button>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
            {(stats.questions || []).slice(0, 12).map((q, i) => {
              const d = stats.perQuestion[q.id] || {};
              const data = Object.entries(d).map(([name, value]) => ({ name: name.length > 12 ? name.slice(0, 12) + '...' : name, value }));
              const colors = ['#4F46E5', '#7C3AED', '#DB2777', '#059669', '#D97706', '#0EA5E9'];
              return (
                <motion.div key={q.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                  className="bg-white rounded-2xl p-3 sm:p-4 border border-slate-100" style={{ boxShadow: '0 2px 8px -2px rgba(0,0,0,0.04)' }}>
                  <p className="text-[10px] sm:text-xs font-semibold mb-2 leading-snug" style={{ color: '#0F172A' }}>Q{q.orderIndex + 1}: {q.questionText.slice(0, 50)}{q.questionText.length > 50 ? '...' : ''}</p>
                  <div style={{ height: 120 }}>
                    <ResponsiveContainer>
                      <BarChart data={data} margin={{ top: 4, right: 4, bottom: 4, left: -16 }}>
                        <XAxis dataKey="name" fontSize={7} tickLine={false} axisLine={false} interval={0} angle={-30} textAnchor="end" height={45} />
                        <YAxis allowDecimals={false} fontSize={7} tickLine={false} axisLine={false} />
                        <Tooltip contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontSize: 10 }} />
                        <Bar dataKey="value" fill={colors[i % colors.length]} radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </motion.div>
              );
            })}
            {(!stats.questions || stats.questions.length === 0) && (
              <p className="col-span-full text-center py-10 text-xs sm:text-sm" style={{ color: '#94A3B8' }}>{'\u{1F4CA}'} No analytics data yet</p>
            )}
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
