// Helpers and small components used by HRModule and its tabs.
// Split out of HRModule.jsx so no single file grows too large. Behaviour is unchanged.
import { Banknote, ClipboardList, FileCheck, Fingerprint, Landmark, LayoutDashboard, MessageSquare, Settings, TrendingDown, TrendingUp, Users, Wallet, Network, UserPlus, Sparkles, Briefcase, GraduationCap, Clock3 } from 'lucide-react';
import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { usePhoto } from './photos';

// ─── Design Tokens ────────────────────────────────────────────────────────────
export const T = {
    // Colors
    primary:   '#2563eb',
    primaryBg: '#eff6ff',
    success:   '#039855',
    successBg: '#ecfdf3',
    warning:   '#b54708',
    warningBg: '#fffaeb',
    danger:    '#d92d20',
    dangerBg:  '#fef3f2',
    info:      '#1570ef',
    infoBg:    '#eff8ff',
    purple:    '#581c87',
    purpleBg:  '#f5f3ff',
    text:      '#101828',
    textMid:   '#344054',
    textLight: '#667085',
    border:    '#eaecf0',
    borderLight:'#f2f4f7',
    bg:        '#f6f7fb',
    white:     '#ffffff',
    // Shadows
    shadowSm:  '0 1px 2px rgba(16,24,40,0.05)',
    shadowMd:  '0 12px 24px -4px rgba(16,24,40,0.12), 0 4px 8px -2px rgba(16,24,40,0.06)',
    shadowPrimary: '0 4px 12px rgba(37,99,235,0.25)',
};

// ─── Shared micro-components ──────────────────────────────────────────────────
export const Badge = ({ label, color, bg }) => (
    <span className="tw:rounded-[999px] tw:pt-[3px] tw:pr-[10px] tw:pb-[3px] tw:pl-[8px] tw:text-[12px] tw:font-medium tw:whitespace-nowrap tw:inline-flex tw:items-center tw:gap-[6px] tw:leading-[18px]"
        style={{ background: bg, color }}><span aria-hidden="true" className="tw:w-[6px] tw:h-[6px] tw:rounded-[50%]" style={{ background: color }} />{label}</span>
);

export const statusBadge = (status) => {
    const map = {
        'Active':     { label: 'Active',     color: T.success, bg: T.successBg, border: '#bbf7d0' },
        'On Leave':   { label: 'On Leave',   color: T.warning, bg: T.warningBg, border: '#fde68a' },
        'Probation':  { label: 'Probation',  color: T.info,    bg: T.infoBg,    border: '#bae6fd' },
        'Inactive':   { label: 'Inactive',   color: T.danger,  bg: T.dangerBg,  border: '#fecaca' },
        'Pending':    { label: 'Pending',    color: '#b45309', bg: '#fef3c7',   border: '#fde68a' },
        'Approved':   { label: 'Approved',   color: T.success, bg: T.successBg, border: '#bbf7d0' },
        'Rejected':   { label: 'Rejected',   color: T.danger,  bg: T.dangerBg,  border: '#fecaca' },
    };
    const cfg = map[status] || { label: status, color: T.textMid, bg: T.bg, border: T.border };
    return <Badge {...cfg} />;
};

export const statusDot = (status) => {
    const colors = { 'Active': '#22c55e', 'On Leave': '#f59e0b', 'Probation': '#0ea5e9', 'Inactive': '#ef4444' };

    return <span className="tw:inline-block tw:w-[8px] tw:h-[8px] tw:rounded-[50%] tw:shrink-0" style={{ background: colors[status] || '#94a3b8' }} />;
};

