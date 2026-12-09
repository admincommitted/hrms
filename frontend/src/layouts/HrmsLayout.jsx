import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { LogOut, Search, ChevronDown } from 'lucide-react';
import { getUser, isEssPath, logout } from '../auth';
import { useBranding, initialsOf } from '../branding';
import './shell.css';

// Global search in the top bar. HRModule listens for this event and opens Employee Master filtered by the text.
export const HRMS_SEARCH_EVENT = 'hrms:search';

const ROLE_LABEL = { SUPERADMIN: 'Super admin', ADMIN: 'Administrator', HR: 'HR', MANAGER: 'Manager', FINANCE: 'Finance', EMPLOYEE: 'Employee' };

/**
 * Top bar: (optional company brand) · (optional page title) · employee search · demo badge · actions · user menu.
 * `dark` gives the navy bar used by the HR portal.
 * The HR portal renders it inside its content column (the company brand sits in the
 * sidebar there); Employee Self Service gets it from HrmsLayout with the brand.
 */
export function TopBar({ showBrand = false, search = false, title = '', dark = false, actions = null }) {
  const searchRef = useRef(null);
  const menuRef = useRef(null);
  const [user] = useState(getUser);
  const [demo, setDemo] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const brand = useBranding();
  const location = useLocation();
  const isEss = isEssPath(location.pathname);

  useEffect(() => {
    fetch('/api/health').then((r) => r.json()).then((h) => setDemo(!!h.demo)).catch(() => {});
  }, []);

  // Ctrl+K / Cmd+K focuses the search box; Escape or a click outside closes the user menu
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && searchRef.current) { e.preventDefault(); searchRef.current.focus(); }
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const onDown = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onDown); };
  }, []);

  const displayName = user.fullName || user.full_name || user.username || '';
  const role = String(user.role || '').toUpperCase();
  const submitSearch = (e) => {
    e.preventDefault();
    window.dispatchEvent(new CustomEvent(HRMS_SEARCH_EVENT, { detail: query.trim() }));
  };

  return (
    <div className={`gh${showBrand ? ' gh--brand' : ''}${dark ? ' gh--dark' : ''}`}>
      {showBrand && (
        <div className="gh-brand">
          {brand.logo_url
            ? <img className="gh-logo img" src={brand.logo_url} alt="" />
            : <span className="gh-logo" aria-hidden="true">{initialsOf(brand.company_name)}</span>}
          <div className="gh-brand-text">
            <strong title={brand.company_name}>{brand.company_name || 'HRMS'}</strong>
            <span>{isEss ? 'Employee Self Service' : 'HR Portal'}</span>
          </div>
        </div>
      )}

      {title && <h2 className="gh-title">{title}</h2>}

      {search && (
        <form className="gh-search" role="search" onSubmit={submitSearch}>
          <Search size={16} aria-hidden="true" />
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search employees by name, ID or department"
            aria-label="Search employees"
          />
          <kbd>Ctrl K</kbd>
        </form>
      )}

      <div className="gh-right">
        {demo && <span className="gh-demo" title="No database — sample data only, nothing is saved">Demo data</span>}
        {actions}
        <div className="gh-user" ref={menuRef}>
          <button type="button" className="gh-user-btn" aria-haspopup="menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)}>
            <span className="gh-avatar" aria-hidden="true">{initialsOf(displayName)}</span>
            <span className="gh-user-text">
              <strong>{displayName}</strong>
              <span>{ROLE_LABEL[role] || role || 'User'}</span>
            </span>
            <ChevronDown size={16} aria-hidden="true" />
          </button>
          {menuOpen && (
            <div className="gh-menu" role="menu">
              <div className="gh-menu-head">
                <span className="gh-avatar lg" aria-hidden="true">{initialsOf(displayName)}</span>
                <div>
                  <strong>{displayName}</strong>
                  <span>{user.email || user.username}</span>
                </div>
              </div>
              <button type="button" role="menuitem" onClick={logout}><LogOut size={16} /> Sign out</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function HrmsLayout() {
  const headerRef = useRef(null);
  const location = useLocation();
  const isDashboard = location.pathname === '/';     // the HR portal: it draws its own frame

  // HRModule sizes itself from --header-h (same contract as in the old EDI layout)
  useLayoutEffect(() => {
    const update = () => {
      document.documentElement.style.setProperty('--header-h', (headerRef.current ? headerRef.current.offsetHeight : 0) + 'px');
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [isDashboard]);

  return (
    <div className="app-container" style={{ height: '100vh' }}>
      {!isDashboard && (
        <header ref={headerRef}>
          <TopBar showBrand />
        </header>
      )}

      <main className={`main-content${isDashboard ? ' hr-module-page' : ''}`} style={isDashboard ? {} : { paddingBottom: 30 }}>
        <Outlet />
      </main>

      <footer className={`gf${isDashboard ? ' gf--hr' : ''}`}>
        <span>&copy; 2026 HRMS</span>
        <span>Design and developed by Eagle View 360</span>
      </footer>
    </div>
  );
}
