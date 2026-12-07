// Who may use which part of HRMS.
//   HR Dashboard (/)      → HR team roles below
//   Employee Self Service → every signed-in employee (/ess, login at /ess/login)
export const HR_ROLES = ['SUPERADMIN', 'ADMIN', 'HR', 'MANAGER', 'FINANCE'];

export const getUser = () => {
  try { return JSON.parse(localStorage.getItem('user') || '{}') || {}; } catch { return {}; }
};

export const isHrUser = (user = getUser()) => HR_ROLES.includes(String(user.role || '').toUpperCase());

export const isEssPath = (path = window.location.pathname) => path === '/ess' || path.startsWith('/ess/');

export const loginPathFor = (path = window.location.pathname) => (isEssPath(path) ? '/ess/login' : '/login');

export const clearSession = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('user');
};

// Log out and return to the login page of the part of the app the user was in.
export const logout = async () => {
  const target = loginPathFor();
  try { await fetch('/api/auth/logout', { method: 'POST' }); } catch { /* ignore */ }
  clearSession();
  window.location.href = target;
};