// ─── Avatar: photo when there is a real image URL, otherwise coloured initials ─
const AV_TONES = [['#3b82f6', '#eff6ff'], ['#1570ef', '#eff8ff'], ['#039855', '#ecfdf3'], ['#dc6803', '#fffaeb'], ['#dd2590', '#fdf2fa'], ['#0e9384', '#f0fdf9'], ['#3b82f6', '#eff6ff'], ['#c4320a', '#fff6ed']];
export const Avatar = ({ name = '', src, empKey, size = 40 }) => {
    const photo = usePhoto(name, src, empKey);
    const [broken, setBroken] = useState(null);
    // the size (and the initials' colours / font size) come from the props, so they stay inline
    const box = { width: size, height: size };
    if (photo && broken !== photo) return <img src={photo} alt="" loading="lazy" onError={() => setBroken(photo)} className="tw:rounded-[50%] tw:shrink-0 tw:object-cover tw:bg-[#f2f4f7]" style={box} />;
    const [color, background] = AV_TONES[[...String(name)].reduce((a, c) => a + c.charCodeAt(0), 0) % AV_TONES.length];
    const ini = String(name).split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';
    return <span aria-hidden="true" className="tw:rounded-[50%] tw:shrink-0 tw:grid tw:place-items-center tw:font-medium" style={{ ...box, color, background, fontSize: Math.round(size * 0.36) }}>{ini}</span>;
};

