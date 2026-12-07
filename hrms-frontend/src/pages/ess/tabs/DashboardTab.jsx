// "dashboard" tab of EmployeePortal.
// Split out of EmployeePortal.jsx so no single file grows too large. Behaviour is unchanged.
import { Clock } from 'lucide-react';
import { useEmployeePortal } from '../context';

export default function DashboardTab() {
    const {
        ProgressBar,
        T,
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
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', paddingBottom: '20px' }}>

            {/* Urgent HR Document Alert */}
            {dashboardNotifications && dashboardNotifications.length > 0 && dashboardNotifications.filter(n => n.priority === 'HIGH' || n.type === 'DOCUMENT').slice(0,1).map(n => (
                <div key={n.id} style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', padding: '12px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <div style={{ fontSize: '11px', fontWeight: '500', color: '#dc2626', textTransform: 'uppercase' }}>
                        ⚠ {n.title || 'ACTION REQUIRED'}
                        <div style={{ fontSize: '11px', fontWeight: '500', color: '#7f1d1d', marginTop: '2px', textTransform: 'none' }}>{n.message}</div>
                    </div>
                    <button style={{ background: '#dc2626', color: '#fff', border: 'none', borderRadius: '6px', padding: '8px 16px', fontSize: '11px', fontWeight: '500', cursor: 'pointer' }}>REVIEW</button>
                </div>
            ))}

            {/* Announcement Banner */}
            {dashboardAnnouncements && dashboardAnnouncements.slice(0,1).map(ann => (
                <div key={ann.id || ann.ann_id} style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '12px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <div>
                        <div style={{ fontSize: '11px', fontWeight: '500', color: '#16a34a', textTransform: 'uppercase', marginBottom: '4px' }}>📢 COMPANY ANNOUNCEMENT</div>
                        <div style={{ fontSize: '11px', color: '#166534' }}>{ann.body || ann.content || ann.message}</div>
                    </div>
                    <span style={{ fontSize: '10px', color: '#86efac', fontWeight: '500' }}>JUST NOW</span>
                </div>
            ))}

            {/* KPI Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
                <div style={T.card}>
                    <div style={{ fontSize: '11px', fontWeight: '500', color: T.textLight, textTransform: 'uppercase', marginBottom: '8px' }}>Available CL</div>
                    <div style={{ fontSize: '24px', fontWeight: '500', color: '#0f172a' }}>{leaveBalances.find(l => l.leave_type === 'CL' || l.leave_type_name === 'Casual Leave')?.balance_days || 0}</div>
                    <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: '500', marginTop: '4px' }}>OUT OF {leaveBalances.find(l => l.leave_type === 'CL' || l.leave_type_name === 'Casual Leave')?.total_days || 0}</div>
                </div>
                <div style={T.card}>
                    <div style={{ fontSize: '11px', fontWeight: '500', color: T.textLight, textTransform: 'uppercase', marginBottom: '8px' }}>Available SL</div>
                    <div style={{ fontSize: '24px', fontWeight: '500', color: '#0f172a' }}>{leaveBalances.find(l => l.leave_type === 'SL' || l.leave_type_name === 'Sick Leave')?.balance_days || 0}</div>
                    <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: '500', marginTop: '4px' }}>OUT OF {leaveBalances.find(l => l.leave_type === 'SL' || l.leave_type_name === 'Sick Leave')?.total_days || 0}</div>
                </div>
                <div style={T.card}>
                    <div style={{ fontSize: '11px', fontWeight: '500', color: T.textLight, textTransform: 'uppercase', marginBottom: '8px' }}>Team Pending Leaves</div>
                    <div style={{ fontSize: '24px', fontWeight: '500', color: '#0f172a' }}>{typeof pendingLeaves !== 'undefined' ? pendingLeaves.length : 0}</div>
                    <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: '500', marginTop: '4px' }}>AWAITING ACTION</div>
                </div>
                <div style={T.card}>
                    <div style={{ fontSize: '11px', fontWeight: '500', color: T.textLight, textTransform: 'uppercase', marginBottom: '8px' }}>Next Holiday</div>
                    {dashboardData?.next_holiday ? (<><div style={{ fontSize: '28px', fontWeight: '500', color: '#0f172a' }}>
                                {new Date(dashboardData.next_holiday.holiday_date).toLocaleDateString('en-IN', {day:'2-digit', month:'short'}).toUpperCase()}
                            </div>
                            <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase' }}>{dashboardData.next_holiday.holiday_name}</div>
                        </>) : (
                        <div style={{ fontSize: '13px', color: '#94a3b8' }}>No upcoming holidays</div>
                    )}
                </div>
            </div>

            {/* 3-Column Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>

                {/* Column 1 */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    {/* Web Clock */}
                    <div style={{ ...T.card, display: 'flex', flexDirection: 'column', padding: '24px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                            <div style={{ fontSize: '12px', fontWeight: '500', color: '#0f172a', textTransform: 'uppercase' }}>Web Clock</div>
                            <div style={{ fontSize: '11px', background: '#fce7f3', color: '#db2777', padding: '4px 8px', borderRadius: '4px', fontWeight: '500' }}>10:00 AM - 07:00 PM</div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', marginBottom: '4px' }}>
                            <div style={{ fontSize: '32px', fontWeight: '500', color: '#0f172a', letterSpacing: '-1px' }}>
                                {new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }).split(' ')[0]}
                            </div>
                            <div style={{ fontSize: '16px', fontWeight: '500', color: '#0f172a' }}>
                                {new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }).split(' ')[1]}
                            </div>
                            <div style={{ fontSize: '12px', color: '#64748b', fontWeight: '500', marginLeft: 'auto', textTransform: 'uppercase' }}>
                                {new Date().toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })}
                            </div>
                        </div>

                        <button onClick={handlePunch} style={{ ...T.btnPrimary, background: isPunchedIn ? '#ef4444' : '#db2777', padding: '14px', fontSize: '14px', borderRadius: '6px', width: '100%', justifyContent: 'center', marginTop: '20px', fontWeight: '500', display: 'flex', gap: '8px' }}>
                            <Clock size={16} /> {isPunchedIn ? 'PUNCH OUT / MARK EXIT' : 'PUNCH IN'}
                        </button>
                        <div style={{ marginTop: '16px', fontSize: '11px', color: '#64748b', textAlign: 'center', fontWeight: '500', textTransform: 'uppercase' }}>
                            STATUS: <span style={{ color: isPunchedIn ? '#16a34a' : '#94a3b8' }}>{isPunchedIn ? 'ACTIVE' : 'INACTIVE'}</span>
                            {dashboardData?.today_attendance?.punch_in && (
                                <span style={{ display: 'block', marginTop: '4px', color: '#64748b', fontSize: '10px' }}>
                                    FIRST IN: {String(dashboardData.today_attendance.punch_in).substring(0,5)}
                                    {dashboardData.today_attendance.punch_out && ' • LAST OUT: ' + String(dashboardData.today_attendance.punch_out).substring(0,5)}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Leave Balances */}
                    <div style={{ ...T.card, flex: 1 }}>
                        <div style={{ fontSize: '12px', fontWeight: '500', color: '#0f172a', textTransform: 'uppercase', marginBottom: '20px' }}>Leave Balances</div>
                        {leaveBalances && leaveBalances.length > 0 ? leaveBalances.map((lb, i) => (
                            <ProgressBar key={i} label={lb.leave_type_name || lb.leave_type} used={lb.used_days || 0} total={lb.total_days || 0} color={i===0 ? "#3b82f6" : i===1 ? "#ef4444" : "#10b981"} />
                        )) : (
                            <div style={{ fontSize: '11px', color: '#64748b', fontStyle: 'italic' }}>No leave balances mapped yet.</div>
                        )}
                    </div>
                </div>

                {/* Column 2 */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    {/* Team Members Away */}
                    <div style={{ ...T.card }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <div style={{ fontSize: '12px', fontWeight: '500', color: '#0f172a', textTransform: 'uppercase' }}>Team Members Away</div>
                            <div style={{ fontSize: '10px', background: '#f8fafc', border: '1px solid #e2e8f0', color: '#64748b', padding: '2px 8px', borderRadius: '20px', fontWeight: '500' }}>OPERATIONS DEPT</div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            {myTeam && myTeam.filter(m => m.on_leave).length > 0 ? (
                                myTeam.filter(m => m.on_leave).slice(0,3).map(m => (
                                    <div key={m.emp_id} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 0', borderBottom: '1px solid #f8fafc' }}>
                                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#e0e7ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: '500', color: '#4f46e5' }}>
                                            {(m.first_name?.[0] || '') + (m.last_name?.[0] || '')}
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '12px', fontWeight: '500' }}>{m.first_name} {m.last_name}</div>
                                            <div style={{ fontSize: '10px', color: '#64748b' }}>{m.desig_name || m.designation}</div>
                                        </div>
                                        <span style={{ marginLeft: 'auto', fontSize: '10px', background: '#fef3c7', color: '#d97706', padding: '2px 8px', borderRadius: '20px', fontWeight: '500' }}>ON LEAVE</span>
                                    </div>
                                ))
                            ) : (
                                <div style={{ padding: '16px', textAlign: 'center', color: '#94a3b8', fontSize: '12px' }}>All team members are present today</div>
                            )}
                        </div>
                        <div style={{ fontSize: '10px', color: '#94a3b8', textAlign: 'center', marginTop: '20px', fontWeight: '500', textTransform: 'uppercase' }}>ONLY SHOWING PEERS FROM YOUR DEPARTMENT.</div>
                    </div>

                    {/* This Week's Log */}
                    <div style={{ ...T.card, flex: 1 }}>
                        <div style={{ fontSize: '12px', fontWeight: '500', color: '#0f172a', textTransform: 'uppercase', marginBottom: '16px' }}>This Week's Log</div>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr>
                                    <th style={{ textAlign: 'left', fontSize: '10px', color: '#64748b', paddingBottom: '8px', borderBottom: '1px solid #f1f5f9' }}>DATE</th>
                                    <th style={{ textAlign: 'left', fontSize: '10px', color: '#64748b', paddingBottom: '8px', borderBottom: '1px solid #f1f5f9' }}>IN TIME</th>
                                    <th style={{ textAlign: 'left', fontSize: '10px', color: '#64748b', paddingBottom: '8px', borderBottom: '1px solid #f1f5f9' }}>OUT TIME</th>
                                    <th style={{ textAlign: 'right', fontSize: '10px', color: '#64748b', paddingBottom: '8px', borderBottom: '1px solid #f1f5f9' }}>STATUS</th>
                                </tr>
                            </thead>
                            <tbody>
                                {attendanceLog && attendanceLog.length > 0 ? attendanceLog.map((log, i) => (
                                    <tr key={i}>
                                        <td style={{ fontSize: '11px', fontWeight: '500', padding: '12px 0', borderBottom: '1px dashed #f1f5f9' }}>{new Date(log.att_date).toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short' }).toUpperCase()}</td>
                                        <td style={{ fontSize: '11px', color: '#64748b', padding: '12px 0', borderBottom: '1px dashed #f1f5f9' }}>{log.in_time ? log.in_time.slice(0,5) + ' AM' : '--'}</td>
                                        <td style={{ fontSize: '11px', color: '#64748b', padding: '12px 0', borderBottom: '1px dashed #f1f5f9' }}>{log.out_time ? log.out_time.slice(0,5) + ' PM' : '--'}</td>
                                        <td style={{ textAlign: 'right', padding: '12px 0', borderBottom: '1px dashed #f1f5f9' }}>
                                            <span style={{ background: '#dcfce7', color: '#16a34a', fontSize: '10px', padding: '2px 6px', borderRadius: '4px', fontWeight: '500' }}>PRESENT</span>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td style={{ fontSize: '11px', fontWeight: '500', padding: '12px 0', borderBottom: '1px dashed #f1f5f9' }}>MON, 23 SEP</td>
                                        <td style={{ fontSize: '11px', color: '#64748b', padding: '12px 0', borderBottom: '1px dashed #f1f5f9' }}>09:25 AM</td>
                                        <td style={{ fontSize: '11px', color: '#64748b', padding: '12px 0', borderBottom: '1px dashed #f1f5f9' }}>06:30 PM</td>
                                        <td style={{ textAlign: 'right', padding: '12px 0', borderBottom: '1px dashed #f1f5f9' }}>
                                            <span style={{ background: '#dcfce7', color: '#16a34a', fontSize: '10px', padding: '2px 6px', borderRadius: '4px', fontWeight: '500' }}>PRESENT</span>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Column 3 */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    {/* Pending Approvals */}
                    <div style={{ ...T.card }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <div style={{ fontSize: '12px', fontWeight: '500', color: '#db2777', textTransform: 'uppercase' }}>Pending Approvals</div>
                            <div style={{ fontSize: '10px', color: '#db2777', fontWeight: '500', cursor: 'pointer' }} onClick={() => setActiveTab('approvals')}>VIEW ALL</div>
                        </div>

                        <div style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '16px' }}>
                            {typeof pendingLeaves !== 'undefined' && pendingLeaves.length > 0 ? (
                            <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                    <div style={{ fontSize: '12px', fontWeight: '500', color: '#0f172a', textTransform: 'uppercase' }}>{pendingLeaves[0].name}</div>
                                    <div style={{ fontSize: '10px', color: '#ef4444', fontWeight: '500', textTransform: 'uppercase' }}>{pendingLeaves[0].type}</div>
                                </div>
                                <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '16px', textTransform: 'uppercase' }}>{pendingLeaves[0].duration}</div>
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    <button onClick={() => { setActiveTab('approvals'); }} style={{ flex: 1, background: '#22c55e', color: '#fff', border: 'none', padding: '8px', borderRadius: '4px', fontSize: '11px', fontWeight: '500', cursor: 'pointer' }}>APPROVE</button>
                                    <button onClick={() => { setActiveTab('approvals'); }} style={{ flex: 1, background: '#ef4444', color: '#fff', border: 'none', padding: '8px', borderRadius: '4px', fontSize: '11px', fontWeight: '500', cursor: 'pointer' }}>REJECT</button>
                                </div>
                            </div>
                        ) : (
                            <div style={{ fontSize: '11px', color: '#64748b', textAlign: 'center', padding: '16px 0' }}>No pending approvals. All caught up!</div>
                        )}
                        </div>
                    </div>

                    {/* Performance PIP */}
                    <div style={{ ...T.card, background: '#fffbeb', border: '1px solid #fde68a' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <div style={{ fontSize: '12px', fontWeight: '500', color: '#b45309', textTransform: 'uppercase' }}>My Performance & PIP</div>
                            <div style={{ fontSize: '10px', background: '#ef4444', color: '#fff', padding: '2px 8px', borderRadius: '4px', fontWeight: '500' }}>PIP ACTIVE</div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                            <div style={{ width: '48px', height: '48px', borderRadius: '50%', border: '3px solid #ef4444', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '18px', fontWeight: '500', color: '#ef4444' }}>
                                2.1
                            </div>
                            <div>
                                <div style={{ fontSize: '12px', fontWeight: '500', color: '#991b1b', marginBottom: '2px' }}>NEEDS IMPROVEMENT</div>
                                <div style={{ fontSize: '10px', color: '#b45309', fontWeight: '500' }}>OVERALL RATING FOR Q3 2026</div>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
