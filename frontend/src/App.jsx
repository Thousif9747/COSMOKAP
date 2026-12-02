import LogoReveal from './components/LogoReveal.jsx';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import Landing from './pages/Landing.jsx';
import Consent from './pages/Consent.jsx';
import Survey from './pages/Survey.jsx';
import ThankYou from './pages/ThankYou.jsx';
import AdminLogin from './pages/AdminLogin.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ResponseDetail from './pages/ResponseDetail.jsx';
import QuestionEditor from './pages/QuestionEditor.jsx';

function RequireAuth({ children }) {
  const token = localStorage.getItem('admin_token');
  const nav = useNavigate();
  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="mb-4">Please log in as doctor / admin.</p>
          <Link to="/admin/login" className="px-4 py-2 rounded bg-slate-900 text-white">Go to login</Link>
        </div>
      </div>
    );
  }
  return children;
}

export default function App() {
  return (
    <div>
      <LogoReveal />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/consent" element={<Consent />} />
        <Route path="/survey" element={<Survey />} />
        <Route path="/done" element={<ThankYou />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<RequireAuth><Dashboard /></RequireAuth>} />
        <Route path="/admin/responses/:sessionId" element={<RequireAuth><ResponseDetail /></RequireAuth>} />
        <Route path="/admin/questions" element={<RequireAuth><QuestionEditor /></RequireAuth>} />
      </Routes>
      <footer className="text-center text-xs text-slate-400 py-6">
        COSMOKAP · Healthy Skin, Happier You · <Link className="underline" to="/admin/login">Doctor login</Link>
      </footer>
    </div>
  );
}

