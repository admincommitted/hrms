// The page header under the top bar: greeting / settings title, and the counters or stepper of some tabs.
import React from 'react';
import { CheckCircle, ChevronLeft, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

// A count with its label (Approvals, Attendance). The pill shape comes from the old .hp-context rule of shell.css.
function CountPill({ count, label, color }) {
    return (
        <div className="tw:bg-[#fff] tw:[border:1px_solid_#e0e0e0] tw:rounded-[999px] tw:py-[6px] tw:px-[14px] tw:[box-shadow:var(--fl-shadow2)] tw:flex tw:items-center tw:gap-[8px]">
            <span className="tw:text-[15px] tw:font-medium" style={{ color }}>{count}</span>
            <span className="tw:text-[13px] tw:text-[#424242] tw:font-normal">{label}</span>
        </div>
    );
}

const PAYROLL_STEPS = [
    { step: 1, label: 'Attendance', status: 'done' },
    { step: 2, label: 'Leaves', status: 'done' },
    { step: 3, label: 'Draft', status: 'active' },
    { step: 4, label: 'Approval', status: 'pending' },
    { step: 5, label: 'Payout', status: 'pending' }
];

function PayrollStepper() {
    return (
        <div className="tw:flex tw:items-center tw:gap-[12px]">
            {PAYROLL_STEPS.map((s, idx) => (
                <React.Fragment key={idx}>
                    <div className="tw:flex tw:items-center tw:gap-[8px]">
                        <div className={cn('tw:w-[24px] tw:h-[24px] tw:rounded-[50%] tw:flex tw:items-center tw:justify-center tw:text-[10px] tw:font-medium tw:shrink-0',
                            s.status === 'pending' ? 'tw:text-[#94a3b8] tw:[border:1px_solid_#cbd5e1]' : 'tw:text-[#fff] tw:[border:none]',
                            s.status === 'active' ? 'tw:[box-shadow:0_0_0_3px_rgba(37,99,235,0.2)]' : 'tw:[box-shadow:none]',
                            s.status === 'done' ? 'tw:bg-[#16a34a]' : s.status === 'active' ? 'tw:bg-[#2563eb]' : 'tw:bg-[#f1f5f9]')}>
                            {s.status === 'done' ? <CheckCircle size={12} /> : s.step}
                        </div>
                        <div className={cn('tw:text-[11px] tw:font-medium tw:tracking-[0.5px] tw:whitespace-nowrap', s.status === 'active' ? 'tw:text-[#0f172a]' : 'tw:text-[#64748b]')}>{s.label}</div>
                    </div>
                    {idx < 4 && <div className={cn('tw:w-[24px] tw:h-[1px] tw:shrink-0', s.status === 'done' ? 'tw:bg-[#16a34a]' : 'tw:bg-[#cbd5e1]')} />}
                </React.Fragment>
            ))}
        </div>
    );
}

export default function PageHead({ activeTab, hasPageHead, currentSettings, onAllSettings, greeting, today, leaves, attendanceStats, onShowHistory }) {
    return (
        <div className={`hp${hasPageHead ? '' : ' is-empty'}`}>
            {/* Left: Page Title */}
            {(activeTab === 'dashboard' || (activeTab === 'settings' && currentSettings)) && (
                <div className="hp-title">
                    {activeTab === 'settings' && (
                        <button type="button" className="hp-back" onClick={onAllSettings}>
                            <ChevronLeft size={16} aria-hidden="true" /> All settings
                        </button>
                    )}
                    <h1>{activeTab === 'settings' ? currentSettings.label : greeting}</h1>
                    {activeTab === 'dashboard' && <p className="hp-sub">{today}</p>}
                </div>
            )}

            {/* Center: Dynamic Contextual Header (Stats / Stepper) - Centered in remaining space */}
            <div className="hp-context">
                {/* Approvals Stat Counters */}
                {activeTab === 'approvals' && (
                    <div className="tw:flex tw:gap-[8px]">
                        <CountPill label="All Requests" count={leaves.length} color="#2563eb" />
                        <CountPill label="Pending" count={leaves.filter(l => l.status === 'Pending').length} color="#b45309" />
                        <CountPill label="Approved" count={leaves.filter(l => l.status === 'Approved').length} color="#16a34a" />
                        <CountPill label="Rejected" count={leaves.filter(l => l.status === 'Rejected').length} color="#dc2626" />
                        {/* the background swap stays in JS: the button starts transparent and is white after a hover */}
                        <button onClick={onShowHistory} className="tw:[border:1px_solid_transparent] tw:rounded-[4px] tw:py-[5px] tw:px-[10px] tw:flex tw:items-center tw:gap-[6px] tw:cursor-pointer tw:ml-[8px]" style={{ background: 'transparent' }} onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'} onMouseLeave={e => e.currentTarget.style.background = '#fff'}>
                            <Clock size={14} color="#2563eb" />
                            <span className="tw:text-[14px] tw:text-[#2563eb] tw:font-normal">View history</span>
                        </button>
                    </div>
                )}

                {/* Attendance Stat Counters */}
                {activeTab === 'attendance' && attendanceStats && (
                    <div className="tw:flex tw:gap-[8px]">
                        <CountPill label="Total Employees" count={attendanceStats.totalEmp} color="#3b82f6" />
                        <CountPill label="Present Today" count={attendanceStats.present} color="#16a34a" />
                        <CountPill label="Absent" count={attendanceStats.absent} color="#ef4444" />
                        <CountPill label="Late Arrivals" count={attendanceStats.lateCount} color="#d97706" />
                        <CountPill label="On Leave" count={attendanceStats.onLeave} color="#8b5cf6" />
                    </div>
                )}

                {/* Payroll Stepper */}
                {activeTab === 'payroll' && <PayrollStepper />}
            </div>
        </div>
    );
}
