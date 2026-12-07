// "attendance" tab of EmployeePortal.
// Split out of EmployeePortal.jsx so no single file grows too large. Behaviour is unchanged.
import { useEmployeePortal } from '../context';

export default function AttendanceTab() {
    const {
        T,
        attendanceMonth,
        attendanceMonthlyData,
        correctionTickets,
        setAttendanceMonth,
        setSelectedAttendanceDate,
    } = useEmployeePortal();

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '16px' }}>
                {[{ label: 'Total Present', val: (attendanceMonthlyData?.summary?.['Present'] || 0) + ' Days' }, { label: 'Absent', val: (attendanceMonthlyData?.summary?.['Absent'] || 0) + ' Days' }, { label: 'Leaves', val: (attendanceMonthlyData?.summary?.['Leave'] || 0) }, { label: 'Late Marks', val: (attendanceMonthlyData?.summary?.['Late'] || 0) }, { label: 'Total Hours', val: '-' }].map((kpi, i) => (
                    <div key={i} style={{...T.card, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
                        <div style={{ fontSize: '11px', fontWeight: '500', color: T.textLight, textTransform: 'uppercase', marginBottom: '4px' }}>{kpi.label}</div>
                        <div style={{ fontSize: '20px', fontWeight: '500', color: '#0f172a' }}>{kpi.val}</div>
                    </div>
                ))}
            </div>

            <div style={T.card}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <h3 style={{...T.header, margin: 0}}>Month View</h3>
                    <input type="month" style={T.input} value={attendanceMonth} onChange={e => setAttendanceMonth(e.target.value)} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px' }}>
                    {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(d => (
                        <div key={d} style={{ textAlign: 'center', fontSize: '11px', fontWeight: 500, color: T.textLight, padding: '8px 0' }}>{d}</div>
                    ))}
                    {(() => {
                        const [attYear, attMonth] = attendanceMonth.split('-').map(Number);
                        const daysInMonth = new Date(attYear, attMonth, 0).getDate();
                        const firstDay = new Date(attYear, attMonth - 1, 1).getDay();

                        const blanks = Array.from({ length: firstDay });
                        const days = Array.from({ length: daysInMonth }).map((_, i) => {
                            const day = i + 1;
                            const fullDateStr = `${attYear}-${String(attMonth).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                            const dateObj = new Date(attYear, attMonth - 1, day);
                            const isWeekend = dateObj.getDay() === 0 || dateObj.getDay() === 6;

                            const record = attendanceMonthlyData?.records?.find(r => r.att_date.startsWith(fullDateStr));

                            let stat = isWeekend ? 'Off' : (dateObj > new Date() ? 'Future' : 'Absent');
                            let inTime = '--:--';
                            let outTime = '--:--';
                            let totalHours = '--';

                            if (record) {
                                stat = record.day_status;
                                if (record.in_time) {
                                    const [h, m] = record.in_time.split(':');
                                    inTime = new Date(attYear, attMonth - 1, day, h, m).toLocaleTimeString('en-IN', {hour: '2-digit', minute:'2-digit', hour12:true});
                                }
                                if (record.out_time) {
                                    const [h, m] = record.out_time.split(':');
                                    outTime = new Date(attYear, attMonth - 1, day, h, m).toLocaleTimeString('en-IN', {hour: '2-digit', minute:'2-digit', hour12:true});
                                }
                                if (record.working_hours) {
                                    const hrs = Math.floor(record.working_hours);
                                    const mins = Math.round((record.working_hours - hrs) * 60);
                                    totalHours = `${hrs}h ${mins}m`;
                                }
                            }

                            const ticketStatus = correctionTickets[fullDateStr];

                            return (
                                <div key={day} onClick={() => { if (dateObj <= new Date()) setSelectedAttendanceDate(fullDateStr); }} style={{ height: '90px', background: stat === 'Off' ? '#f8fafc' : '#fff', border: '1px solid #e2e8f0', borderRadius: '6px', padding: '8px', display: 'flex', flexDirection: 'column', cursor: dateObj <= new Date() ? 'pointer' : 'default', transition: 'border-color 0.2s, box-shadow 0.2s', position: 'relative' }} onMouseEnter={e => { if (dateObj <= new Date()) { e.currentTarget.style.borderColor = T.primary; e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.05)'; } }} onMouseLeave={e => { if (dateObj <= new Date()) { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.boxShadow = 'none'; } }}>
                                    <div style={{ fontSize: '11px', fontWeight: 500, color: stat === 'Off' ? '#94a3b8' : '#334155', marginBottom: '4px', display: 'flex', justifyContent: 'space-between' }}>
                                        {day}
                                        {ticketStatus === 'Resolved' && <span style={{ color: '#16a34a', fontSize: '9px' }}>✓ RESOLVED</span>}
                                        {ticketStatus === 'Pending' && <span style={{ color: '#d97706', fontSize: '9px' }}>⏳ PENDING</span>}
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        {stat === 'Future' ? <div style={{ height: '100%' }}></div> : 
                                         stat === 'Off' ? <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: '10px', fontWeight: 500 }}>WEEKLY OFF</div> : 
                                         stat === 'Leave' ? <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><span style={{ background: '#fce7f3', color: '#be185d', padding: '4px 8px', borderRadius: '4px', fontSize: '10px', fontWeight: 500 }}>ON LEAVE</span></div> : 
                                         (
                                            <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
                                                <div style={{ display: 'flex', justifyContent: 'flex-end', height: '16px' }}>
                                                    {stat === 'Late' && <span style={{ background: '#ea580c', color: '#fff', fontSize: '9px', fontWeight: 500, padding: '2px 6px', borderRadius: '4px' }}>LATE</span>}
                                                    {stat === 'Absent' && <span style={{ background: '#ef4444', color: '#fff', fontSize: '9px', fontWeight: 500, padding: '2px 6px', borderRadius: '4px' }}>ABSENT</span>}
                                                </div>
                                                <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '4px', fontSize: '9px', color: '#64748b', fontWeight: '500' }}>
                                                    <div>IN</div><div style={{ color: '#0f172a', textAlign: 'right' }}>{inTime}</div>
                                                    <div>OUT</div><div style={{ color: '#0f172a', textAlign: 'right' }}>{outTime}</div>
                                                    <div>HRS</div><div style={{ color: '#dc2626', textAlign: 'right' }}>{totalHours}</div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        });

                        return [...blanks.map((_, i) => <div key={`b${i}`} />), ...days];
                    })()}
                </div>
            </div>

            {/* Monthly Attendance Log Table */}
            <div style={T.card}>
                <h3 style={{...T.header, margin: '0 0 20px 0'}}>Monthly Attendance Log</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr><th style={T.th}>Date</th><th style={T.th}>In Time</th><th style={T.th}>Out Time</th><th style={T.th}>Working Hours</th><th style={T.th}>Status</th></tr>
                    </thead>
                    <tbody>
                        {(!attendanceMonthlyData?.records || attendanceMonthlyData.records.length === 0) ? (
                            <tr><td colSpan="5" style={{...T.td, textAlign: 'center'}}>No attendance records for this month</td></tr>
                        ) : [...attendanceMonthlyData.records].sort((a,b) => new Date(b.att_date) - new Date(a.att_date)).map((row, i) => {
                            let stat = row.day_status;
                            let statColor = stat === 'Present' ? '#166534' : stat === 'Late' ? '#92400e' : '#991b1b';
                            let statBg = stat === 'Present' ? '#dcfce7' : stat === 'Late' ? '#fef3c7' : '#fee2e2';
                            let statText = stat === 'Leave' ? 'On Leave' : (stat || '-');
                            // TIME columns can arrive as 'HH:MM[:SS]' text or as a Date (mssql); read both
                            const hm = (v) => typeof v === 'string' ? v.split(':') : (v ? new Date(v).toISOString().substr(11, 5).split(':') : null);

                            let inTime = '-';
                            if (row.in_time) {
                                const [h, m] = hm(row.in_time);
                                inTime = new Date(2000, 0, 1, h, m).toLocaleTimeString('en-IN', {hour: '2-digit', minute:'2-digit', hour12:true});
                            }

                            let outTime = '-';
                            if (row.out_time) {
                                const [h, m] = hm(row.out_time);
                                outTime = new Date(2000, 0, 1, h, m).toLocaleTimeString('en-IN', {hour: '2-digit', minute:'2-digit', hour12:true});
                            }

                            let totalHours = '-';
                            if (row.working_hours) {
                                const hrs = Math.floor(row.working_hours);
                                const mins = Math.round((row.working_hours - hrs) * 60);
                                totalHours = `${hrs}h ${mins}m`;
                            }

                            return (
                                <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                    <td style={{...T.td, fontWeight: '500', color: '#334155'}}>{new Date(row.att_date).toLocaleDateString('en-IN', {weekday: 'short', day: '2-digit', month: 'short'}).toUpperCase()}</td>
                                    <td style={{...T.td, color: '#64748b'}}>{inTime}</td>
                                    <td style={{...T.td, color: '#64748b'}}>{outTime}</td>
                                    <td style={{...T.td, color: '#64748b'}}>{totalHours}</td>
                                    <td style={T.td}><span style={{ padding: '4px 10px', borderRadius: '12px', fontSize: '10px', fontWeight: 500, background: statBg, color: statColor }}>{statText.toUpperCase()}</span></td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
