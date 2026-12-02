import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../api.js';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const r = await api.post('/api/auth/login', { email, password });
      localStorage.setItem('admin_token', r.token);
      localStorage.setItem('admin_role', r.role);
      localStorage.setItem('admin_email', r.email);
      nav('/admin');
    } catch (e) {
      const msg = String(e?.message || '').toLowerCase();
      if (msg.includes('invalid credentials')) setError('Invalid username or password.');
      else if (e?.status >= 500) setError('Server is not ready yet. Please try again in a moment.');
      else setError(e?.message || 'Could not reach the server. Check your connection.');
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center p-4 sm:p-6" style={{ background: 'linear-gradient(160deg, #0F172A 0%, #1E293B 40%, #334155 100%)' }}>
      {[{ color: '#4F46E5', size: 200, x: -5, y: -10, d: 0 }, { color: '#7C3AED', size: 150, x: 80, y: 70, d: 1.5 }, { color: '#DB2777', size: 100, x: 60, y: -5, d: 3 }, { color: '#059669', size: 120, x: 10, y: 75, d: 2 }].map((s, i) => (
        <motion.div key={i} className="absolute rounded-full pointer-events-none" style={{ width: s.size, height: s.size, background: s.color, left: `${s.x}%`, top: `${s.y}%`, opacity: 0.07 }}
          animate={{ y: [0, -20, 0], x: [0, 12, 0], scale: [1, 1.1, 1] }} transition={{ duration: 8 + i * 2, repeat: Infinity, ease: 'easeInOut', delay: s.d }} />
      ))}

      <motion.div initial={{ opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 160, damping: 20 }} className="relative z-10 max-w-sm w-full">
        <div className="bg-white/10 backdrop-blur-xl p-7 sm:p-8 rounded-3xl border border-white/15" style={{ boxShadow: '0 32px 80px -20px rgba(0,0,0,0.5)' }}>
          <div className="text-center mb-6">
            <motion.div initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.15, type: 'spring', stiffness: 200 }}
              className="w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center text-white"
              style={{ background: 'linear-gradient(135deg, #4F46E5, #7C3AED)', boxShadow: '0 12px 24px -8px rgba(79,70,229,0.5)' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className="h-8 w-8">
                <path d="M12 3l7.5 3v5.5c0 4.5-3 8-7.5 9.5-4.5-1.5-7.5-5-7.5-9.5V6z" /><path d="M9 11.5l2.2 2.2L15.5 9.5" />
              </svg>
            </motion.div>
            <h1 className="text-xl sm:text-2xl font-bold text-white mb-1">COSMOKAP Dashboard</h1>
            <p className="text-xs sm:text-sm text-slate-400">Sign in to your account</p>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-[11px] sm:text-xs font-semibold text-slate-300 mb-1.5 ml-1">Username</label>
              <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter username" type="text" autoFocus
                className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 outline-none focus:border-indigo-400 focus:bg-white/15 transition-all" />
            </div>
            <div>
              <label className="block text-[11px] sm:text-xs font-semibold text-slate-300 mb-1.5 ml-1">Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter password"
                className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 outline-none focus:border-indigo-400 focus:bg-white/15 transition-all" />
            </div>

            {error && (
              <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="text-red-400 text-xs font-medium bg-red-500/10 px-3 py-2.5 rounded-lg">{error}</motion.p>
            )}

            <motion.button type="submit" disabled={loading || !email || !password} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              className="w-full py-3.5 rounded-xl text-white font-bold text-sm sm:text-base transition-all disabled:opacity-40"
              style={{ background: 'linear-gradient(135deg, #4F46E5, #7C3AED)', boxShadow: '0 8px 20px -6px rgba(79,70,229,0.5)' }}>
              {loading ? 'Signing in...' : 'Sign In'}
            </motion.button>
          </form>
        </div>

        <Link to="/" className="block text-center text-xs text-slate-500 mt-4 hover:text-slate-300 transition-colors">{'\u2190'} Back to survey</Link>
      </motion.div>
    </div>
  );
}

