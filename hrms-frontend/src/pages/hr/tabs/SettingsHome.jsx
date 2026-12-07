// Settings home: company card on top, then every settings section as a tile.
// Clicking a tile opens that section (HRModule shows "All settings" to come back).
import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { SETTINGS_GROUPS } from '../../payroll-settings/sections';
import { useBranding, initialsOf } from '../../../branding';
import { getUser } from '../../../auth';
import '../settings-home.css';

const ROLE_LABEL = { SUPERADMIN: 'Super administrator', ADMIN: 'Administrator', HR: 'HR', MANAGER: 'Manager', FINANCE: 'Finance' };

// One line under each tile name, so people know what is inside before opening it
const HINTS = {
    components: 'Earnings, deductions and formulas',
    slabs: 'Income tax slabs and professional tax',
    leave_policies: 'Leave types, accrual and carry forward',
    statutory: 'PF, ESIC, LWF and gratuity rules',
    policies: 'Approval flows and HR policies',
    payslip: 'Layout and fields on the payslip',
    org: 'Departments, designations and branches',
    shifts: 'Shift timings, grace and overtime',
    holidays: 'Holiday calendar by location',
    biometrics: 'Devices, geo-fencing and punches',
    automations: 'Reminders and scheduled HR jobs',
};
// Line-icon colours, in order — each tile gets the next one
const TONES = ['amber', 'teal', 'red', 'blue', 'orange', 'sky', 'gold', 'green', 'pink', 'indigo', 'rose'];

export default function SettingsHome({ employees = [], onOpen }) {
    const brand = useBranding();
    const [user] = useState(getUser);
    const [q, setQ] = useState('');

    const active = employees.filter((e) => e.status !== 'Inactive').length;
    const total = employees.length;
    const pct = total ? Math.round((active / total) * 100) : 0;
    const name = user.fullName || user.full_name || user.username || '';
    const role = ROLE_LABEL[String(user.role || '').toUpperCase()] || user.role || 'User';

    const groups = useMemo(() => {
        const s = q.trim().toLowerCase();
        let n = 0;
        return SETTINGS_GROUPS.map((g) => ({
            ...g,
            items: g.items.map((it) => ({ ...it, tone: TONES[n++ % TONES.length] }))
                .filter((it) => !s || it.label.toLowerCase().includes(s) || (HINTS[it.id] || '').toLowerCase().includes(s)),
        })).filter((g) => g.items.length);
    }, [q]);

    return (
        <div className="sh">
            <section className="sh-org">
                <div className="sh-org-logo">
                    {brand.logo_url ? <img src={brand.logo_url} alt="" /> : <span>{initialsOf(brand.company_name)}</span>}
                </div>
                <div className="sh-org-main">
                    <h2>{brand.company_name || 'Your company'}</h2>
                    <div className="sh-org-meta">
                        <span className="sh-ring" style={{ '--p': pct }} aria-hidden="true" />
                        <span>Active employees <b>{active} / {total}</b></span>
                    </div>
                </div>
                <div className="sh-org-user">
                    <span className="sh-user-ava" aria-hidden="true">{initialsOf(name)}</span>
                    <span><b>{name}</b><small>{role}</small></span>
                </div>
            </section>

            <div className="sh-bar">
                <h2>All settings</h2>
                <label className="sh-search">
                    <Search size={15} aria-hidden="true" />
                    <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a setting" aria-label="Find a setting" />
                    {q && <button type="button" onClick={() => setQ('')} aria-label="Clear"><X size={14} /></button>}
                </label>
            </div>

            {groups.map((g) => (
                <section key={g.label} className="sh-group" aria-label={g.label}>
                    <h3>{g.label}</h3>
                    <div className="sh-grid">
                        {g.items.map((it) => {
                            const Icon = it.icon;
                            return (
                                <button key={it.id} type="button" className="sh-tile" onClick={() => onOpen(it.id)} title={HINTS[it.id] || it.label}>
                                    <span className={`sh-tile-box ${it.tone}`}><Icon size={30} strokeWidth={1.5} /></span>
                                    <span className="sh-tile-name">{it.label}</span>
                                    {HINTS[it.id] && <span className="sh-tile-hint">{HINTS[it.id]}</span>}
                                </button>
                            );
                        })}
                    </div>
                </section>
            ))}
            {groups.length === 0 && <div className="sh-empty">No setting matches “{q}”.</div>}
        </div>
    );
}
