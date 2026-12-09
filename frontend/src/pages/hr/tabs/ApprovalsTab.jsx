// "approvals" tab of HRModule.
// Split out of HRModule.jsx so no single file grows too large. Behaviour is unchanged.
import { Check, CheckSquare, Paperclip, Search, X, XCircle } from 'lucide-react';
import { Avatar, Card, statusBadge } from '../shared';
import { useHRModule } from '../context';
import { cn } from '@/lib/utils';

export default function ApprovalsTab() {
    const {
        filteredLeaves,
        handleLeaveAction,
        leaveSearch,
        leaveStatusFilter,
        leaveTypeFilter,
        selectedLeaves,
        setLeaveSearch,
        setLeaveStatusFilter,
        setLeaveTypeFilter,
        setSelectedLeaves,
    } = useHRModule();

    return (
        <div className="tw:flex tw:flex-col tw:gap-[24px]">
            <div className="tw:flex tw:flex-col tw:gap-[8px]">

                {/* Filters & Bulk Actions */}
                <div className="tw:flex tw:justify-between tw:items-center tw:mb-[8px] tw:flex-wrap tw:gap-[16px]">
                    <div className="tw:flex tw:gap-[12px] tw:items-center">
                        <div className="tw:relative">
                            <Search size={16} color="#94a3b8" className="tw:absolute tw:left-[12px] tw:top-[50%] tw:[transform:translateY(-50%)]" />
                            <input type="text" placeholder="Search employee..." value={leaveSearch} onChange={e => setLeaveSearch(e.target.value)} className="tw:pt-[8px] tw:pr-[16px] tw:pb-[8px] tw:pl-[36px] tw:text-[13px] tw:w-[220px] tw:[outline:none]" />
                        </div>
                        <select value={leaveStatusFilter} onChange={e => setLeaveStatusFilter(e.target.value)} className="tw:py-[8px] tw:px-[16px] tw:text-[13px] tw:[outline:none] tw:bg-[#fff] tw:cursor-pointer">
                            <option value="All">All Status</option>
                            <option value="Pending">Pending</option>
                            <option value="Approved">Approved</option>
                            <option value="Rejected">Rejected</option>
                        </select>
                        <select value={leaveTypeFilter} onChange={e => setLeaveTypeFilter(e.target.value)} className="tw:py-[8px] tw:px-[16px] tw:text-[13px] tw:[outline:none] tw:bg-[#fff] tw:cursor-pointer">
                            <option value="All">All Types</option>
                            <option value="Leave">Leaves</option>
                            <option value="Advance">Advances</option>
                            <option value="Overtime">Overtime</option>
                        </select>
                    </div>

                    {selectedLeaves.length > 0 && (
                        <div className="tw:flex tw:gap-[12px] tw:items-center">
                            <span className="tw:text-[12px] tw:font-medium tw:text-[#475569]">{selectedLeaves.length} selected</span>
                            <button onClick={() => handleLeaveAction(selectedLeaves, 'Approved')} className="tw:bg-[#16a34a] tw:text-[#fff] tw:[border:none] tw:rounded-[6px] tw:py-[6px] tw:px-[16px] tw:text-[12px] tw:font-medium tw:cursor-pointer tw:flex tw:items-center tw:gap-[6px]">
                                <CheckSquare size={14} /> Approve All
                            </button>
                            <button onClick={() => handleLeaveAction(selectedLeaves, 'Rejected')} className="tw:bg-[#dc2626] tw:text-[#fff] tw:[border:none] tw:rounded-[6px] tw:py-[6px] tw:px-[16px] tw:text-[12px] tw:font-medium tw:cursor-pointer tw:flex tw:items-center tw:gap-[6px]">
                                <XCircle size={14} /> Reject All
                            </button>
                        </div>
                    )}
                </div>

                {/* Table Header Row */}
                <div className="tw:flex tw:items-stretch tw:bg-[#fff] tw:rounded-card tw:[box-shadow:0_2px_8px_rgba(0,0,0,0.02)]">
                    <div className="tw:w-[4px]"></div>
                    <div className="tw:py-0 tw:px-[16px] tw:flex">
                        <input type="checkbox" 
                            checked={selectedLeaves.length === filteredLeaves.length && filteredLeaves.length > 0} 
                            onChange={e => setSelectedLeaves(e.target.checked ? filteredLeaves.map(l => l.id) : [])}  className="tw:cursor-pointer tw:m-auto tw:w-[16px] tw:h-[16px] tw:block"
                        />
                    </div>
                    <div className="tw:flex-1 tw:pt-[12px] tw:pr-[20px] tw:pb-[12px] tw:pl-[8px] tw:flex tw:justify-between tw:items-center tw:flex-nowrap tw:gap-[12px]">
                        <div className="tw:[flex:0_1_200px] tw:min-w-[150px] tw:text-[12px] tw:text-[#64748b] tw:font-medium tw:tracking-normal">Employee</div>
                        <div className="tw:grid tw:grid-cols-[minmax(90px,_0.8fr)_minmax(100px,_0.9fr)_84px_186px_minmax(0,_1.3fr)] tw:gap-[14px] tw:flex-1">
                            <div className="tw:text-[12px] tw:text-[#64748b] tw:font-medium tw:tracking-normal">Manager</div>
                            <div className="tw:text-[12px] tw:text-[#64748b] tw:font-medium tw:tracking-normal">Type & Balance</div>
                            <div className="tw:text-[12px] tw:text-[#64748b] tw:font-medium tw:tracking-normal">Amt / Duration</div>
                            <div className="tw:text-[12px] tw:text-[#64748b] tw:font-medium tw:tracking-normal">Period</div>
                            <div className="tw:text-[12px] tw:text-[#64748b] tw:font-medium tw:tracking-normal">Reason</div>
                        </div>
                        <div className="tw:w-[176px] tw:shrink-0 tw:text-[12px] tw:text-[#64748b] tw:font-medium tw:tracking-normal tw:text-right">Status & Action</div>
                    </div>
                </div>

                {filteredLeaves.map(leave => (
                    <Card key={leave.id} className={cn('tw:bg-[#ffffff] tw:[border:none] tw:rounded-card tw:overflow-hidden tw:p-0 tw:[transition:transform_0.2s,_box-shadow_0.2s]', selectedLeaves.includes(leave.id) ? 'tw:[box-shadow:0_0_0_2px_#2563eb]' : 'tw:[box-shadow:0_4px_15px_rgba(0,_0,_0,_0.03)]')} onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = selectedLeaves.includes(leave.id) ? '0 0 0 2px #2563eb, 0 8px 20px rgba(0, 0, 0, 0.06)' : '0 8px 20px rgba(0, 0, 0, 0.06)'; }} onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = selectedLeaves.includes(leave.id) ? '0 0 0 2px #2563eb' : '0 4px 15px rgba(0, 0, 0, 0.03)'; }}>
                        <div className="tw:flex tw:items-stretch">
                            {/* Color strip */}
                            <div className="tw:w-[4px] tw:shrink-0" style={{ background: leave.status === 'Pending' ? '#f59e0b' : leave.status === 'Approved' ? '#22c55e' : '#ef4444' }} />
                            <div className="tw:py-0 tw:px-[16px] tw:flex">
                                <input type="checkbox" checked={selectedLeaves.includes(leave.id)} onChange={e => setSelectedLeaves(prev => e.target.checked ? [...prev, leave.id] : prev.filter(id => id !== leave.id))} className="tw:cursor-pointer tw:m-auto tw:w-[16px] tw:h-[16px] tw:block" />
                            </div>
                            <div className="tw:flex-1 tw:pt-[16px] tw:pr-[20px] tw:pb-[16px] tw:pl-[8px] tw:flex tw:justify-between tw:items-center tw:flex-nowrap tw:gap-[12px]">

                                {/* Employee info */}
                                <div className="tw:flex tw:items-center tw:gap-[12px] tw:[flex:0_1_200px] tw:min-w-[150px]">
                                    <Avatar name={leave.emp} src={leave.avatar} size={40} />
                                    <div className="tw:min-w-0">
                                        <div className="tw:font-medium tw:text-[#0f172a] tw:text-[13px] tw:whitespace-nowrap tw:overflow-hidden tw:text-ellipsis">{leave.emp}</div>
                                        <div className="tw:text-[12px] tw:text-[#64748b] tw:font-medium tw:whitespace-nowrap tw:overflow-hidden tw:text-ellipsis">{leave.role}</div>
                                    </div>
                                </div>

                                {/* Type + details */}
                                <div className="tw:grid tw:grid-cols-[minmax(90px,_0.8fr)_minmax(100px,_0.9fr)_84px_186px_minmax(0,_1.3fr)] tw:gap-[14px] tw:items-center tw:flex-1">
                                    <div>
                                        <div className="tw:font-medium tw:text-[#0f172a] tw:text-[12px] tw:whitespace-nowrap tw:overflow-hidden tw:text-ellipsis">{leave.manager}</div>
                                        <div className="tw:text-[11px] tw:text-[#64748b] tw:font-medium">Manager</div>
                                    </div>
                                    <div>
                                        <div className="tw:font-medium tw:text-[#2563eb] tw:text-[12px] tw:tracking-normal">{leave.type}</div>
                                        <div className="tw:text-[11px] tw:font-medium tw:text-[#f59e0b] tw:mt-[2px] tw:bg-[#fef3c7] tw:py-[2px] tw:px-[6px] tw:rounded-[4px] tw:inline-block">{leave.balance}</div>
                                    </div>
                                    <div className="tw:font-medium tw:text-[#0f172a] tw:text-[13px]">{leave.amount ? `₹${leave.amount}` : `${leave.days} Day${leave.days > 1 ? 's' : ''}`}</div>
                                    <div className="tw:font-medium tw:text-[#475569] tw:text-[12px] tw:whitespace-nowrap">{!leave.amount ? `${leave.from} – ${leave.to}` : '-'}</div>
                                    <div className="tw:text-[#475569] tw:text-[12px] tw:font-medium tw:whitespace-nowrap tw:overflow-hidden tw:text-ellipsis tw:flex tw:items-center tw:gap-[6px]">
                                        {leave.reason}
                                        {leave.hasAttachment && <Paperclip size={14} color="#2563eb" className="tw:cursor-pointer" title="View Attachment" />}
                                    </div>
                                </div>

                                {/* Status + Action */}
                                <div className="tw:flex tw:flex-col tw:items-end tw:gap-[6px] tw:w-[176px] tw:shrink-0">
                                    <div className="tw:flex tw:items-center tw:gap-[12px]">
                                        {statusBadge(leave.status)}
                                        {leave.status === 'Pending' && (
                                            <div className="tw:flex tw:gap-[8px]">
                                                <button title="Approve" onClick={() => handleLeaveAction(leave.id, 'Approved')} className="tw:w-[28px] tw:h-[28px] tw:rounded-[50%] tw:bg-[#dcfce7] tw:text-[#166534] tw:[border:1px_solid_#bbf7d0] tw:flex tw:items-center tw:justify-center tw:cursor-pointer tw:[box-shadow:0_1px_2px_rgba(0,0,0,0.05)]" onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'} onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}>
                                                    <Check size={14} strokeWidth={3} />
                                                </button>
                                                <button title="Reject" onClick={() => handleLeaveAction(leave.id, 'Rejected')} className="tw:w-[28px] tw:h-[28px] tw:rounded-[50%] tw:bg-[#fee2e2] tw:text-[#991b1b] tw:[border:1px_solid_#fecaca] tw:flex tw:items-center tw:justify-center tw:cursor-pointer tw:[box-shadow:0_1px_2px_rgba(0,0,0,0.05)]" onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'} onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}>
                                                    <X size={14} strokeWidth={3} />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                    <div className="tw:text-[11px] tw:text-[#64748b] tw:font-medium tw:tracking-normal tw:text-right">
                                        {leave.status === 'Pending' ? (
                                            <>Requested: {leave.appliedAt}</>
                                        ) : (
                                            <>By {leave.processedBy || 'Admin'} on {leave.processedAt || leave.appliedAt}</>
                                        )}
                                    </div>
                                </div>

                            </div>
                        </div>
                    </Card>
                ))}
            </div>

        </div>
    );
}
