// "approvals" tab of HRModule.
// Split out of HRModule.jsx so no single file grows too large. Behaviour is unchanged.
import { Check, CheckSquare, Paperclip, Search, X, XCircle } from 'lucide-react';
import { Avatar, Card, statusBadge } from '../shared';
import { useHRModule } from '../context';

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
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>

                {/* Filters & Bulk Actions */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '16px' }}>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                        <div style={{ position: 'relative' }}>
                            <Search size={16} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                            <input type="text" placeholder="Search employee..." value={leaveSearch} onChange={e => setLeaveSearch(e.target.value)} style={{ padding: '8px 16px 8px 36px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '13px', width: '220px', outline: 'none' }} />
                        </div>
                        <select value={leaveStatusFilter} onChange={e => setLeaveStatusFilter(e.target.value)} style={{ padding: '8px 16px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '13px', outline: 'none', background: '#fff', cursor: 'pointer' }}>
                            <option value="All">All Status</option>
                            <option value="Pending">Pending</option>
                            <option value="Approved">Approved</option>
                            <option value="Rejected">Rejected</option>
                        </select>
                        <select value={leaveTypeFilter} onChange={e => setLeaveTypeFilter(e.target.value)} style={{ padding: '8px 16px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '13px', outline: 'none', background: '#fff', cursor: 'pointer' }}>
                            <option value="All">All Types</option>
                            <option value="Leave">Leaves</option>
                            <option value="Advance">Advances</option>
                            <option value="Overtime">Overtime</option>
                        </select>
                    </div>

                    {selectedLeaves.length > 0 && (
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                            <span style={{ fontSize: '12px', fontWeight: 500, color: '#475569' }}>{selectedLeaves.length} selected</span>
                            <button onClick={() => handleLeaveAction(selectedLeaves, 'Approved')} style={{ background: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', padding: '6px 16px', fontSize: '12px', fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <CheckSquare size={14} /> Approve All
                            </button>
                            <button onClick={() => handleLeaveAction(selectedLeaves, 'Rejected')} style={{ background: '#dc2626', color: '#fff', border: 'none', borderRadius: '6px', padding: '6px 16px', fontSize: '12px', fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <XCircle size={14} /> Reject All
                            </button>
                        </div>
                    )}
                </div>

                {/* Table Header Row */}
                <div style={{ display: 'flex', alignItems: 'stretch', background: '#fff', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                    <div style={{ width: '4px' }}></div>
                    <div style={{ padding: '0 16px', display: 'flex' }}>
                        <input type="checkbox" 
                            checked={selectedLeaves.length === filteredLeaves.length && filteredLeaves.length > 0} 
                            onChange={e => setSelectedLeaves(e.target.checked ? filteredLeaves.map(l => l.id) : [])} 
                            style={{ cursor: 'pointer', margin: 'auto', width: '16px', height: '16px', display: 'block' }}
                        />
                    </div>
                    <div style={{ flex: 1, padding: '12px 20px 12px 8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap', gap: '12px' }}>
                        <div style={{ flex: '0 1 200px', minWidth: '150px', fontSize: '11px', color: '#64748b', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Employee</div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(90px, 0.8fr) minmax(100px, 0.9fr) 84px 186px minmax(0, 1.3fr)', gap: '14px', flex: 1 }}>
                            <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Manager</div>
                            <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Type & Balance</div>
                            <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Amt / Duration</div>
                            <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Period</div>
                            <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Reason</div>
                        </div>
                        <div style={{ width: '176px', flexShrink: 0, fontSize: '11px', color: '#64748b', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'right' }}>Status & Action</div>
                    </div>
                </div>

                {filteredLeaves.map(leave => (
                    <Card key={leave.id} style={{ padding: '0', transition: 'transform 0.2s, box-shadow 0.2s', border: 'none', boxShadow: selectedLeaves.includes(leave.id) ? '0 0 0 2px #2563eb' : '0 4px 15px rgba(0, 0, 0, 0.03)', borderRadius: '12px', overflow: 'hidden' }} onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = selectedLeaves.includes(leave.id) ? '0 0 0 2px #2563eb, 0 8px 20px rgba(0, 0, 0, 0.06)' : '0 8px 20px rgba(0, 0, 0, 0.06)'; }} onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = selectedLeaves.includes(leave.id) ? '0 0 0 2px #2563eb' : '0 4px 15px rgba(0, 0, 0, 0.03)'; }}>
                        <div style={{ display: 'flex', alignItems: 'stretch' }}>
                            {/* Color strip */}
                            <div style={{ width: '4px', background: leave.status === 'Pending' ? '#f59e0b' : leave.status === 'Approved' ? '#22c55e' : '#ef4444', flexShrink: 0 }} />
                            <div style={{ padding: '0 16px', display: 'flex' }}>
                                <input type="checkbox" checked={selectedLeaves.includes(leave.id)} onChange={e => setSelectedLeaves(prev => e.target.checked ? [...prev, leave.id] : prev.filter(id => id !== leave.id))} style={{ cursor: 'pointer', margin: 'auto', width: '16px', height: '16px', display: 'block' }} />
                            </div>
                            <div style={{ flex: 1, padding: '16px 20px 16px 8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap', gap: '12px' }}>

                                {/* Employee info */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: '0 1 200px', minWidth: '150px' }}>
                                    <Avatar name={leave.emp} src={leave.avatar} size={40} />
                                    <div style={{ minWidth: 0 }}>
                                        <div style={{ fontWeight: 500, color: '#0f172a', fontSize: '13px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', textTransform: 'uppercase' }}>{leave.emp}</div>
                                        <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', textTransform: 'uppercase' }}>{leave.role}</div>
                                    </div>
                                </div>

                                {/* Type + details */}
                                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(90px, 0.8fr) minmax(100px, 0.9fr) 84px 186px minmax(0, 1.3fr)', gap: '14px', alignItems: 'center', flex: 1 }}>
                                    <div>
                                        <div style={{ fontWeight: 500, color: '#0f172a', fontSize: '12px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{leave.manager}</div>
                                        <div style={{ fontSize: '10px', color: '#64748b', fontWeight: 500, textTransform: 'uppercase' }}>Manager</div>
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: 500, color: '#2563eb', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{leave.type}</div>
                                        <div style={{ fontSize: '9px', fontWeight: 500, color: '#f59e0b', marginTop: '2px', background: '#fef3c7', padding: '2px 6px', borderRadius: '4px', display: 'inline-block' }}>{leave.balance}</div>
                                    </div>
                                    <div style={{ fontWeight: 500, color: '#0f172a', fontSize: '13px' }}>{leave.amount ? `₹${leave.amount}` : `${leave.days} Day${leave.days > 1 ? 's' : ''}`}</div>
                                    <div style={{ fontWeight: 500, color: '#475569', fontSize: '12px', whiteSpace: 'nowrap' }}>{!leave.amount ? `${leave.from} – ${leave.to}` : '-'}</div>
                                    <div style={{ color: '#475569', fontSize: '12px', fontWeight: 500, textTransform: 'uppercase', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        {leave.reason}
                                        {leave.hasAttachment && <Paperclip size={14} color="#2563eb" style={{ cursor: 'pointer' }} title="View Attachment" />}
                                    </div>
                                </div>

                                {/* Status + Action */}
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px', width: '176px', flexShrink: 0 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        {statusBadge(leave.status)}
                                        {leave.status === 'Pending' && (
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                <button title="Approve" onClick={() => handleLeaveAction(leave.id, 'Approved')} style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#dcfce7', color: '#166534', border: '1px solid #bbf7d0', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }} onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'} onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}>
                                                    <Check size={14} strokeWidth={3} />
                                                </button>
                                                <button title="Reject" onClick={() => handleLeaveAction(leave.id, 'Rejected')} style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#fee2e2', color: '#991b1b', border: '1px solid #fecaca', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }} onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'} onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}>
                                                    <X size={14} strokeWidth={3} />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                    <div style={{ fontSize: '9px', color: '#64748b', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'right' }}>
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
