import React, { useEffect, useMemo, useState } from 'react';
import { User, Lock, Eye, EyeOff, AlertCircle, Info } from 'lucide-react';
import { isHrUser, clearSession } from '../auth';
import { useBranding, initialsOf } from '../branding';
import './Login.css';

// Two doors into HRMS: the HR team's dashboard and employees' self service.
const MODES = {
  hr: {
    title: 'Sign in to HR dashboard',
    lede: 'For the HR team: employees, attendance, approvals and payroll.',
    sub: 'HR & Payroll',
    after: '/',
    rememberKey: 'hrmsRememberedUser',
  },
  ess: {
    title: 'Employee self service',
    lede: 'Mark attendance, apply for leave and download your payslips.',
    sub: 'Employee Self Service',
    after: '/ess',
    rememberKey: 'essRememberedUser',
  },
};

const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// This month as an attendance register: Monday-first grid, weekends dimmed, today punched.
function useRegister() {
  return useMemo(() => {
    const now = new Date();
    const y = now.getFullYear(), m = now.getMonth(), today = now.getDate();
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const lead = (new Date(y, m, 1).getDay() + 6) % 7; // Monday = 0
    const cells = [];
    for (let i = 0; i < lead; i++) cells.push({ key: `e${i}`, empty: true });
    for (let d = 1; d <= daysInMonth; d++) {
      const dow = (lead + d - 1) % 7;
      cells.push({ key: d, day: d, weekend: dow === 6, past: d < today, today: d === today });
    }
    const hour = now.getHours();
    return {
      cells,
      greeting: hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening',
      dateLabel: now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }),
      monthLabel: now.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
    };
  }, []);
}

export default function Login({ mode = 'hr' }) {
  const M = MODES[mode] || MODES.hr;
  const remembered = localStorage.getItem(M.rememberKey) || '';
  const [username, setUsername] = useState(remembered);
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(!!remembered);
  const [showPassword, setShowPassword] = useState(false);
  const [capsOn, setCapsOn] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);
  const [demo, setDemo] = useState(false);
  const reg = useRegister();
  const brand = useBranding();
  const company = brand.company_name || 'HRMS';

  useEffect(() => {
    fetch('/api/health').then((r) => r.json()).then((h) => setDemo(!!h.demo)).catch(() => {});
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    if (!username.trim() || !password) {
      setError('Enter your username and password.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok && body.data && body.data.accessToken) {
        const user = body.data.user || {};
        if (mode === 'hr' && !isHrUser(user)) {
          clearSession();
          setError('This login is for the HR team. Employees use the Employee Self Service login.');
          return;
        }
        localStorage.setItem('token', body.data.accessToken);
        if (body.data.refreshToken) localStorage.setItem('refreshToken', body.data.refreshToken);
        localStorage.setItem('user', JSON.stringify(user));
        if (remember) localStorage.setItem(M.rememberKey, username.trim());
        else localStorage.removeItem(M.rememberKey);
        window.location.href = M.after;
        return;
      }
      if (res.status === 503) setError('The HR database is not reachable right now. Try again in a few minutes, or contact IT.');
      else if (res.status === 423 || /locked/i.test(body.message || '')) setError(body.message || 'Your account is locked. Ask your HR admin to unlock it.');
      else setError(body.message || body.error || 'Username or password is incorrect.');
    } catch {
      setError('Cannot reach the HRMS server. Check that it is running, then try again.');
    } finally {
      setLoading(false);
    }
  };

  const trackCaps = (e) => setCapsOn(!!(e.getModifierState && e.getModifierState('CapsLock')));

  return (
    <div className={`hl${mode === 'ess' ? ' hl--ess' : ''}`}>
      <aside className="hl-register" aria-hidden="true">
        <div className="hl-brand">
          {brand.logo_url
            ? <img className="hl-brand-logo" src={brand.logo_url} alt="" />
            : <div className="hl-brand-mark">{initialsOf(company)}</div>}
          <div>
            <div className="hl-brand-name">{company}</div>
            <div className="hl-brand-sub">{M.sub}</div>
          </div>
        </div>

        <div className="hl-today">
          <p className="hl-greeting">{reg.greeting}</p>
          <p className="hl-date">{reg.dateLabel}</p>

          <p className="hl-month">{reg.monthLabel}</p>
          <div className="hl-grid">
            {DOW.map((d) => <div key={d} className="hl-dow">{d}</div>)}
            {reg.cells.map((c) => (
              <div
                key={c.key}
                className={['hl-day', c.empty && 'is-empty', c.weekend && 'is-weekend', c.past && 'is-past', c.today && 'is-today']
                  .filter(Boolean).join(' ')}
              >
                {c.day || ''}
              </div>
            ))}
          </div>
          <div className="hl-legend">
            <span><i style={{ background: '#4ade80', opacity: 0.55 }} /> Working day</span>
            <span><i style={{ background: '#15803d' }} /> Today</span>
          </div>
        </div>

        <div className="hl-foot">© {new Date().getFullYear()} {company}</div>
      </aside>

      <main className="hl-panel">
        <form className="hl-form" onSubmit={handleLogin} noValidate>
          <h1>{M.title}</h1>
          <p className="hl-lede">{M.lede}</p>

          {demo && (
            <div className="hl-alert is-demo" role="note">
              <Info size={17} />
              <span>
                Demo mode, no database. Sign in as <b className="hl-exact">{mode === 'ess' ? 'emp1001' : 'hradmin'}</b> with
                the password <b className="hl-exact">demo123</b>. Changes are not saved.
              </span>
            </div>
          )}
          {error && (
            <div className="hl-alert is-error" role="alert">
              <AlertCircle size={17} />
              <span>{error}</span>
            </div>
          )}
          {info && (
            <div className="hl-alert is-info" role="status">
              <Info size={17} />
              <span>{info}</span>
            </div>
          )}

          <div className="hl-field">
            <label className="hl-label" htmlFor="hl-username">Username</label>
            <div className="hl-input-wrap">
              <User size={18} className="hl-input-icon" />
              <input
                id="hl-username"
                className="hl-input"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                placeholder="e.g. EMP1024"
                autoFocus={!remembered}
                aria-invalid={!!error && !username.trim()}
                required
              />
            </div>
          </div>

          <div className="hl-field">
            <label className="hl-label" htmlFor="hl-password">Password</label>
            <div className="hl-input-wrap">
              <Lock size={18} className="hl-input-icon" />
              <input
                id="hl-password"
                className="hl-input has-toggle"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyUp={trackCaps}
                onKeyDown={trackCaps}
                autoComplete="current-password"
                autoFocus={!!remembered}
                aria-invalid={!!error && !password}
                aria-describedby={capsOn ? 'hl-caps' : undefined}
                required
              />
              <button
                type="button"
                className="hl-toggle"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {capsOn && <div id="hl-caps" className="hl-hint">Caps Lock is on.</div>}
          </div>

          <div className="hl-row">
            <label className="hl-check">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
              Remember my username
            </label>
            <button
              type="button"
              className="hl-link"
              onClick={() => { setError(''); setInfo('Ask your HR admin to reset your password. You will get a temporary one to sign in with.'); }}
            >
              Forgot password?
            </button>
          </div>

          <button type="submit" className="hl-submit" disabled={loading}>
            {loading && <span className="hl-spinner" aria-hidden="true" />}
            {loading ? 'Signing in…' : 'Sign in'}
          </button>

          {mode === 'ess' && <p className="hl-help">New employee? Your username and first password come from HR.</p>}
        </form>
      </main>
    </div>
  );
}
