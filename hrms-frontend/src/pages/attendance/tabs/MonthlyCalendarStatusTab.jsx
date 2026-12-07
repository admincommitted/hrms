// "MONTHLY CALENDAR (STATUS)" tab of AttendanceTab.
// Split out of AttendanceTab.jsx so no single file grows too large. Behaviour is unchanged.
import { useAttendance } from '../context';
import { LeadHead, LeadCells } from '../LeadCells';

export default function MonthlyCalendarStatusTab() {
    const {
        checkedRows,
        currentDate,
        filtered,
        formatMonth,
        generateDays,
        getDayPunch,
        getDayStatus,
        getEmpMonthSummary,
        setPunchDrawer,
        stickyEmp,
        stickyNum,
        thEmp,
        thNum,
        toggleAll,
        toggleCheck,
    } = useAttendance();

    return (
        <div style={{ overflowX: 'auto', paddingBottom: '8px' }}>

            <table style={{ borderCollapse: 'separate', borderSpacing: '2px', fontSize: '11px', width: '100%', minWidth: '1200px' }}>

                <thead>
                    <tr style={{ background: '#f8fafc' }}>
                        <LeadHead allChecked={filtered.length > 0 && filtered.every(x => checkedRows[x.id])} onToggleAll={toggleAll} />

                        {generateDays().map(d => {

                            const dateObj = new Date(currentDate.getFullYear(), currentDate.getMonth(), d); const isWO = dateObj.getDay() === 0;

                            return (

                                <th key={d} style={{ padding: '8px 2px', textAlign: 'center', fontWeight: 500, minWidth: '34px', maxWidth: '34px', color: isWO ? '#94a3b8' : '#475569', fontSize: '11px', borderBottom: '2px solid #e2e8f0' }}>
                                    {d}

                                </th>

                            );

                        })}

                        <th style={{ padding: '8px 4px', textAlign: 'center', fontWeight: 500, fontSize: '10px', color: '#16a34a', whiteSpace: 'nowrap', borderBottom: '2px solid #e2e8f0', borderLeft: '2px solid #f1f5f9' }}>P</th>

                        <th style={{ padding: '8px 4px', textAlign: 'center', fontWeight: 500, fontSize: '10px', color: '#ef4444', whiteSpace: 'nowrap', borderBottom: '2px solid #e2e8f0' }}>A</th>

                        <th style={{ padding: '8px 4px', textAlign: 'center', fontWeight: 500, fontSize: '10px', color: '#d97706', whiteSpace: 'nowrap', borderBottom: '2px solid #e2e8f0' }}>L</th>

                        <th style={{ padding: '8px 6px', textAlign: 'center', fontWeight: 500, fontSize: '10px', color: '#6d28d9', whiteSpace: 'nowrap', borderBottom: '2px solid #e2e8f0' }}>ATT%</th>

                    </tr>

                </thead>

                <tbody>
                    {filtered.map((emp, idx) => {

                        const s = getEmpMonthSummary(emp);

                        const calPunch = getDayPunch(emp, 1);

                        const calShift = calPunch.shift;

                        const calLate  = calPunch.latedays;

                        const calShiftColor = calShift === 'NIGHT'

                            ? { bg: '#ede9fe', color: '#6d28d9', border: '#ddd6fe' }

                            : { bg: '#dbeafe', color: '#1d4ed8', border: '#bfdbfe' };

                        const policyAlert = calLate > 3;

                        const checked = !!checkedRows[emp.id];

                        const attPct = Math.round((s.P / Math.max(1, s.P + s.A)) * 100);

                        const pctColor = attPct >= 95 ? '#16a34a' : attPct >= 85 ? '#d97706' : '#ef4444';

                        const pctBg    = attPct >= 95 ? '#f0fdf4' : attPct >= 85 ? '#fffbeb' : '#fff1f2';

                        return (

                            <tr key={idx}

                                style={{

                                    borderBottom: '2px solid #f1f5f9',

                                    background: checked ? '#fffbeb' : policyAlert ? '#fff5f5' : undefined,

                                    boxShadow: policyAlert ? 'inset 3px 0 0 #ef4444' : undefined,

                                }}

                                onMouseEnter={e => { if (!checked) e.currentTarget.style.background = policyAlert ? '#fee2e2' : '#f8fafc'; }}

                                onMouseLeave={e => { if (!checked) e.currentTarget.style.background = policyAlert ? '#fff5f5' : ''; }}>

                                <LeadCells emp={emp} index={idx} checked={checked} onToggle={() => toggleCheck(emp.id)} shift={calShift} late={calLate} alert={policyAlert}
                                    rowBg={checked ? '#fffbeb' : policyAlert ? '#fff5f5' : undefined} />

                                {generateDays().map(d => {

                                    const status = getDayStatus(emp, d);

                                    const dp = getDayPunch(emp, d);

                                    // Future days

                                    if (!status) return (

                                        <td key={d} style={{ textAlign: 'center', padding: '3px 2px' }}>
                                            <div style={{ width: '30px', height: '30px', margin: '0 auto', borderRadius: '6px', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>

                                                <span style={{ color: '#cbd5e1', fontSize: '8px', fontWeight: 500 }}>·</span>

                                            </div>

                                        </td>

                                    );

                                    const cellCfg = {

                                        P:       { bg: 'transparent', color: '#107c10', label: 'P',   dot: false },

                                        LT:      { bg: '#fff4e5', color: '#bc4b09', label: 'LT',  dot: false },

                                        L:       { bg: '#fdf6e3', color: '#8a5300', label: 'L',   dot: false },

                                        WO:      { bg: '#f5f5f5', color: '#9e9e9e', label: 'WO',  dot: false },

                                        A:       { bg: '#fdf3f4', color: '#c50f1f', label: 'A',   dot: false },

                                        MISSING: { bg: '#fdf3f4', color: '#c50f1f', label: 'MIS', dot: true  },

                                        HD:      { bg: '#ede9fe', color: '#6d28d9', label: 'HD',  dot: false },

                                        H:       { bg: '#fdf4ff', color: '#7e22ce', label: 'H',   dot: false },

                                    };

                                    const cfg = cellCfg[status] || cellCfg.P;

                                    const clickable = status === 'A' || status === 'LT' || status === 'MISSING';

                                    const tooltipMap = { P: 'Present', LT: 'Late', L: 'Leave', WO: 'Week Off', A: 'Absent', MISSING: 'Missing Punch', HD: 'Half Day', H: 'Holiday' };

                                    return (

                                        <td key={d} style={{ textAlign: 'center', padding: '3px 2px' }}

                                            title={tooltipMap[status] || status}>
                                            <div

                                                onClick={() => clickable && setPunchDrawer({

                                                    ...emp,

                                                    type: status === 'LT' ? 'Late Mark Ticket' : 'Missing Punch',

                                                    date: `${d} ${formatMonth(currentDate)}`,

                                                    p_in:  status === 'LT' ? dp.pIn : status === 'MISSING' ? dp.pIn : '',

                                                    p_out: status === 'LT' ? dp.pOut : '',

                                                })}

                                                style={{

                                                    width: '30px', height: '30px', margin: '0 auto',

                                                    borderRadius: '4px', background: cfg.bg,

                                                    display: 'flex', alignItems: 'center', justifyContent: 'center',

                                                    position: 'relative',

                                                    cursor: clickable ? 'pointer' : 'default',

                                                    transition: 'filter 0.15s',

                                                }}

                                                onMouseEnter={e => { if (clickable) e.currentTarget.style.filter = 'brightness(0.9)'; }}

                                                onMouseLeave={e => { e.currentTarget.style.filter = ''; }}

                                            >

                                                {cfg.dot && (

                                                    <span style={{

                                                        position: 'absolute', top: '3px', right: '3px',

                                                        width: '6px', height: '6px', borderRadius: '50%',

                                                        background: cfg.color, display: 'block'

                                                    }} />

                                                )}

                                                <span style={{ color: cfg.color, fontWeight: 500, fontSize: status === 'WO' ? '8px' : '11px' }}>

                                                    {cfg.label}

                                                </span>

                                            </div>

                                        </td>

                                    );

                                })}

                                {/* Summary P / A / L */}

                                <td style={{ textAlign: 'center', color: '#16a34a', fontWeight: 500, fontSize: '12px', borderLeft: '2px solid #f1f5f9', padding: '8px 4px' }}>{s.P}</td>

                                <td style={{ textAlign: 'center', color: s.A > 0 ? '#ef4444' : '#94a3b8', fontWeight: 500, fontSize: '12px', padding: '8px 4px' }}>{s.A}</td>

                                <td style={{ textAlign: 'center', color: s.L > 0 ? '#d97706' : '#94a3b8', fontWeight: 500, fontSize: '12px', padding: '8px 4px' }}>{s.L}</td>

                                {/* Attendance % */}

                                <td style={{ textAlign: 'center', padding: '8px 4px' }}>
                                    <span style={{ background: pctBg, color: pctColor, borderRadius: '50px', padding: '3px 8px', fontSize: '10px', fontWeight: 500 }}>{attPct}%</span>

                                </td>

                            </tr>

                        );

                    })}

                </tbody>

                <tfoot>

                    <tr style={{ background: '#f8fafc', borderTop: '2px solid #e2e8f0' }}>
                        <td colSpan={3} style={{ padding: '8px 10px', fontSize: '11px', color: '#475569', fontWeight: 500, position: 'sticky', left: 0, background: '#f8fafc', zIndex: 1 }}>
                            Daily totals

                        </td>

                        {generateDays().map(d => {

                            const dayStatuses = filtered.map(e => getDayStatus(e, d));

                            const pCount = dayStatuses.filter(s => s === 'P' || s === 'LT').length;

                            const aCount = dayStatuses.filter(s => s === 'A').length;

                            const dateObj = new Date(currentDate.getFullYear(), currentDate.getMonth(), d); const isWO = dateObj.getDay() === 0;

                            return (

                                <td key={d} style={{ textAlign: 'center', padding: '6px 2px', fontSize: '10px', fontWeight: 500 }}>
                                    {isWO

                                        ? <span style={{ color: '#94a3b8', fontSize: '8px' }}>WO</span>

                                        : aCount > 0

                                            ? <span style={{ color: '#ef4444' }}>{pCount}/{filtered.length}</span>

                                            : <span style={{ color: '#16a34a' }}>{pCount}/{filtered.length}</span>

                                    }

                                </td>

                            );

                        })}

                        <td colSpan={4} />
                    </tr>

                </tfoot>

            </table>

        </div>
    );
}
