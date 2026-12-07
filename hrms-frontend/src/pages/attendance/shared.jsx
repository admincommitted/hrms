// Helpers and small components used by AttendanceTab and its tabs.
// Split out of AttendanceTab.jsx so no single file grows too large. Behaviour is unchanged.
import { useEffect, useState } from 'react';

// --- Constants ----------------------------------------------------------------
export const SHIFT_START = '09:30';

export const SHIFT_END   = '18:30';

export const SHIFT_HOURS = 9.0;

// hours
export const STATUS_CONFIG = {







    P:  { label: 'Present',  bg: '#f1faf1', color: '#107c10', border: '#bbf7d0' },







    A:  { label: 'Absent',   bg: '#fdf3f4', color: '#c50f1f', border: '#fecdd3' },







    L:  { label: 'Leave',    bg: '#fdf6e3', color: '#8a5300', border: '#fde68a' },







    WO: { label: 'Week Off', bg: '#f5f5f5', color: '#616161', border: '#e2e8f0' },







    HD: { label: 'Half Day', bg: '#f3f0fb', color: '#5b3fa8', border: '#ddd6fe' },







    LT: { label: 'Late',     bg: '#fff4e5', color: '#bc4b09', border: '#fed7aa' },







    OT: { label: 'Overtime', bg: '#eef8f6', color: '#0e6655', border: '#a7f3d0' },







    H:  { label: 'Holiday',  bg: '#f7f0fa', color: '#7a3a94', border: '#e9d5ff' },







};

// --- Helpers ------------------------------------------------------------------
export function timeToMinutes(t) {







    if (!t || t === '-- : --' || t === '--:--') return null;







    const [h, m] = t.split(':').map(Number);







    return h * 60 + m;







}

export function minutesToHM(mins) {







    if (mins == null || mins <= 0) return '--';







    const h = Math.floor(mins / 60);







    const m = mins % 60;







    return `${h}h ${m.toString().padStart(2, '0')}m`;







}

export function isLate(pIn) {







    if (!pIn || pIn === '-- : --') return false;







    return timeToMinutes(pIn) > timeToMinutes(SHIFT_START);







}

export function calcWorkedMins(pIn, pOut) {







    const inM  = timeToMinutes(pIn);







    const outM = timeToMinutes(pOut);







    if (inM == null || outM == null) return null;







    return outM - inM;







}

export function calcOT(pIn, pOut) {







    const worked = calcWorkedMins(pIn, pOut);







    if (!worked) return 0;







    const shiftMins = SHIFT_HOURS * 60;







    return Math.max(0, worked - shiftMins);







}

// --- Animated Counter ---------------------------------------------------------
export function AnimCounter({ target, color }) {







    const [val, setVal] = useState(0);







    useEffect(() => {







        let start = 0;







        const step = Math.ceil(target / 20);







        const timer = setInterval(() => {







            start = Math.min(start + step, target);







            setVal(start);







            if (start >= target) clearInterval(timer);







        }, 40);







        return () => clearInterval(timer);







    }, [target]);







    return <span style={{ color, fontSize: '28px', fontWeight: 500 }}>{val}</span>;







}

// --- Stats Card ---------------------------------------------------------------
export function StatCard({ icon, label, value, color, bg, border }) {







    return (







        <div style={{







            background: bg, border: `1px solid ${border}`, borderRadius: '12px',







            padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '14px',







            minWidth: '150px', flex: '1', boxShadow: '0 1px 3px rgba(0,0,0,0.06)'







        }}>







            <div style={{ background: color + '22', borderRadius: '10px', padding: '10px', color }}>







                {icon}







            </div>







            <div>







                <AnimCounter target={value} color={color} />







                <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.04em', marginTop: '2px' }}>{label}</div>







            </div>







        </div>







    );







}

// --- Status Badge -------------------------------------------------------------
export function StatusBadge({ code, small = false }) {







    const cfg = STATUS_CONFIG[code] || STATUS_CONFIG.P;







    return (







        <span style={{







            background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}`,







            borderRadius: '50px', padding: small ? '2px 7px' : '5px 12px',







            fontSize: small ? '10px' : '11px', fontWeight: 500,







            display: 'inline-block', whiteSpace: 'nowrap'







        }}>{cfg.label}</span>







    );







}

// --- Reason Suggestions -------------------------------------------------------
export const REASONS = [







    'Employee forgot to punch out · verified via gate pass',







    'System error · biometric device malfunctioned',







    'Employee was on field duty · verified by manager',







    'Work from home approved · punch not required',







    'Medical emergency · HR verified',







    'Client visit · out of office all day',







];
