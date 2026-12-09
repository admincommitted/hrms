// "DAILY VIEW" tab of AttendanceTab.
// Split out of AttendanceTab.jsx so no single file grows too large. Behaviour is unchanged.
import { Clock, MapPin } from 'lucide-react';
import { LeadHead, LeadCells } from '../LeadCells';
import { SHIFT_END, SHIFT_HOURS, SHIFT_START, StatusBadge, calcOT, calcWorkedMins, isLate, minutesToHM } from '../shared';
import { useAttendance } from '../context';

export default function DailyViewTab() {
    const {
        absent,
        currentDate,
        filtered,
        formatDate,
        lateCount,
        present,
        setPunchDrawer,
        checkedRows,
        toggleAll,
        toggleCheck,
    } = useAttendance();

    return (
        <div style={{ overflowX: 'auto' }}>

            <table style={{ borderCollapse: 'collapse', fontSize: '12px', width: '100%' }}>

                <thead>
                    <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0', color: '#475569', textAlign: 'left' }}>
                        <LeadHead allChecked={filtered.length > 0 && filtered.every(x => checkedRows[x.id])} onToggleAll={toggleAll} />

                        <th style={{ padding: '12px', fontSize: '11px' }}>Punch in</th>

                        <th style={{ padding: '12px', fontSize: '11px' }}>Punch out</th>

                        <th style={{ padding: '12px', fontSize: '11px' }}>Worked hrs</th>

                        <th style={{ padding: '12px', fontSize: '11px' }}>Overtime</th>

                        <th style={{ padding: '12px', fontSize: '11px' }}>Status</th>

                    </tr>

                </thead>

                <tbody>
                    {filtered.map((emp, idx) => {

                        const late   = isLate(emp.p_in);

                        const worked = calcWorkedMins(emp.p_in, emp.p_out);

                        const ot     = calcOT(emp.p_in, emp.p_out);

                        return (

                            <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}

                                onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}

                                onMouseLeave={e => e.currentTarget.style.background = ''}>

                                <LeadCells emp={emp} index={idx} checked={!!checkedRows[emp.id]} onToggle={() => toggleCheck(emp.id)} />

                                <td style={{ padding: '12px' }}>
                                    {emp.p_in && emp.p_in !== '-- : --' ? (
                                        <span className="att-punch"><b className={late ? 'late' : ''}>{emp.p_in}</b>{late && <small>Late</small>}</span>
                                    ) : <span className="att-none">—</span>}
                                </td>
                                <td style={{ padding: '12px' }}>
                                    {emp.p_out && emp.p_out !== '-- : --' ? (
                                        <span className="att-punch"><b>{emp.p_out}</b></span>
                                    ) : (
                                        <button type="button" className="att-link" onClick={() => setPunchDrawer({ ...emp, date: formatDate(currentDate) })}>
                                            Add punch out
                                        </button>
                                    )}

                                </td>

                                <td style={{ padding: '12px' }}>
                                    {worked != null ? (

                                        <span style={{ fontWeight: 500, color: worked >= SHIFT_HOURS * 60 ? '#16a34a' : '#ef4444', fontSize: '13px' }}>

                                            {minutesToHM(worked)}

                                        </span>

                                    ) : <span style={{ color: '#cbd5e1' }}>·</span>}

                                </td>

                                <td style={{ padding: '12px' }}>
                                    {ot > 0

                                        ? <span style={{ background: '#d1fae5', color: '#065f46', borderRadius: '50px', padding: '5px 12px', fontSize: '11px', fontWeight: 500 }}>+{minutesToHM(ot)}</span>

                                        : <span style={{ color: '#cbd5e1' }}>·</span>}

                                </td>

                                <td style={{ padding: '12px' }}>
                                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>

                                        <StatusBadge code={emp.p_in && emp.p_in !== '-- : --' ? 'P' : 'A'} />

                                        {late && <StatusBadge code="LT" />}

                                        {ot > 0 && <StatusBadge code="OT" />}

                                    </div>

                                </td>

                            </tr>

                        );

                    })}

                </tbody>

                <tfoot>

                    <tr style={{ background: '#f8fafc', borderTop: '2px solid #e2e8f0' }}>
                        <td colSpan={5} style={{ padding: '10px 12px', fontSize: '11px', fontWeight: 500, color: '#475569' }}>
                            Summary: {present} Present &nbsp;|&nbsp; {absent} Absent &nbsp;|&nbsp; {lateCount} Late

                        </td>

                        <td colSpan={3} style={{ padding: '10px 12px', fontSize: '11px', fontWeight: 500, color: '#16a34a' }}>
                            Avg Work Hrs: {minutesToHM(Math.round(filtered.reduce((sum, e) => sum + (calcWorkedMins(e.p_in, e.p_out) || 0), 0) / Math.max(present, 1)))}

                        </td>

                    </tr>

                </tfoot>

            </table>

        </div>
    );
}
