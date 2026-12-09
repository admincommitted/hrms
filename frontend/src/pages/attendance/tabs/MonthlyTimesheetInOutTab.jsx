// "MONTHLY TIMESHEET (IN/OUT)" tab of AttendanceTab.
// Split out of AttendanceTab.jsx so no single file grows too large. Behaviour is unchanged.
import { AlertCircle } from 'lucide-react';
import { LeadHead, LeadCells } from '../LeadCells';
import { calcOT, calcWorkedMins, minutesToHM } from '../shared';
import { useAttendance } from '../context';

export default function MonthlyTimesheetInOutTab() {
    const {
        checkedRows,
        currentDate,
        filtered,
        formatMonth,
        generateDays,
        getDayPunch,
        getDayStatus,
        setPunchDrawer,
        stickyEmp,
        stickyNum,
        thEmp,
        thNum,
        toggleCheck,
        toggleAll,
    } = useAttendance();

    return (
        <div style={{ overflowX: 'auto', paddingBottom: '8px' }}>

            <table style={{ borderCollapse: 'collapse', fontSize: '11px', width: '100%', minWidth: '1400px' }}>

                <thead>
                    <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                        <LeadHead allChecked={filtered.length > 0 && filtered.every(x => checkedRows[x.id])} onToggleAll={toggleAll} />

                        {generateDays().map(d => {

                            const dateObj = new Date(currentDate.getFullYear(), currentDate.getMonth(), d); const isWO = dateObj.getDay() === 0;

                            return (

                                <th key={d} style={{ padding: '10px 3px', textAlign: 'center', fontWeight: 500, minWidth: '54px', color: isWO ? '#94a3b8' : '#475569', fontSize: '11px', background: isWO ? '#f1f5f9' : '#f8fafc', borderRight: '1px solid #f1f5f9' }}>
                                    {d}

                                </th>

                            );

                        })}

                        <th style={{ padding: '10px 8px', textAlign: 'center', fontWeight: 500, minWidth: '70px', color: '#16a34a', fontSize: '11px', whiteSpace: 'nowrap' }}>Avg hrs</th>

                        <th style={{ padding: '10px 8px', textAlign: 'center', fontWeight: 500, minWidth: '60px', color: '#10b981', fontSize: '11px' }}>OT</th>

                    </tr>

                </thead>

                <tbody>
                    {filtered.map((emp, idx) => {

                        const punch = getDayPunch(emp, 1);

                        const worked = calcWorkedMins(punch.pIn, punch.pOut);

                        const ot     = calcOT(punch.pIn, punch.pOut);

                        const lateCount2 = punch.latedays;

                        const shiftColor = punch.shift === 'NIGHT'

                            ? { bg: '#ede9fe', color: '#6d28d9', border: '#ddd6fe' }

                            : { bg: '#dbeafe', color: '#1d4ed8', border: '#bfdbfe' };

                        const checked = !!checkedRows[emp.id];

                         const policyViolation = lateCount2 > 3;

                         return (

                             <tr key={idx} style={{

                                 borderBottom: '4px solid #f1f5f9',

                                 background: checked ? '#fffbeb' : policyViolation ? '#fff5f5' : undefined,

                                 boxShadow: policyViolation ? 'inset 3px 0 0 #ef4444' : undefined,

                             }}

                                 onMouseEnter={e => { if (!checked) e.currentTarget.style.background = policyViolation ? '#fee2e2' : '#fafafa'; }}

                                 onMouseLeave={e => { if (!checked) e.currentTarget.style.background = policyViolation ? '#fff5f5' : ''; }}>

                                 <LeadCells emp={emp} index={idx} checked={checked} onToggle={() => toggleCheck(emp.id)} shift={punch.shift} late={lateCount2} alert={policyViolation}
                                    rowBg={checked ? '#fffbeb' : policyViolation ? '#fff5f5' : undefined} />

                                {/* Per-day cells */}

                                {generateDays().map(d => {

                                    const status = getDayStatus(emp, d);

                                    const dp = getDayPunch(emp, d);

                                    const dayWorked = calcWorkedMins(dp.pIn, dp.pOut);

                                    const workedHM = dayWorked ? minutesToHM(dayWorked) : '--';

                                    if (status === 'WO') return (

                                        <td key={d} style={{ textAlign: 'center', background: '#f8fafc', color: '#94a3b8', fontWeight: 500, fontSize: '10px', borderRight: '1px solid #f8fafc', padding: '6px 0' }}>
                                            WO

                                        </td>

                                    );

                                    if (status === 'A') return (

                                        <td key={d} style={{ textAlign: 'center', cursor: 'pointer', background: '#fdf3f4', position: 'relative', border: '1px solid #f0f0f0', padding: '4px 2px' }}

                                            onClick={() => setPunchDrawer({

                                                ...emp,

                                                p_in: '',

                                                p_out: '',

                                                type: 'Missing Punch',

                                                date: `${d} ${formatMonth(currentDate)}`

                                            })}

                                            title="Absent · click to add punch">

                                            <div style={{ color: '#c50f1f', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1px' }}>

                                                <AlertCircle size={14} color="#be123c" />

                                                <span style={{ fontSize: '9px', fontWeight: 500 }}>ABS</span>

                                            </div>

                                        </td>

                                    );

                                    if (status === 'MISSING') return (

                                        <td key={d} style={{ textAlign: 'center', cursor: 'pointer', background: '#fdf3f4', position: 'relative', border: '1px solid #f0f0f0', padding: '4px 2px' }}

                                            onClick={() => setPunchDrawer({

                                                ...emp,

                                                p_in: dp.pIn,

                                                p_out: '',

                                                type: 'Missing Punch',

                                                date: `${d} ${formatMonth(currentDate)}`

                                            })}

                                            title="Missing Punch Out · click to resolve">

                                            <AlertCircle size={9} color="#be123c" style={{ position: 'absolute', top: 2, right: 2 }} />

                                            <div style={{ color: dp.lateIn ? '#bc4b09' : '#242424', fontWeight: 500, fontSize: '10px' }}>{dp.pIn}</div>

                                            <div style={{ color: '#c50f1f', fontWeight: 500, fontSize: '9px', marginTop: '1px', letterSpacing: '0.02em' }}>Missing</div>

                                        </td>

                                    );

                                    if (status === 'L') return (

                                        <td key={d} style={{ textAlign: 'center', background: '#fdf6e3', color: '#8a5300', fontWeight: 500, fontSize: '10px', padding: '4px 2px', border: '1px solid #f0f0f0' }}>
                                            Leave

                                        </td>

                                    );

                                    if (status === 'LT') {

                                        const ltWorked = calcWorkedMins(dp.pIn, dp.pOut);

                                        return (

                                            <td key={d} style={{ textAlign: 'center', padding: '3px 2px', background: '#fff', position: 'relative', cursor: 'pointer', border: '1px solid #f0f0f0' }}

                                                onClick={() => setPunchDrawer({

                                                    ...emp,

                                                    p_in: dp.pIn,

                                                    p_out: dp.pOut,

                                                    type: 'Late Mark Ticket',

                                                    date: `${d} ${formatMonth(currentDate)}`

                                                })}

                                                title="Late Mark · click to review">

                                                <AlertCircle size={9} color="#c2410c" style={{ position: 'absolute', top: 2, right: 2 }} />

                                                <div style={{ color: '#bc4b09', fontWeight: 500, fontSize: '10px' }}>{dp.pIn}</div>

                                                <div style={{ color: '#424242', fontWeight: 400, fontSize: '10px' }}>{dp.pOut}</div>

                                                <div style={{ color: '#94a3b8', fontSize: '9px', fontWeight: 500 }}>{ltWorked ? minutesToHM(ltWorked) : '--'}</div>

                                            </td>

                                        );

                                    }

                                    if (status === null) return (

                                        <td key={d} style={{ textAlign: 'center', color: '#e2e8f0', fontSize: '10px', padding: '4px 0' }}>·</td>

                                    );

                                    // Normal present day

                                    // Late present ? click karo to Late Mark drawer khule

                                    // On-time present ? sirf hover tooltip, no click

                                    if (dp.lateIn) {

                                        return (

                                            <td key={d} style={{ textAlign: 'center', padding: '3px 2px', position: 'relative', cursor: 'pointer', borderRight: '1px solid #f8fafc' }}

                                                onClick={() => setPunchDrawer({

                                                    ...emp,

                                                    p_in: dp.pIn,

                                                    p_out: dp.pOut,

                                                    type: 'Late Mark Ticket',

                                                    date: `${d} ${formatMonth(currentDate)}`

                                                })}

                                                title={`Late · ${d} ${formatMonth(currentDate)} | In: ${dp.pIn} Out: ${dp.pOut}`}>

                                                <AlertCircle size={8} color="#d97706" style={{ position: 'absolute', top: 2, right: 2 }} />

                                                <div style={{ color: '#bc4b09', fontWeight: 500, fontSize: '10px' }}>{dp.pIn}</div>

                                                <div style={{ color: '#424242', fontWeight: 400, fontSize: '10px' }}>{dp.pOut}</div>

                                                <div style={{ color: '#94a3b8', fontSize: '9px', fontWeight: 500 }}>{workedHM}</div>

                                            </td>

                                        );

                                    }

                                    // On-time present · no click

                                    return (

                                        <td key={d} style={{ textAlign: 'center', padding: '3px 2px', position: 'relative', borderRight: '1px solid #f8fafc' }}

                                            title={`${d} ${formatMonth(currentDate)} · In: ${dp.pIn} Out: ${dp.pOut}`}>
                                            <div style={{ color: '#242424', fontWeight: 500, fontSize: '10px' }}>{dp.pIn}</div>

                                            <div style={{ color: '#424242', fontWeight: 400, fontSize: '10px' }}>{dp.pOut}</div>

                                            <div style={{ color: '#94a3b8', fontSize: '9px', fontWeight: 500 }}>{workedHM}</div>

                                        </td>

                                    );

                                })}

                                {/* AVG HRS */}

                                <td style={{ textAlign: 'center', fontWeight: 500, color: '#16a34a', fontSize: '11px', padding: '8px 4px' }}>
                                    {worked ? minutesToHM(worked) : '--'}

                                </td>

                                {/* OT */}

                                <td style={{ textAlign: 'center', fontWeight: 500, fontSize: '11px', padding: '8px 4px', whiteSpace: 'nowrap' }}>
                                    {ot > 0

                                        ? <span style={{ background: '#d1fae5', color: '#065f46', borderRadius: '50px', padding: '2px 8px', fontSize: '10px', fontWeight: 500, whiteSpace: 'nowrap' }}>{minutesToHM(ot)}</span>

                                        : <span style={{ color: '#cbd5e1' }}>·</span>}

                                </td>

                            </tr>

                        );

                    })}

                </tbody>

                {/* Footer Totals */}

                <tfoot>

                    <tr style={{ background: '#f8fafc', borderTop: '2px solid #e2e8f0', fontWeight: 500 }}>
                        <td colSpan={3} style={{ padding: '10px 12px', fontSize: '11px', fontWeight: 500, color: '#475569', position: 'sticky', left: 0, background: '#f8fafc', zIndex: 2 }}>
                            Totals · {filtered.length} EMPLOYEES

                        </td>

                        {generateDays().map(d => {

                            const dateObj = new Date(currentDate.getFullYear(), currentDate.getMonth(), d); const isWO = dateObj.getDay() === 0;

                            if (isWO) return <td key={d} style={{ textAlign: 'center', color: '#94a3b8', fontSize: '10px' }}>·</td>;

                            const pCount = filtered.filter(e => {

                                const s = getDayStatus(e, d);

                                return s === 'P' || s === 'LT' || s === 'MISSING';

                            }).length;

                            const ratio = filtered.length > 0 ? pCount / filtered.length : 0;

                            return (

                                <td key={d} style={{ textAlign: 'center', fontSize: '10px', color: ratio >= 1 ? '#16a34a' : ratio >= 0.8 ? '#d97706' : '#ef4444', fontWeight: 500 }}>

                                    {pCount}/{filtered.length}

                                </td>

                            );

                        })}

                        <td colSpan={2} />
                    </tr>

                </tfoot>

            </table>

        </div>
    );
}
