import React, { useEffect, useMemo, useState } from 'react';
import { User, Lock, Eye, EyeOff, AlertCircle, Info } from 'lucide-react';
import { isHrUser, clearSession } from '../auth';
import { useBranding, initialsOf } from '../branding';
import { cn } from '@/lib/utils';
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

  const ess = mode === 'ess';
  return (
    <div className={cn(ROOT, ess && ROOT_ESS)}>
      <aside className="tw:bg-[var(--ink)] tw:text-[#e8eef8] tw:py-[48px] tw:px-[56px] tw:flex tw:flex-col tw:justify-between tw:gap-[40px] tw:max-[900px]:py-[22px] tw:max-[900px]:px-[16px] tw:max-[900px]:flex-row tw:max-[900px]:items-center" aria-hidden="true">
        <div className="tw:flex tw:items-center tw:gap-[12px]">
          {brand.logo_url
            ? <img className="tw:h-[40px] tw:max-w-[140px] tw:object-contain tw:bg-white tw:rounded-[10px] tw:p-[4px]" src={brand.logo_url} alt="" />
            : <div className="tw:w-[40px] tw:h-[40px] tw:rounded-[10px] tw:bg-[var(--brand)] tw:grid tw:place-items-center tw:font-semibold tw:text-[15px] tw:text-white tw:tracking-[0.02em]">{initialsOf(company)}</div>}
          <div>
            <div className="tw:font-semibold tw:text-[16px] tw:leading-[1.2]">{company}</div>
            <div className="tw:text-[12.5px] tw:text-[#9fb0cc]">{M.sub}</div>
          </div>
        </div>

        <div className="tw:max-w-[460px] tw:max-[900px]:hidden">
          <p className="tw:text-[15px] tw:text-[#9fb0cc] tw:mt-0 tw:mx-0 tw:mb-[6px]">{reg.greeting}</p>
          <p className="tw:text-[clamp(34px,3.6vw,48px)] tw:font-semibold tw:leading-[1.08] tw:tracking-[-0.02em] tw:mt-0 tw:mx-0 tw:mb-[28px] tw:text-white">{reg.dateLabel}</p>

          <p className="tw:text-[13px] tw:text-[#9fb0cc] tw:mt-0 tw:mx-0 tw:mb-[10px]">{reg.monthLabel}</p>
          <div className="tw:grid tw:grid-cols-[repeat(7,1fr)] tw:gap-[6px]">
            {DOW.map((d) => <div key={d} className="tw:text-[11.5px] tw:text-[#7c8fb0] tw:text-center tw:pb-[2px]">{d}</div>)}
            {reg.cells.map((c) => (
              <div key={c.key} className={dayClass(c, ess)}>
                {c.day || ''}
              </div>
            ))}
          </div>
          <div className="tw:flex tw:gap-[18px] tw:mt-[14px] tw:text-[12px] tw:text-[#9fb0cc]">
            <span className={LEGEND}><i className={cn(LEGEND_DOT, 'tw:bg-[#4ade80] tw:opacity-[0.55]')} /> Working day</span>
            <span className={LEGEND}><i className={cn(LEGEND_DOT, 'tw:bg-[#15803d]')} /> Today</span>
          </div>
        </div>

        <div className="tw:text-[12px] tw:text-[#7c8fb0] tw:max-[900px]:hidden">© {new Date().getFullYear()} {company}</div>
      </aside>

      <main className="tw:flex tw:items-center tw:justify-center tw:py-[48px] tw:px-[24px] tw:max-[900px]:items-start tw:max-[900px]:py-[32px] tw:max-[900px]:px-[16px]">
        <form className="tw:w-full tw:max-w-[380px]" onSubmit={handleLogin} noValidate>
          <h1 className="tw:text-[28px] tw:font-semibold tw:tracking-[-0.015em] tw:mt-0 tw:mx-0 tw:mb-[8px] tw:text-[var(--text)]">{M.title}</h1>
          <p className="tw:mt-0 tw:mx-0 tw:mb-[28px] tw:text-[var(--muted)] tw:text-[14.5px] tw:leading-[1.55]">{M.lede}</p>

          {demo && (
            <div className={cn(ALERT, 'tw:bg-[#fffaeb] tw:text-[#93370d] tw:border-[#fedf89]')} role="note">
              <Info size={17} />
              <span>
                Demo mode, no database. Sign in as <b className="tw:normal-case">{mode === 'ess' ? 'emp1001' : 'hradmin'}</b> with
                the password <b className="tw:normal-case">demo123</b>. Changes are not saved.
              </span>
            </div>
          )}
          {error && (
            <div className={cn(ALERT, 'tw:bg-[#fef3f2] tw:text-[var(--danger)] tw:border-[#fecdca]')} role="alert">
              <AlertCircle size={17} />
              <span>{error}</span>
            </div>
          )}
          {info && (
            <div className={cn(ALERT, 'tw:bg-[#eff8ff] tw:text-[#175cd3] tw:border-[#b2ddff]')} role="status">
              <Info size={17} />
              <span>{info}</span>
            </div>
          )}

          <div className="tw:mb-[18px]">
            <label className={LABEL} htmlFor="hl-username">Username</label>
            <div className="tw:relative">
              <User size={18} className={INPUT_ICON} />
              <input
                id="hl-username"
                className={INPUT}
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

          <div className="tw:mb-[18px]">
            <label className={LABEL} htmlFor="hl-password">Password</label>
            <div className="tw:relative">
              <Lock size={18} className={INPUT_ICON} />
              <input
                id="hl-password"
                className={cn(INPUT, 'tw:pr-[46px] tw:normal-case')}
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
                className="tw:absolute tw:right-[6px] tw:top-[50%] tw:[transform:translateY(-50%)] tw:w-[36px] tw:h-[36px] tw:[border:0] tw:rounded-[8px] tw:bg-transparent tw:text-[#64748b] tw:cursor-pointer tw:grid tw:place-items-center tw:hover:bg-[#eef2f7] tw:hover:text-[var(--text)] tw:focus-visible:[outline:2px_solid_var(--brand)] tw:focus-visible:outline-offset-[1px]"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {capsOn && <div id="hl-caps" className="tw:text-[12.5px] tw:text-[#b45309] tw:mt-[6px]">Caps Lock is on.</div>}
          </div>

          <div className="tw:flex tw:justify-between tw:items-center tw:mt-[4px] tw:mx-0 tw:mb-[22px] tw:text-[13.5px]">
            <label className="tw:inline-flex tw:items-center tw:gap-[8px] tw:cursor-pointer tw:select-none">
              <input type="checkbox" className="tw:w-[16px] tw:h-[16px] tw:accent-[var(--brand)] tw:m-0" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
              Remember my username
            </label>
            <button
              type="button"
              className={LINK}
              onClick={() => { setError(''); setInfo('Ask your HR admin to reset your password. You will get a temporary one to sign in with.'); }}
            >
              Forgot password?
            </button>
          </div>

          <button type="submit" disabled={loading}
            className={cn(
              'tw:w-full tw:h-[48px] tw:[border:0] tw:rounded-[10px] tw:bg-[var(--brand)] tw:text-white tw:leading-[inherit] tw:text-[15px] tw:font-semibold tw:cursor-pointer',
              'tw:inline-flex tw:items-center tw:justify-center tw:gap-[10px] tw:enabled:hover:bg-[var(--brand-dark)] tw:disabled:opacity-[0.75] tw:disabled:cursor-wait',
              'tw:focus-visible:[outline:3px_solid_rgba(37,99,235,0.35)] tw:focus-visible:outline-offset-[2px]',
              ess && 'tw:focus-visible:[outline-color:rgba(21,128,61,0.35)]',
            )}>
            {loading && <span className="tw:w-[16px] tw:h-[16px] tw:rounded-[50%] tw:[border:2px_solid_rgba(255,255,255,0.4)] tw:border-t-white tw:[animation:hl-spin_700ms_linear_infinite] tw:motion-reduce:[animation-duration:1.6s]" aria-hidden="true" />}
            {loading ? 'Signing in…' : 'Sign in'}
          </button>

          {mode === 'ess' && <p className="tw:mt-[26px] tw:text-[13px] tw:text-[var(--muted)] tw:text-center">New employee? Your username and first password come from HR.</p>}
        </form>
      </main>
    </div>
  );
}

