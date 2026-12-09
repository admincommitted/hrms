// "attendance" tab of EmployeePortal.
// Split out of EmployeePortal.jsx so no single file grows too large. Behaviour is unchanged.
import { useEmployeePortal } from '../context';
import { cn } from '@/lib/utils';

export default function AttendanceTab() {
    const {
        attendanceMonth,
        attendanceMonthlyData,
        correctionTickets,
        setAttendanceMonth,
        setSelectedAttendanceDate,
    } = useEmployeePortal();

    return (
        <div className="tw:flex tw:flex-col tw:gap-[20px]">
            <div className="tw:grid tw:grid-cols-[repeat(5,1fr)] tw:gap-[16px]">
                {[{ label: 'Total Present', val: (attendanceMonthlyData?.summary?.['Present'] || 0) + ' Days' }, { label: 'Absent', val: (attendanceMonthlyData?.summary?.['Absent'] || 0) + ' Days' }, { label: 'Leaves', val: (attendanceMonthlyData?.summary?.['Leave'] || 0) }, { label: 'Late Marks', val: (attendanceMonthlyData?.summary?.['Late'] || 0) }, { label: 'Total Hours', val: '-' }].map((kpi, i) => (
                    <div key={i} className="tw:p-[16px] tw:bg-white tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:flex tw:flex-col tw:justify-center tw:border tw:border-solid tw:border-[#e2e8f0]">
                        <div className="tw:mb-[4px] tw:text-[11px] tw:font-medium tw:text-[#64748b]">{kpi.label}</div>
                        <div className="tw:text-[20px] tw:font-medium tw:text-[#0f172a]">{kpi.val}</div>
                    </div>
                ))}
            </div>

            <div className="tw:p-[16px] tw:bg-white tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:border tw:border-solid tw:border-[#e2e8f0]">
                <div className="tw:mb-[16px] tw:flex tw:justify-between tw:items-center">
                    <h3 className="tw:m-0 tw:text-[13px] tw:font-medium tw:text-[#1e293b] tw:tracking-[0.5px]">Month View</h3>
                    <input type="month" className="tw:py-[8px] tw:px-[12px] tw:w-full tw:rounded-[4px] tw:text-[12px] tw:text-[#334155] tw:box-border tw:[outline:none] tw:border tw:border-solid tw:border-[#cbd5e1] tw:focus:[border-color:var(--primary-color-start,#3b82f6)]" value={attendanceMonth} onChange={e => setAttendanceMonth(e.target.value)} />
                </div>
                <div className="tw:grid tw:grid-cols-[repeat(7,1fr)] tw:gap-[8px]">
                    {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(d => (
                        <div key={d} className="tw:py-[8px] tw:px-0 tw:text-center tw:text-[11px] tw:font-medium tw:text-[#64748b]">{d}</div>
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
                                <div key={day} onClick={() => { if (dateObj <= new Date()) setSelectedAttendanceDate(fullDateStr); }} className={cn('tw:p-[8px] tw:h-[90px] tw:rounded-[6px] tw:flex tw:flex-col tw:[transition:border-color_0.2s,box-shadow_0.2s] tw:relative tw:border tw:border-solid tw:border-[#e2e8f0]', stat === 'Off' ? 'tw:bg-[#f8fafc]' : 'tw:bg-white', dateObj <= new Date() ? 'tw:cursor-pointer tw:hover:border-[#db2777] tw:hover:[box-shadow:0_2px_8px_rgba(0,0,0,0.05)]' : 'tw:cursor-default')}>
                                    <div className={cn('tw:mb-[4px] tw:text-[11px] tw:font-medium tw:flex tw:justify-between', stat === 'Off' ? 'tw:text-[#94a3b8]' : 'tw:text-[#334155]')}>
                                        {day}
                                        {ticketStatus === 'Resolved' && <span className="tw:text-[#16a34a] tw:text-[9px]">✓ RESOLVED</span>}
                                        {ticketStatus === 'Pending' && <span className="tw:text-[#d97706] tw:text-[9px]">⏳ PENDING</span>}
                                    </div>
                                    <div className="tw:flex-1">
                                        {stat === 'Future' ? <div className="tw:h-full"></div> : 
                                         stat === 'Off' ? <div className="tw:h-full tw:flex tw:items-center tw:justify-center tw:text-[#94a3b8] tw:text-[10px] tw:font-medium">WEEKLY OFF</div> : 
                                         stat === 'Leave' ? <div className="tw:h-full tw:flex tw:items-center tw:justify-center"><span className="tw:py-[4px] tw:px-[8px] tw:bg-[#fce7f3] tw:text-[#be185d] tw:rounded-[4px] tw:text-[10px] tw:font-medium">ON LEAVE</span></div> : 
                                         (
                                            <div className="tw:flex tw:flex-col tw:h-full tw:justify-between">
                                                <div className="tw:flex tw:justify-end tw:h-[16px]">
                                                    {stat === 'Late' && <span className="tw:py-[2px] tw:px-[6px] tw:bg-[#ea580c] tw:text-white tw:text-[9px] tw:font-medium tw:rounded-[4px]">LATE</span>}
                                                    {stat === 'Absent' && <span className="tw:py-[2px] tw:px-[6px] tw:bg-[#ef4444] tw:text-white tw:text-[9px] tw:font-medium tw:rounded-[4px]">ABSENT</span>}
                                                </div>
                                                <div className="tw:grid tw:grid-cols-[auto_1fr] tw:gap-[4px] tw:text-[9px] tw:text-[#64748b] tw:font-medium">
                                                    <div>IN</div><div className="tw:text-[#0f172a] tw:text-right">{inTime}</div>
                                                    <div>OUT</div><div className="tw:text-[#0f172a] tw:text-right">{outTime}</div>
                                                    <div>HRS</div><div className="tw:text-[#dc2626] tw:text-right">{totalHours}</div>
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
            <div className="tw:p-[16px] tw:bg-white tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:border tw:border-solid tw:border-[#e2e8f0]">
                <h3 className="tw:mx-0 tw:mt-0 tw:mb-[20px] tw:text-[13px] tw:font-medium tw:text-[#1e293b] tw:tracking-[0.5px]">Monthly Attendance Log</h3>
                <table className="tw:w-full tw:[border-collapse:collapse]">
                    <thead>
                        <tr><th className="tw:text-left tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">Date</th><th className="tw:text-left tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">In Time</th><th className="tw:text-left tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">Out Time</th><th className="tw:text-left tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">Working Hours</th><th className="tw:text-left tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">Status</th></tr>
                    </thead>
                    <tbody>
                        {(!attendanceMonthlyData?.records || attendanceMonthlyData.records.length === 0) ? (
                            <tr><td colSpan="5" className="tw:text-[#334155] tw:text-center tw:[border-bottom:1px_solid_#f1f5f9]">No attendance records for this month</td></tr>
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
                                <tr key={i} className="tw:[border-bottom:1px_solid_#f1f5f9]">
                                    <td className="tw:font-medium tw:text-[#334155] tw:[border-bottom:1px_solid_#f1f5f9]">{new Date(row.att_date).toLocaleDateString('en-IN', {weekday: 'short', day: '2-digit', month: 'short'}).toUpperCase()}</td>
                                    <td className="tw:text-[#64748b] tw:[border-bottom:1px_solid_#f1f5f9]">{inTime}</td>
                                    <td className="tw:text-[#64748b] tw:[border-bottom:1px_solid_#f1f5f9]">{outTime}</td>
                                    <td className="tw:text-[#64748b] tw:[border-bottom:1px_solid_#f1f5f9]">{totalHours}</td>
                                    <td className="tw:text-[#334155] tw:[border-bottom:1px_solid_#f1f5f9]"><span className="tw:py-[4px] tw:px-[10px] tw:rounded-[12px] tw:text-[10px] tw:font-medium" style={{ background: statBg, color: statColor }}>{statText.toUpperCase()}</span></td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
