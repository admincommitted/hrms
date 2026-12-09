// "MONTHLY SUMMARY (PAYROLL)" tab of AttendanceTab.
// Split out of AttendanceTab.jsx so no single file grows too large. Behaviour is unchanged.
import { calcOT, minutesToHM } from '../shared';
import { LeadHead, LeadCells } from '../LeadCells';
import { useAttendance } from '../context';

export default function MonthlySummaryPayrollTab() {
    const {
        filtered,
        generateDays,
        getDayPunch,
        getEmpMonthSummary,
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
                        {['Total days','Present','Absent','Leaves','Week offs','Late marks','Overtime','Attendance %','Leave balance','Paid days'].map((h, i) => (

                            <th key={i} style={{ padding: '12px', fontSize: '11px', fontWeight: 500, whiteSpace: 'nowrap' }}>{h}</th>

                        ))}

                    </tr>

                </thead>

                <tbody>
                    {filtered.map((emp, idx) => {

                        const s = getEmpMonthSummary(emp);

                        const cl = emp.id === 'EMP-045' ? 2 : 3;

                        const sl = emp.id === 'EMP-001' ? 1 : 4;

                        const pl = 8;

                        return (

                            <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}

                                onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}

                                onMouseLeave={e => e.currentTarget.style.background = ''}>

                                <LeadCells emp={emp} index={idx} checked={!!checkedRows[emp.id]} onToggle={() => toggleCheck(emp.id)} />

                                <td style={{ padding: '12px', fontWeight: 500 }}>30</td>

                                <td style={{ padding: '12px', color: '#16a34a', fontWeight: 500, fontSize: '15px' }}>{s.P}</td>

                                <td style={{ padding: '12px', fontWeight: 500 }}>
                                    {s.A > 0 ? <span style={{ color: '#ef4444' }}>{s.A}</span> : <span style={{ color: '#94a3b8' }}>0</span>}

                                </td>

                                <td style={{ padding: '12px', color: '#d97706', fontWeight: 500 }}>{s.L}</td>

                                <td style={{ padding: '12px', color: '#64748b', fontWeight: 500 }}>{s.WO}</td>

                                <td style={{ padding: '12px' }}>
                                    {s.LT > 0

                                        ? <span style={{ background: '#fff7ed', color: '#c2410c', border: '1px solid #fed7aa', borderRadius: '50px', padding: '3px 10px', fontSize: '11px', fontWeight: 500 }}>{s.LT} !</span>

                                        : <span style={{ color: '#94a3b8' }}>0</span>}

                                </td>

                                <td style={{ padding: '12px', color: '#10b981', fontWeight: 500 }}>
                                    {(() => {

                                         const totalOTMins = generateDays().reduce((acc, d) => {

                                             if ([7,14,21,28].includes(d)) return acc;

                                             const dp2 = getDayPunch(emp, d);

                                             return acc + calcOT(dp2.pIn, dp2.pOut);

                                         }, 0);

                                         return totalOTMins > 0

                                             ? <span style={{ color: '#10b981', fontWeight: 500 }}>{minutesToHM(totalOTMins)}</span>

                                             : <span style={{ color: '#94a3b8' }}>·</span>;

                                     })()}

                                </td>

                                {/* Leave Balances */}

                                <td style={{ padding: '12px' }}>
                                     {(() => {

                                         const pct = Math.round((s.P / Math.max(1, s.P + s.A)) * 100);

                                         const clr = pct >= 95 ? '#16a34a' : pct >= 85 ? '#d97706' : '#ef4444';

                                         const bg2 = pct >= 95 ? '#f0fdf4' : pct >= 85 ? '#fffbeb' : '#fff1f2';

                                         return <span style={{ background: bg2, color: clr, borderRadius: '50px', padding: '4px 12px', fontSize: '12px', fontWeight: 500 }}>{pct}%</span>;

                                     })()}

                                 </td>

                                 <td style={{ padding: '12px' }}>
                                     <div style={{ display: 'flex', gap: '4px' }}>

                                         <span style={{ background: '#dbeafe', color: '#1d4ed8', borderRadius: '50px', padding: '2px 8px', fontSize: '10px', fontWeight: 500 }}>{cl}CL</span>

                                         <span style={{ background: '#fce7f3', color: '#9d174d', borderRadius: '50px', padding: '2px 8px', fontSize: '10px', fontWeight: 500 }}>{sl}SL</span>

                                         <span style={{ background: '#dcfce7', color: '#166534', borderRadius: '50px', padding: '2px 8px', fontSize: '10px', fontWeight: 500 }}>{pl}EL</span>

                                     </div>

                                 </td>

                                <td style={{ padding: '12px', background: '#f0fdf4' }}>
                                    <span style={{ color: '#16a34a', fontWeight: 500, fontSize: '16px' }}>{s.paid}</span>

                                    <span style={{ color: '#94a3b8', fontSize: '10px' }}>/30</span>

                                </td>

                            </tr>

                        );

                    })}

                </tbody>

                <tfoot>

                    <tr style={{ background: '#f8fafc', borderTop: '2px solid #e2e8f0', fontWeight: 500 }}>
                        <td colSpan={3} className="att-lead-foot" style={{ padding: '10px 12px', fontSize: '11px', color: '#475569' }}>Month totals</td>

                        <td style={{ padding: '10px 12px', color: '#16a34a', fontSize: '12px' }}>
                            {filtered.reduce((s, e) => s + getEmpMonthSummary(e).P, 0)}

                        </td>

                        <td style={{ padding: '10px 12px', color: '#ef4444', fontSize: '12px' }}>
                            {filtered.reduce((s, e) => s + getEmpMonthSummary(e).A, 0)}

                        </td>

                        <td colSpan={8} />
                    </tr>

                </tfoot>

            </table>

        </div>
    );
}