// The login page colours (the self-service door is green, so the two doors are told apart)
const ROOT = 'tw:[--ink:#0f1f3d] tw:[--ink-2:#1a2d55] tw:[--brand:#2563eb] tw:[--brand-dark:#1d4ed8] tw:[--paper:#f7f9fc] tw:[--line:#d9e1ec] tw:[--text:#1e293b] tw:[--muted:#5b6b82] tw:[--present:#15803d] tw:[--danger:#b42318] '
  + 'tw:min-h-[100vh] tw:grid tw:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] tw:bg-[var(--paper)] tw:text-[var(--text)] tw:max-[900px]:grid-cols-[1fr] tw:max-[900px]:grid-rows-[auto_1fr]';
const ROOT_ESS = 'tw:[--brand:#15803d] tw:[--brand-dark:#166534] tw:[--ink:#14342b] tw:[--ink-2:#1d4639]';

// one day of the attendance register: weekends dimmed, days gone by ticked, today punched
const DAY = 'tw:aspect-[1/1] tw:rounded-[8px] tw:bg-[var(--ink-2)] tw:flex tw:items-start tw:justify-start tw:py-[6px] tw:px-[7px] tw:text-[12px] tw:tabular-nums tw:text-[#c7d3e6] tw:relative';
const DOT = "tw:after:content-[''] tw:after:absolute tw:after:rounded-[50%]";
function dayClass(c, ess) {
  const weekend = ess ? 'tw:bg-[rgba(29,70,57,0.45)] tw:text-[#6f9a88]' : 'tw:text-[#8b9cc0] tw:bg-[rgba(26,45,85,0.45)]';
  const today = cn('tw:bg-white tw:text-[var(--ink)] tw:font-semibold', DOT, 'tw:after:right-[6px] tw:after:bottom-[6px] tw:after:w-[9px] tw:after:h-[9px] tw:after:bg-[var(--present)] tw:after:[animation:hl-punch_900ms_ease-out_400ms_both] tw:motion-reduce:after:[animation:none]');
  return cn(
    DAY,
    c.empty && 'tw:bg-transparent',
    // on the HR door "today" wins over the weekend colours, on the self-service door the weekend ones win
    !ess && c.weekend && weekend,
    c.past && !c.weekend && cn(DOT, 'tw:after:right-[7px] tw:after:bottom-[7px] tw:after:w-[6px] tw:after:h-[6px] tw:after:bg-[#4ade80] tw:after:opacity-[0.55]'),
    c.today && today,
    ess && c.weekend && weekend,
  );
}
const LEGEND = 'tw:inline-flex tw:items-center tw:gap-[6px]';
const LEGEND_DOT = 'tw:w-[7px] tw:h-[7px] tw:rounded-[50%] tw:inline-block';
const ALERT = 'tw:flex tw:gap-[10px] tw:items-start tw:rounded-[10px] tw:py-[11px] tw:px-[13px] tw:mb-[18px] tw:text-[13.5px] tw:leading-[1.45] tw:border tw:border-solid tw:[&_svg]:shrink-0 tw:[&_svg]:mt-[1px]';
// the label of a box (its size and colour come from the app-wide label rule)
const LABEL = 'tw:flex tw:justify-between tw:items-baseline';
const INPUT_ICON = 'tw:absolute tw:left-[14px] tw:top-[50%] tw:[transform:translateY(-50%)] tw:text-[#7b8aa1] tw:pointer-events-none';
// the app-wide input:focus rule still decides the focus colour, as before
const INPUT = 'tw:w-full tw:box-border tw:h-[46px] tw:pt-0 tw:pr-[14px] tw:pb-0 tw:pl-[42px] tw:border tw:border-solid tw:border-[var(--line)] tw:rounded-[10px] tw:bg-white tw:leading-[inherit] tw:text-[15px] tw:text-[var(--text)] tw:[transition:border-color_120ms,box-shadow_120ms] '
  + 'tw:placeholder:text-[#94a3b8] tw:hover:border-[#b8c5d8] tw:aria-invalid:border-[var(--danger)] tw:focus:[border-color:var(--primary-color-start,#3b82f6)] tw:aria-invalid:focus:[border-color:var(--primary-color-start,#3b82f6)] tw:focus:[box-shadow:0_0_0_3px_var(--primary-shadow,rgba(59,130,246,0.2))]';
const LINK = 'tw:[background:none] tw:[border:0] tw:p-0 tw:leading-[inherit] tw:[font-size:inherit] tw:[font-style:inherit] tw:font-medium tw:text-[var(--brand)] tw:cursor-pointer tw:hover:underline tw:focus-visible:[outline:2px_solid_var(--brand)] tw:focus-visible:outline-offset-[2px] tw:focus-visible:rounded-[3px]';
