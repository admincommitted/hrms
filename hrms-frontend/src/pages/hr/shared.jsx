// Helpers and small components used by HRModule and its tabs.
// Split out of HRModule.jsx so no single file grows too large. Behaviour is unchanged.
import { Banknote, ClipboardList, FileCheck, Fingerprint, Landmark, LayoutDashboard, MessageSquare, Settings, TrendingDown, TrendingUp, Users, Wallet, Network, UserPlus, Sparkles, Briefcase, GraduationCap, Clock3 } from 'lucide-react';
import React, { useState } from 'react';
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
    <span style={{
        background: bg, color, borderRadius: '999px', padding: '3px 10px 3px 8px',
        fontSize: '12px', fontWeight: 500, whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: '6px', lineHeight: '18px'
    }}><span aria-hidden="true" style={{ width: '6px', height: '6px', borderRadius: '50%', background: color }} />{label}</span>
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

    return (
        <span style={{
            display: 'inline-block', width: '8px', height: '8px',
            borderRadius: '50%', background: colors[status] || '#94a3b8',
            flexShrink: 0
        }} />
    );
};

// ─── Avatar: photo when there is a real image URL, otherwise coloured initials ─
const AV_TONES = [['#3b82f6', '#eff6ff'], ['#1570ef', '#eff8ff'], ['#039855', '#ecfdf3'], ['#dc6803', '#fffaeb'], ['#dd2590', '#fdf2fa'], ['#0e9384', '#f0fdf9'], ['#3b82f6', '#eff6ff'], ['#c4320a', '#fff6ed']];
export const Avatar = ({ name = '', src, empKey, size = 40 }) => {
    const photo = usePhoto(name, src, empKey);
    const [broken, setBroken] = useState(null);
    const box = { width: size, height: size, borderRadius: '50%', flexShrink: 0 };
    if (photo && broken !== photo) return <img src={photo} alt="" loading="lazy" onError={() => setBroken(photo)} style={{ ...box, objectFit: 'cover', background: '#f2f4f7' }} />;
    const [color, background] = AV_TONES[[...String(name)].reduce((a, c) => a + c.charCodeAt(0), 0) % AV_TONES.length];
    const ini = String(name).split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';
    return <span aria-hidden="true" style={{ ...box, display: 'grid', placeItems: 'center', color, background, fontSize: Math.round(size * 0.36), fontWeight: 500 }}>{ini}</span>;
};

// ─── KPI Card ─────────────────────────────────────────────────────────────────
export function KpiCard({ icon, label, value, sub, subUp, color, bg }) {
    return (
        <div style={{
            background: T.white, border: `1px solid ${T.border}`, borderRadius: '16px',
            padding: '18px 20px', display: 'flex', alignItems: 'center', gap: '14px',
            boxShadow: T.shadowSm, flex: 1, minWidth: '200px'
        }}>
            <div style={{ background: bg, color, width: '44px', height: '44px', borderRadius: '12px', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                {React.cloneElement(icon, { size: 20 })}
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 0 }}>
                <div style={{ fontSize: '13px', color: T.textLight, fontWeight: 500 }}>{label}</div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                    <div style={{ fontSize: '22px', fontWeight: 500, color: T.text, lineHeight: 1.1 }}>{value}</div>
                    {sub && (
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '12px', fontWeight: 500, padding: '2px 8px', borderRadius: '999px', background: subUp ? T.successBg : T.dangerBg, color: subUp ? T.success : T.danger, whiteSpace: 'nowrap' }}>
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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
                <div style={{ fontSize: '16px', fontWeight: 500, color: T.text }}>{title}</div>
                {sub && <div style={{ fontSize: '12px', color: T.textLight, marginTop: '2px' }}>{sub}</div>}
            </div>
            {action}

            

        </div>
    );
}

// ─── Card wrapper ─────────────────────────────────────────────────────────────
export const Card = ({ children, style = {} }) => (
    <div style={{
        background: T.white, border: `1px solid ${T.border}`,
        borderRadius: '16px', boxShadow: T.shadowSm, overflow: 'hidden', ...style
    }}>
        {children}
    </div>
);

// ─── Table Head Cell ──────────────────────────────────────────────────────────
export const Th = ({ children, align = 'left', style = {} }) => (
    <th style={{
        padding: '12px 24px', textAlign: align, fontWeight: 500,
        fontSize: '12px', color: T.textLight, background: '#f9fafb', whiteSpace: 'nowrap',
        borderBottom: `1px solid ${T.border}`, ...style
    }}>{children}</th>
);

// ─── Table Data Cell ──────────────────────────────────────────────────────────
export const Td = ({ children, align = 'left', style = {} }) => (
    <td style={{ padding: '14px 24px', textAlign: align, fontSize: '13px', color: T.text, ...style }}>
        {children}
    </td>
);

// ─── Action Button ────────────────────────────────────────────────────────────
export const Btn = ({ children, variant = 'ghost', onClick, icon, small }) => {
    const variants = {
        primary: { background: T.primary, color: '#fff', border: `1px solid ${T.primary}`, boxShadow: '0 1px 2px rgba(16,24,40,0.05), 0 4px 12px rgba(37,99,235,0.25)' },
        ghost:   { background: T.white,   color: T.textMid, border: '1px solid #d0d5dd', boxShadow: T.shadowSm },
        success: { background: T.successBg, color: '#027a48', border: '1px solid #a6f4c5' },
        danger:  { background: T.dangerBg,  color: '#b42318', border: '1px solid #fecdca' },
    };
    return (
        <button type="button" onClick={onClick} style={{
            ...variants[variant],
            height: small ? '32px' : '40px', padding: small ? '0 12px' : '0 16px',
            borderRadius: '10px', cursor: 'pointer',
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            fontSize: small ? '13px' : '14px', fontWeight: 500,
            whiteSpace: 'nowrap', transition: 'background 0.15s, opacity 0.15s'
        }}
            onMouseEnter={e => e.currentTarget.style.opacity = '0.9'}
            onMouseLeave={e => e.currentTarget.style.opacity = '1'}>
            {icon && icon}
            {children}
        </button>
    );
};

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
