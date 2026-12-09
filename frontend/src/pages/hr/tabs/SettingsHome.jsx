// Settings home: company card on top, then every settings section as a tile.
// Clicking a tile opens that section (HRModule shows "All settings" to come back).
import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { Card } from '@/components/ui';
import { cn } from '@/lib/utils';
import { SETTINGS_GROUPS } from '../../payroll-settings/sections';
import { useBranding, initialsOf } from '../../../branding';
import { getUser } from '../../../auth';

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
const TONE_COLOR = {
    amber: 'tw:text-[#e3a008]', teal: 'tw:text-[#0e9384]', red: 'tw:text-[#e5484d]', blue: 'tw:text-[#2e6fd9]',
    orange: 'tw:text-[#ea7a17]', sky: 'tw:text-[#0ea5c6]', gold: 'tw:text-[#c99a06]', green: 'tw:text-[#4d9f2f]',
    pink: 'tw:text-[#d6338a]', indigo: 'tw:text-[#4f5bd5]', rose: 'tw:text-[#e0466f]',
};

/** One settings section: a white icon box, the name and a hint. sh-tile / sh-tile-name are kept as markers for the screenshot checks. */
function SettingsTile({ item, onOpen }) {
    const Icon = item.icon;
    return (
        <button type="button" onClick={() => onOpen(item.id)} title={HINTS[item.id] || item.label}
            className="sh-tile tw:group tw:flex tw:flex-col tw:items-center tw:gap-0 tw:p-0 tw:text-center tw:cursor-pointer tw:[border:0] tw:[background:none] tw:[font-size:inherit] tw:[font-weight:inherit] tw:leading-[inherit] tw:text-ink tw:focus-visible:[outline:none]">
            <span className={cn(
                'tw:w-full tw:aspect-[1/.82] tw:max-h-[128px] tw:grid tw:place-items-center',
                'tw:bg-white tw:border tw:border-solid tw:border-line tw:rounded-[16px] tw:[box-shadow:0_1px_2px_rgba(16,24,40,.04)]',
                'tw:[transition:transform_.15s,box-shadow_.15s,border-color_.15s]',
                'tw:group-hover:[transform:translateY(-2px)] tw:group-hover:border-brand-line tw:group-hover:[box-shadow:0_10px_24px_-10px_rgba(16,24,40,.22)]',
                'tw:group-focus-visible:[outline:2px_solid_var(--fl-brand)] tw:group-focus-visible:[outline-offset:2px]',
                TONE_COLOR[item.tone],
            )}>
                <Icon size={30} strokeWidth={1.5} />
            </span>
            <span className="sh-tile-name tw:mt-[10px] tw:text-[14px] tw:font-medium tw:text-ink tw:leading-[1.3]">{item.label}</span>
            {HINTS[item.id] && <span className="tw:mt-[3px] tw:text-[12px] tw:text-mute tw:leading-[1.35] tw:px-[4px]">{HINTS[item.id]}</span>}
        </button>
    );
}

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
        <div className="tw:flex tw:flex-col tw:gap-[22px] tw:pb-[12px]">
            <Card as="section" className="tw:min-w-auto tw:flex tw:items-center tw:gap-[18px] tw:flex-wrap tw:py-[18px] tw:px-[24px]">
                <div className="tw:w-[64px] tw:h-[64px] tw:rounded-[14px] tw:grid tw:place-items-center tw:overflow-hidden tw:shrink-0 tw:bg-brand-bg tw:border tw:border-solid tw:border-line">
                    {brand.logo_url
                        ? <img src={brand.logo_url} alt="" className="tw:max-w-full tw:max-h-full tw:object-contain" />
                        : <span className="tw:text-[20px] tw:font-semibold tw:text-brand">{initialsOf(brand.company_name)}</span>}
                </div>
                <div className="tw:flex-1 tw:min-w-[220px]">
                    <h2 className="tw:m-0 tw:text-[18px] tw:font-semibold tw:text-ink">{brand.company_name || 'Your company'}</h2>
                    <div className="tw:flex tw:items-center tw:gap-[10px] tw:mt-[8px] tw:text-[13px] tw:text-mute">
                        {/* the ring fills to the share of active employees (--p, 0-100) */}
                        <span
                            className="tw:w-[22px] tw:h-[22px] tw:rounded-[50%] tw:bg-[conic-gradient(var(--fl-brand)_calc(var(--p)*1%),var(--fl-line)_0)] tw:[-webkit-mask:radial-gradient(circle,transparent_7px,#000_7.5px)] tw:[mask:radial-gradient(circle,transparent_7px,#000_7.5px)]"
                            style={{ '--p': pct }} aria-hidden="true" />
                        <span>Active employees <b className="tw:text-ink tw:font-medium">{active} / {total}</b></span>
                    </div>
                </div>
                <div className="tw:flex tw:items-center tw:gap-[12px] tw:pl-[20px] tw:[border-left:1px_solid_var(--fl-line)] tw:max-[700px]:pl-0 tw:max-[700px]:[border-left:0]">
                    <span className="tw:w-[42px] tw:h-[42px] tw:rounded-[12px] tw:grid tw:place-items-center tw:bg-line2 tw:text-ink2 tw:text-[14px] tw:font-medium" aria-hidden="true">{initialsOf(name)}</span>
                    <span className="tw:flex tw:flex-col">
                        <b className="tw:text-[14px] tw:font-medium tw:text-ink">{name}</b>
                        <small className="tw:text-[13px] tw:text-mute">{role}</small>
                    </span>
                </div>
            </Card>

            <div className="tw:flex tw:items-center tw:justify-between tw:gap-[12px] tw:flex-wrap">
                <h2 className="tw:m-0 tw:text-[17px] tw:font-semibold tw:text-ink">All settings</h2>
                <label className="tw:inline-flex tw:items-center tw:gap-[8px] tw:h-[38px] tw:w-[260px] tw:max-w-full tw:px-[12px] tw:box-border tw:border tw:border-solid tw:border-control-line tw:rounded-[10px] tw:bg-white tw:focus-within:border-focus-line tw:focus-within:[box-shadow:0_0_0_4px_rgba(37,99,235,.12)]">
                    <Search size={15} aria-hidden="true" />
                    <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a setting" aria-label="Find a setting"
                        className="tw:flex-1 tw:min-w-0 tw:h-full tw:p-0 tw:[border:0] tw:[box-shadow:none] tw:[outline:0] tw:bg-transparent tw:[font-weight:inherit] tw:leading-[inherit] tw:text-[13px] tw:not-italic tw:normal-case tw:text-ink tw:[&::-webkit-search-cancel-button]:hidden" />
                    {q && (
                        <button type="button" onClick={() => setQ('')} aria-label="Clear"
                            className="tw:grid tw:place-items-center tw:p-[2px] tw:[border:0] tw:[background:none] tw:text-subtle tw:cursor-pointer">
                            <X size={14} />
                        </button>
                    )}
                </label>
            </div>

            {groups.map((g) => (
                <section key={g.label} aria-label={g.label}>
                    <h3 className="tw:m-0 tw:mb-[14px] tw:text-[12px] tw:font-medium tw:tracking-[.06em] tw:uppercase tw:text-subtle">{g.label}</h3>
                    <div className="tw:grid tw:grid-cols-[repeat(auto-fill,minmax(150px,1fr))] tw:gap-y-[22px] tw:gap-x-[18px]">
                        {g.items.map((it) => <SettingsTile key={it.id} item={it} onOpen={onOpen} />)}
                    </div>
                </section>
            ))}
            {groups.length === 0 && <div className="tw:p-[40px] tw:text-center tw:text-mute tw:bg-white tw:[border:1px_dashed_var(--fl-line)] tw:rounded-[16px]">No setting matches “{q}”.</div>}
        </div>
    );
}
