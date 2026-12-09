// "dashboard" tab of EmployeePortal.
// Split out of EmployeePortal.jsx so no single file grows too large. Behaviour is unchanged.
import { Clock } from 'lucide-react';
import { useEmployeePortal } from '../context';
import ProgressBar from '../parts/ProgressBar';
import { cn } from '@/lib/utils';

export default function DashboardTab() {
    const {
        attendanceLog,
        dashboardAnnouncements,
        dashboardData,
        dashboardNotifications,
        handlePunch,
        isPunchedIn,
        leaveBalances,
        myTeam,
        pendingLeaves,
        setActiveTab,
    } = useEmployeePortal();

    return (
        <div className="tw:pb-[20px] tw:flex tw:flex-col tw:gap-[20px]">

            {/* Urgent HR Document Alert */}
            {dashboardNotifications && dashboardNotifications.length > 0 && dashboardNotifications.filter(n => n.priority === 'HIGH' || n.type === 'DOCUMENT').slice(0,1).map(n => (
                <div key={n.id} className="tw:mb-[16px] tw:py-[12px] tw:px-[20px] tw:bg-[#fef2f2] tw:rounded-[8px] tw:flex tw:justify-between tw:items-center tw:border tw:border-solid tw:border-[#fecaca]">
                    <div className="tw:text-[11px] tw:font-medium tw:text-[#dc2626]">
                        ⚠ {n.title || 'ACTION REQUIRED'}
                        <div className="tw:mt-[2px] tw:text-[11px] tw:font-medium tw:text-[#7f1d1d]">{n.message}</div>
                    </div>
                    <button className="tw:py-[8px] tw:px-[16px] tw:bg-[#dc2626] tw:text-white tw:rounded-[6px] tw:text-[11px] tw:font-medium tw:cursor-pointer tw:[border:none]">REVIEW</button>
                </div>
            ))}

            {/* Announcement Banner */}
            {dashboardAnnouncements && dashboardAnnouncements.slice(0,1).map(ann => (
                <div key={ann.id || ann.ann_id} className="tw:mb-[16px] tw:py-[12px] tw:px-[20px] tw:bg-[#f0fdf4] tw:rounded-[8px] tw:flex tw:justify-between tw:items-center tw:border tw:border-solid tw:border-[#bbf7d0]">
                    <div>
                        <div className="tw:mb-[4px] tw:text-[11px] tw:font-medium tw:text-[#16a34a]">📢 COMPANY ANNOUNCEMENT</div>
                        <div className="tw:text-[11px] tw:text-[#166534]">{ann.body || ann.content || ann.message}</div>
                    </div>
                    <span className="tw:text-[10px] tw:text-[#86efac] tw:font-medium">JUST NOW</span>
                </div>
            ))}

            {/* KPI Row */}
            <div className="tw:grid tw:grid-cols-[repeat(4,1fr)] tw:gap-[16px]">
                <div className="tw:p-[16px] tw:bg-white tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:border tw:border-solid tw:border-[#e2e8f0]">
                    <div className="tw:mb-[8px] tw:text-[11px] tw:font-medium tw:text-[#64748b]">Available CL</div>
                    <div className="tw:text-[24px] tw:font-medium tw:text-[#0f172a]">{leaveBalances.find(l => l.leave_type === 'CL' || l.leave_type_name === 'Casual Leave')?.balance_days || 0}</div>
                    <div className="tw:mt-[4px] tw:text-[11px] tw:text-[#94a3b8] tw:font-medium">OUT OF {leaveBalances.find(l => l.leave_type === 'CL' || l.leave_type_name === 'Casual Leave')?.total_days || 0}</div>
                </div>
                <div className="tw:p-[16px] tw:bg-white tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:border tw:border-solid tw:border-[#e2e8f0]">
                    <div className="tw:mb-[8px] tw:text-[11px] tw:font-medium tw:text-[#64748b]">Available SL</div>
                    <div className="tw:text-[24px] tw:font-medium tw:text-[#0f172a]">{leaveBalances.find(l => l.leave_type === 'SL' || l.leave_type_name === 'Sick Leave')?.balance_days || 0}</div>
                    <div className="tw:mt-[4px] tw:text-[11px] tw:text-[#94a3b8] tw:font-medium">OUT OF {leaveBalances.find(l => l.leave_type === 'SL' || l.leave_type_name === 'Sick Leave')?.total_days || 0}</div>
                </div>
                <div className="tw:p-[16px] tw:bg-white tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:border tw:border-solid tw:border-[#e2e8f0]">
                    <div className="tw:mb-[8px] tw:text-[11px] tw:font-medium tw:text-[#64748b]">Team Pending Leaves</div>
                    <div className="tw:text-[24px] tw:font-medium tw:text-[#0f172a]">{typeof pendingLeaves !== 'undefined' ? pendingLeaves.length : 0}</div>
                    <div className="tw:mt-[4px] tw:text-[11px] tw:text-[#94a3b8] tw:font-medium">AWAITING ACTION</div>
                </div>
                <div className="tw:p-[16px] tw:bg-white tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:border tw:border-solid tw:border-[#e2e8f0]">
                    <div className="tw:mb-[8px] tw:text-[11px] tw:font-medium tw:text-[#64748b]">Next Holiday</div>
                    {dashboardData?.next_holiday ? (<><div className="tw:text-[28px] tw:font-medium tw:text-[#0f172a]">
                                {new Date(dashboardData.next_holiday.holiday_date).toLocaleDateString('en-IN', {day:'2-digit', month:'short'}).toUpperCase()}
                            </div>
                            <div className="tw:text-[11px] tw:text-[#64748b] tw:font-medium">{dashboardData.next_holiday.holiday_name}</div>
                        </>) : (
                        <div className="tw:text-[13px] tw:text-[#94a3b8]">No upcoming holidays</div>
                    )}
                </div>
            </div>

            {/* 3-Column Grid */}
            <div className="tw:grid tw:grid-cols-[repeat(3,1fr)] tw:gap-[20px]">

                {/* Column 1 */}
                <div className="tw:flex tw:flex-col tw:gap-[20px]">
                    {/* Web Clock */}
                    <div className="tw:p-[24px] tw:bg-white tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:flex tw:flex-col tw:border tw:border-solid tw:border-[#e2e8f0]">
                        <div className="tw:mb-[16px] tw:flex tw:justify-between tw:items-center">
                            <div className="tw:text-[12px] tw:font-medium tw:text-[#0f172a]">Web Clock</div>
                            <div className="tw:py-[4px] tw:px-[8px] tw:text-[11px] tw:bg-[#fce7f3] tw:text-[#db2777] tw:rounded-[4px] tw:font-medium">10:00 AM - 07:00 PM</div>
                        </div>
                        <div className="tw:mb-[4px] tw:flex tw:items-baseline tw:gap-[4px]">
                            <div className="tw:text-[32px] tw:font-medium tw:text-[#0f172a] tw:tracking-[-1px]">
                                {new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }).split(' ')[0]}
                            </div>
                            <div className="tw:text-[16px] tw:font-medium tw:text-[#0f172a]">
                                {new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }).split(' ')[1]}
                            </div>
                            <div className="tw:ml-auto tw:text-[12px] tw:text-[#64748b] tw:font-medium">
                                {new Date().toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })}
                            </div>
                        </div>

                        <button onClick={handlePunch} className={cn('tw:mt-[20px] tw:p-[14px] tw:text-white tw:cursor-pointer tw:items-center tw:text-[14px] tw:rounded-[6px] tw:w-full tw:justify-center tw:font-medium tw:flex tw:gap-[8px] tw:[border:none]', isPunchedIn ? 'tw:bg-[#ef4444]' : 'tw:bg-[#db2777]')}>
                            <Clock size={16} /> {isPunchedIn ? 'PUNCH OUT / MARK EXIT' : 'PUNCH IN'}
                        </button>
                        <div className="tw:mt-[16px] tw:text-[11px] tw:text-[#64748b] tw:text-center tw:font-medium">
                            STATUS: <span className={cn(isPunchedIn ? 'tw:text-[#16a34a]' : 'tw:text-[#94a3b8]')}>{isPunchedIn ? 'ACTIVE' : 'INACTIVE'}</span>
                            {dashboardData?.today_attendance?.punch_in && (
                                <span className="tw:mt-[4px] tw:block tw:text-[#64748b] tw:text-[10px]">
                                    FIRST IN: {String(dashboardData.today_attendance.punch_in).substring(0,5)}
                                    {dashboardData.today_attendance.punch_out && ' • LAST OUT: ' + String(dashboardData.today_attendance.punch_out).substring(0,5)}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Leave Balances */}
                    <div className="tw:p-[16px] tw:bg-white tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:flex-1 tw:border tw:border-solid tw:border-[#e2e8f0]">
                        <div className="tw:mb-[20px] tw:text-[12px] tw:font-medium tw:text-[#0f172a]">Leave Balances</div>
                        {leaveBalances && leaveBalances.length > 0 ? leaveBalances.map((lb, i) => (
                            <ProgressBar key={i} label={lb.leave_type_name || lb.leave_type} used={lb.used_days || 0} total={lb.total_days || 0} color={i===0 ? "#3b82f6" : i===1 ? "#ef4444" : "#10b981"} />
                        )) : (
                            <div className="tw:text-[11px] tw:text-[#64748b] tw:italic">No leave balances mapped yet.</div>
                        )}
                    </div>
                </div>

                {/* Column 2 */}
                <div className="tw:flex tw:flex-col tw:gap-[20px]">
                    {/* Team Members Away */}
                    <div className="tw:p-[16px] tw:bg-white tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:border tw:border-solid tw:border-[#e2e8f0]">
                        <div className="tw:mb-[20px] tw:flex tw:justify-between tw:items-center">
                            <div className="tw:text-[12px] tw:font-medium tw:text-[#0f172a]">Team Members Away</div>
                            <div className="tw:py-[2px] tw:px-[8px] tw:text-[10px] tw:bg-[#f8fafc] tw:text-[#64748b] tw:rounded-[20px] tw:font-medium tw:border tw:border-solid tw:border-[#e2e8f0]">OPERATIONS DEPT</div>
                        </div>

                        <div className="tw:flex tw:flex-col tw:gap-[16px]">
                            {myTeam && myTeam.filter(m => m.on_leave).length > 0 ? (
                                myTeam.filter(m => m.on_leave).slice(0,3).map(m => (
                                    <div key={m.emp_id} className="tw:py-[8px] tw:px-0 tw:flex tw:items-center tw:gap-[10px] tw:[border-bottom:1px_solid_#f8fafc]">
                                        <div className="tw:w-[32px] tw:h-[32px] tw:rounded-[50%] tw:bg-[#e0e7ff] tw:flex tw:items-center tw:justify-center tw:text-[12px] tw:font-medium tw:text-[#4f46e5]">
                                            {(m.first_name?.[0] || '') + (m.last_name?.[0] || '')}
                                        </div>
                                        <div>
                                            <div className="tw:text-[12px] tw:font-medium">{m.first_name} {m.last_name}</div>
                                            <div className="tw:text-[10px] tw:text-[#64748b]">{m.desig_name || m.designation}</div>
                                        </div>
                                        <span className="tw:ml-auto tw:py-[2px] tw:px-[8px] tw:text-[10px] tw:bg-[#fef3c7] tw:text-[#d97706] tw:rounded-[20px] tw:font-medium">ON LEAVE</span>
                                    </div>
                                ))
                            ) : (
                                <div className="tw:p-[16px] tw:text-center tw:text-[#94a3b8] tw:text-[12px]">All team members are present today</div>
                            )}
                        </div>
                        <div className="tw:mt-[20px] tw:text-[10px] tw:text-[#94a3b8] tw:text-center tw:font-medium">ONLY SHOWING PEERS FROM YOUR DEPARTMENT.</div>
                    </div>

                    {/* This Week's Log */}
                    <div className="tw:p-[16px] tw:bg-white tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:flex-1 tw:border tw:border-solid tw:border-[#e2e8f0]">
                        <div className="tw:mb-[16px] tw:text-[12px] tw:font-medium tw:text-[#0f172a]">This Week's Log</div>
                        <table className="tw:w-full tw:[border-collapse:collapse]">
                            <thead>
                                <tr>
                                    <th className="tw:text-left tw:[border-bottom:1px_solid_#f1f5f9]">DATE</th>
                                    <th className="tw:text-left tw:[border-bottom:1px_solid_#f1f5f9]">IN TIME</th>
                                    <th className="tw:text-left tw:[border-bottom:1px_solid_#f1f5f9]">OUT TIME</th>
                                    <th className="tw:text-right tw:[border-bottom:1px_solid_#f1f5f9]">STATUS</th>
                                </tr>
                            </thead>
                            <tbody>
                                {attendanceLog && attendanceLog.length > 0 ? attendanceLog.map((log, i) => (
                                    <tr key={i}>
                                        <td className="tw:font-medium tw:[border-bottom:1px_dashed_#f1f5f9]">{new Date(log.att_date).toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short' }).toUpperCase()}</td>
                                        <td className="tw:text-[#64748b] tw:[border-bottom:1px_dashed_#f1f5f9]">{log.in_time ? log.in_time.slice(0,5) + ' AM' : '--'}</td>
                                        <td className="tw:text-[#64748b] tw:[border-bottom:1px_dashed_#f1f5f9]">{log.out_time ? log.out_time.slice(0,5) + ' PM' : '--'}</td>
                                        <td className="tw:text-right tw:[border-bottom:1px_dashed_#f1f5f9]">
                                            <span className="tw:py-[2px] tw:px-[6px] tw:bg-[#dcfce7] tw:text-[#16a34a] tw:text-[10px] tw:rounded-[4px] tw:font-medium">PRESENT</span>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td className="tw:font-medium tw:[border-bottom:1px_dashed_#f1f5f9]">MON, 23 SEP</td>
                                        <td className="tw:text-[#64748b] tw:[border-bottom:1px_dashed_#f1f5f9]">09:25 AM</td>
                                        <td className="tw:text-[#64748b] tw:[border-bottom:1px_dashed_#f1f5f9]">06:30 PM</td>
                                        <td className="tw:text-right tw:[border-bottom:1px_dashed_#f1f5f9]">
                                            <span className="tw:py-[2px] tw:px-[6px] tw:bg-[#dcfce7] tw:text-[#16a34a] tw:text-[10px] tw:rounded-[4px] tw:font-medium">PRESENT</span>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Column 3 */}
                <div className="tw:flex tw:flex-col tw:gap-[20px]">
                    {/* Pending Approvals */}
                    <div className="tw:p-[16px] tw:bg-white tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:border tw:border-solid tw:border-[#e2e8f0]">
                        <div className="tw:mb-[20px] tw:flex tw:justify-between tw:items-center">
                            <div className="tw:text-[12px] tw:font-medium tw:text-[#db2777]">Pending Approvals</div>
                            <div className="tw:text-[10px] tw:text-[#db2777] tw:font-medium tw:cursor-pointer" onClick={() => setActiveTab('approvals')}>VIEW ALL</div>
                        </div>

                        <div className="tw:p-[16px] tw:rounded-[8px] tw:border tw:border-solid tw:border-[#e2e8f0]">
                            {typeof pendingLeaves !== 'undefined' && pendingLeaves.length > 0 ? (
                            <div>
                                <div className="tw:mb-[4px] tw:flex tw:justify-between">
                                    <div className="tw:text-[12px] tw:font-medium tw:text-[#0f172a]">{pendingLeaves[0].name}</div>
                                    <div className="tw:text-[10px] tw:text-[#ef4444] tw:font-medium">{pendingLeaves[0].type}</div>
                                </div>
                                <div className="tw:mb-[16px] tw:text-[11px] tw:text-[#64748b]">{pendingLeaves[0].duration}</div>
                                <div className="tw:flex tw:gap-[8px]">
                                    <button onClick={() => { setActiveTab('approvals'); }} className="tw:p-[8px] tw:flex-1 tw:bg-[#22c55e] tw:text-white tw:rounded-[4px] tw:text-[11px] tw:font-medium tw:cursor-pointer tw:[border:none]">APPROVE</button>
                                    <button onClick={() => { setActiveTab('approvals'); }} className="tw:p-[8px] tw:flex-1 tw:bg-[#ef4444] tw:text-white tw:rounded-[4px] tw:text-[11px] tw:font-medium tw:cursor-pointer tw:[border:none]">REJECT</button>
                                </div>
                            </div>
                        ) : (
                            <div className="tw:py-[16px] tw:px-0 tw:text-[11px] tw:text-[#64748b] tw:text-center">No pending approvals. All caught up!</div>
                        )}
                        </div>
                    </div>

                    {/* Performance PIP */}
                    <div className="tw:p-[16px] tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:bg-[#fffbeb] tw:border tw:border-solid tw:border-[#fde68a]">
                        <div className="tw:mb-[20px] tw:flex tw:justify-between tw:items-center">
                            <div className="tw:text-[12px] tw:font-medium tw:text-[#b45309]">My Performance & PIP</div>
                            <div className="tw:py-[2px] tw:px-[8px] tw:text-[10px] tw:bg-[#ef4444] tw:text-white tw:rounded-[4px] tw:font-medium">PIP ACTIVE</div>
                        </div>
                        <div className="tw:flex tw:items-center tw:gap-[16px]">
                            <div className="tw:w-[48px] tw:h-[48px] tw:rounded-[50%] tw:flex tw:justify-center tw:items-center tw:text-[18px] tw:font-medium tw:text-[#ef4444] tw:[border:3px_solid_#ef4444]">
                                2.1
                            </div>
                            <div>
                                <div className="tw:mb-[2px] tw:text-[12px] tw:font-medium tw:text-[#991b1b]">NEEDS IMPROVEMENT</div>
                                <div className="tw:text-[10px] tw:text-[#b45309] tw:font-medium">OVERALL RATING FOR Q3 2026</div>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
