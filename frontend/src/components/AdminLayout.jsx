import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: '\u{1F3E0}' },
  { id: 'responses', label: 'Patients', icon: '\u{1F465}' },
  { id: 'analytics', label: 'Analytics', icon: '\u{1F4CA}' },
];

function ShieldIcon({ className = 'h-5 w-5' }) {
  return (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 3l7.5 3v5.5c0 4.5-3 8-7.5 9.5-4.5-1.5-7.5-5-7.5-9.5V6z" /><path d="M9 11.5l2.2 2.2L15.5 9.5" /></svg>);
}

function MenuIcon({ className = 'h-5 w-5' }) {
  return (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className={className}><path d="M4 7h16M4 12h16M4 17h16" /></svg>);
}

function CloseIcon({ className = 'h-5 w-5' }) {
  return (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className={className}><path d="M18 6L6 18M6 6l12 12" /></svg>);
}

export default function AdminLayout({ activeNav, setActiveNav, role, adminEmail, children, extraSidebar, headerExtra }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const nav = useNavigate();

  function logout() {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_role');
    localStorage.removeItem('admin_email');
    nav('/admin/login');
  }

  function handleNav(id) {
    setActiveNav(id);
    setMobileOpen(false);
  }

  const sidebarContent = (
    <>
      <div className="p-5 flex items-center gap-3 border-b border-white/10">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white" style={{ background: 'linear-gradient(135deg, #4F46E5, #7C3AED)' }}>
          <ShieldIcon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-bold text-white">COSMOKAP</p>
          <p className="text-[10px] text-slate-400">{extraSidebar || 'Doctor Dashboard'}</p>
        </div>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {NAV.map((n) => (
          <button key={n.id} onClick={() => handleNav(n.id)}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all"
            style={{ background: activeNav === n.id ? 'rgba(79,70,229,0.2)' : 'transparent', color: activeNav === n.id ? '#818CF8' : '#94A3B8' }}>
            <span className="text-base">{n.icon}</span> {n.label}
          </button>
        ))}
        {role === 'super_admin' && (
          <Link to="/admin/questions" onClick={() => setMobileOpen(false)}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-white hover:bg-white/5 transition-all"
            style={{ background: activeNav === 'questions' ? 'rgba(79,70,229,0.2)' : 'transparent', color: activeNav === 'questions' ? '#818CF8' : '#94A3B8' }}>
            <span className="text-base">{'\u{270F}\u{FE0F}'}</span> Edit Questions
          </Link>
        )}
      </nav>
      <div className="p-3 border-t border-white/10">
        <button onClick={logout} className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 transition-all">
          <span className="text-base">{'\u{1F6AA}'}</span> Logout
        </button>
      </div>
      <div className="p-4 m-3 rounded-2xl" style={{ background: 'linear-gradient(135deg, #4F46E5, #7C3AED)' }}>
        <p className="text-xs font-bold text-white mb-1">Better Care, Healthier You</p>
        <p className="text-[10px] text-white/70">Your health matters. We're here for you.</p>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex" style={{ background: '#F1F5F9' }}>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-64 flex-col fixed inset-y-0 left-0 z-30" style={{ background: 'linear-gradient(180deg, #0F172A 0%, #1E293B 100%)' }}>
        {sidebarContent}
      </aside>

      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={() => setMobileOpen(false)} />
            <motion.aside initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }} transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="fixed inset-y-0 left-0 z-50 w-64 flex flex-col lg:hidden" style={{ background: 'linear-gradient(180deg, #0F172A 0%, #1E293B 100%)' }}>
              <div className="absolute top-4 right-4 z-50">
                <button onClick={() => setMobileOpen(false)} className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-all">
                  <CloseIcon className="h-4 w-4" />
                </button>
              </div>
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 lg:ml-64">
        {/* Top bar */}
        <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-xl border-b px-3 sm:px-4 lg:px-6 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <button onClick={() => setMobileOpen(true)} className="lg:hidden w-9 h-9 rounded-xl flex items-center justify-center text-slate-600 hover:bg-slate-100 transition-all shrink-0">
              <MenuIcon className="h-5 w-5" />
            </button>
            <div className="lg:hidden w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0" style={{ background: 'linear-gradient(135deg, #4F46E5, #7C3AED)' }}>
              <ShieldIcon className="h-4 w-4" />
            </div>
            <div className="flex-1 max-w-md min-w-0">
              <div className="flex items-center gap-2 bg-slate-100 rounded-xl px-3 py-2">
                <span className="text-slate-400 text-sm shrink-0">{'\u{1F50D}'}</span>
                <input placeholder="Search patients..." className="bg-transparent text-sm outline-none w-full min-w-0" style={{ color: '#0F172A' }} />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {headerExtra}
            <div className="relative">
              <span className="text-lg sm:text-xl cursor-pointer">{'\u{1F514}'}</span>
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[9px] text-white flex items-center justify-center font-bold">3</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-white text-xs sm:text-sm font-bold" style={{ background: 'linear-gradient(135deg, #4F46E5, #7C3AED)' }}>
                {(adminEmail || 'M').charAt(0).toUpperCase()}
              </div>
              <div className="hidden sm:block">
                <p className="text-xs font-bold" style={{ color: '#0F172A' }}>Dr. {adminEmail || 'Admin'}</p>
                <p className="text-[10px]" style={{ color: '#64748B' }}>Dermatologist</p>
              </div>
            </div>
          </div>
        </header>
        <main className="p-3 sm:p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