// ─── KPI Card ─────────────────────────────────────────────────────────────────
export function KpiCard({ icon, label, value, sub, subUp, color, bg }) {
    return (
        <div className="tw:bg-[#ffffff] tw:[border:1px_solid_#eaecf0] tw:rounded-[16px] tw:py-[18px] tw:px-[20px] tw:flex tw:items-center tw:gap-[14px] tw:[box-shadow:0_1px_2px_rgba(16,24,40,0.05)] tw:flex-1 tw:min-w-[200px]">
            {/* inside the page body the old 12px corner became the card radius (shell.css) */}
            <div className="tw:w-[44px] tw:h-[44px] tw:rounded-[12px] tw:[.hr-shell_.hr-page-body_&]:rounded-card tw:grid tw:place-items-center tw:shrink-0" style={{ background: bg, color }}>
                {React.cloneElement(icon, { size: 20 })}
            </div>
            <div className="tw:flex-1 tw:flex tw:flex-col tw:gap-[4px] tw:min-w-0">
                <div className="tw:text-[13px] tw:text-[#667085] tw:font-medium">{label}</div>
                <div className="tw:flex tw:items-center tw:justify-between tw:gap-[8px]">
                    <div className="tw:text-[22px] tw:font-medium tw:text-[#101828] tw:leading-[1.1]">{value}</div>
                    {sub && (
                        <div className={cn('tw:inline-flex tw:items-center tw:gap-[3px] tw:text-[12px] tw:font-medium tw:py-[2px] tw:px-[8px] tw:rounded-[999px] tw:whitespace-nowrap', subUp ? 'tw:bg-[#ecfdf3] tw:text-[#039855]' : 'tw:bg-[#fef3f2] tw:text-[#d92d20]')}>
                            {subUp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                            {sub}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

// ─── Section Header ───────────────────────────────────────────────────────────
export function SectionHeader({ title, sub, action }) {
    return (
        <div className="tw:flex tw:justify-between tw:items-center tw:mb-[16px]">
            <div>
                <div className="tw:text-[16px] tw:font-medium tw:text-[#101828]">{title}</div>
                {sub && <div className="tw:text-[12px] tw:text-[#667085] tw:mt-[2px]">{sub}</div>}
            </div>
            {action}

            

        </div>
    );
}

// ─── Card wrapper ─────────────────────────────────────────────────────────────
// className replaces the card look (the screens pass the full set); style is laid on top. A caller that passes only
// style gets the old inline look merged with it, as before.
const CARD = 'tw:bg-[#ffffff] tw:[border:1px_solid_#eaecf0] tw:rounded-[16px] tw:[box-shadow:0_1px_2px_rgba(16,24,40,0.05)] tw:overflow-hidden';
const CARD_STYLE = { background: T.white, border: `1px solid ${T.border}`, borderRadius: '16px', boxShadow: T.shadowSm, overflow: 'hidden' };
export const Card = ({ children, style, className }) => (
    <div className={className ?? (style ? undefined : CARD)} style={className === undefined && style ? { ...CARD_STYLE, ...style } : style}>
        {children}
    </div>
);

const ALIGN = { left: 'tw:text-left', center: 'tw:text-center', right: 'tw:text-right' };
const alignClass = (align) => ALIGN[align] || `tw:[text-align:${align}]`;

// ─── Table Head Cell ──────────────────────────────────────────────────────────
// Padding, size, colour and weight of a header cell come from the global table rules (index.css / shell.css, with
// !important) - the old inline values never applied, so they are not set here.
const TH = 'tw:bg-[#f9fafb] tw:whitespace-nowrap tw:[border-bottom:1px_solid_#eaecf0]';
export const Th = ({ children, align = 'left', style, className }) => (
    <th className={`${className ?? TH} ${alignClass(align)}`} style={style}>{children}</th>
);

// ─── Table Data Cell ──────────────────────────────────────────────────────────
// (padding and font size: global table rules, see Th)
const TD = 'tw:text-[#101828]';
export const Td = ({ children, align = 'left', style, className }) => (
    <td className={`${className ?? TD} ${alignClass(align)}`} style={style}>
        {children}
    </td>
);

// ─── Action Button ────────────────────────────────────────────────────────────
const BTN = {
    primary: 'tw:bg-[#2563eb] tw:text-[#fff] tw:[border:1px_solid_#2563eb] tw:[box-shadow:0_1px_2px_rgba(16,24,40,0.05),0_4px_12px_rgba(37,99,235,0.25)]',
    ghost:   'tw:bg-[#ffffff] tw:text-[#344054] tw:[border:1px_solid_#d0d5dd] tw:[box-shadow:0_1px_2px_rgba(16,24,40,0.05)]',
    success: 'tw:bg-[#ecfdf3] tw:text-[#027a48] tw:[border:1px_solid_#a6f4c5]',
    danger:  'tw:bg-[#fef3f2] tw:text-[#b42318] tw:[border:1px_solid_#fecdca]',
};
// (the transition of the old inline style lost to the global button rule of index.css, so it is not set)
export const Btn = ({ children, variant = 'ghost', onClick, icon, small }) => (
    <button type="button" onClick={onClick}
        className={cn(BTN[variant], small ? 'tw:h-[32px] tw:py-0 tw:px-[12px] tw:text-[13px]' : 'tw:h-[40px] tw:py-0 tw:px-[16px] tw:text-[14px]',
            'tw:rounded-[10px] tw:cursor-pointer tw:inline-flex tw:items-center tw:gap-[8px] tw:font-medium tw:whitespace-nowrap tw:hover:opacity-[0.9]')}>
        {icon && icon}
        {children}
    </button>
);

// ─── Nav Items ────────────────────────────────────────────────────────────────
export const NAV_ITEMS = [
    { id: 'dashboard',  label: 'Dashboard', short: 'Home',        icon: <LayoutDashboard size={18} /> },
    { id: 'employees',  label: 'Employee Master', short: 'Employees',  icon: <Users size={18} /> },
    { id: 'people',     label: 'People & org chart', short: 'People', icon: <Network size={18} /> },
    { id: 'journeys',   label: 'Onboarding & exit', short: 'Onboarding', icon: <UserPlus size={18} /> },
    { id: 'engage',     label: 'Engage', short: 'Engage', icon: <Sparkles size={18} /> },
    { id: 'attendance', label: 'Attendance', short: 'Attendance',       icon: <Fingerprint size={18} /> },
    { id: 'approvals',  label: 'Approvals', short: 'Approvals',        icon: <ClipboardList size={18} />, badge: 2 },
    { id: 'payroll',    label: 'Payroll', short: 'Payroll',          icon: <Banknote size={18} /> },
        { id: 'performance', label: 'Performance', short: 'Goals',       icon: <TrendingUp size={18} /> },
    { id: 'hiring',     label: 'Hiring', short: 'Hiring', icon: <Briefcase size={18} /> },
    { id: 'learning',   label: 'Learning & skills', short: 'Learning', icon: <GraduationCap size={18} /> },
    { id: 'timesheets', label: 'Timesheets', short: 'Timesheets', icon: <Clock3 size={18} /> },
    { id: 'claims',     label: 'Claims & Loans', short: 'Claims',   icon: <Wallet size={18} /> },
    { id: 'helpdesk',   label: 'Helpdesk Tickets', short: 'Helpdesk', icon: <MessageSquare size={18} />, badge: null },
    
    { id: 'compliance', label: 'Compliance & Tax', short: 'Compliance', icon: <Landmark size={18} /> },
    { id: 'reports',    label: 'Reports & analytics', short: 'Reports',          icon: <FileCheck size={18} /> },
    { id: 'settings',   label: 'Settings', short: 'Settings',         icon: <Settings size={18} /> },
];
