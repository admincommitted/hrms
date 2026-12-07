// "approvals" tab of EmployeePortal.
// Split out of EmployeePortal.jsx so no single file grows too large. Behaviour is unchanged.
import { Check, X } from 'lucide-react';
import { useEmployeePortal } from '../context';

export default function ApprovalsTab() {
    const {
        T,
        actionedLeaves,
        handleApprove,
        handleReject,
        pendingLeaves,
    } = useEmployeePortal();

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={T.card}>
                <h3 style={{...T.header, margin: '0 0 20px 0'}}>Leave Requests Pending Approval</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '700px' }}>
                    <thead>
                        <tr><th style={T.th}>Employee</th><th style={T.th}>Leave Type</th><th style={T.th}>Duration</th><th style={T.th}>Reason & Backup</th><th style={T.th}>Requested On</th><th style={{...T.th, textAlign: 'center'}}>Action</th></tr>
                    </thead>
                    <tbody>
                        {pendingLeaves.length === 0 ? <tr><td colSpan="6" style={{ textAlign: 'center', padding: '32px', color: '#64748b', fontSize: '13px' }}>No pending requests.</td></tr> : pendingLeaves.map((req, i) => (
                            <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                <td style={{...T.td, fontWeight: '500', color: '#334155'}}>{req.name}</td>
                                <td style={{...T.td, fontWeight: '500', color: '#d97706', fontSize: '11px', textTransform: 'uppercase'}}><span style={{ background: '#fef3c7', padding: '4px 8px', borderRadius: '4px' }}>{req.type}</span></td>
                                <td style={{...T.td, color: '#64748b', fontSize: '12px'}}>{req.duration}</td>
                                <td style={{...T.td, color: '#64748b', fontSize: '12px'}}>{req.reason}<br/><span style={{fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase'}}>Backup: {req.backup}</span></td>
                                <td style={{...T.td, color: '#64748b', fontSize: '12px'}}>{req.requestedOn}</td>
                                <td style={{...T.td, textAlign: 'center'}}>
                                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                                        <button onClick={() => handleApprove(req)} style={{ padding: '6px 12px', fontSize: '11px', background: '#22c55e', border: 'none', color: '#fff', borderRadius: '4px', cursor: 'pointer', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '4px' }}><Check size={12}/> Approve</button>
                                        <button onClick={() => handleReject(req)} style={{ padding: '6px 12px', fontSize: '11px', background: '#ef4444', border: 'none', color: '#fff', borderRadius: '4px', cursor: 'pointer', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '4px' }}><X size={12}/> Reject</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div style={T.card}>
                <h3 style={{...T.header, margin: '0 0 20px 0'}}>Past Approval History</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '700px' }}>
                    <thead>
                        <tr><th style={T.th}>Employee</th><th style={T.th}>Leave Type</th><th style={T.th}>Duration</th><th style={T.th}>Reason & Backup</th><th style={T.th}>Requested On</th><th style={T.th}>Action Taken</th></tr>
                    </thead>
                    <tbody>
                        {actionedLeaves.length === 0 ? <tr><td colSpan="6" style={{ textAlign: 'center', padding: '32px', color: '#64748b', fontSize: '13px' }}>No history.</td></tr> : actionedLeaves.map((req, i) => (
                            <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                <td style={{...T.td, fontWeight: '500', color: '#334155'}}>{req.name}</td>
                                <td style={{...T.td, fontWeight: '500', color: '#d97706', fontSize: '11px', textTransform: 'uppercase'}}><span style={{ background: '#fef3c7', padding: '4px 8px', borderRadius: '4px' }}>{req.type}</span></td>
                                <td style={{...T.td, color: '#64748b', fontSize: '12px'}}>{req.duration}</td>
                                <td style={{...T.td, color: '#64748b', fontSize: '12px'}}>{req.reason}<br/><span style={{fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase'}}>Backup: {req.backup}</span></td>
                                <td style={{...T.td, color: '#64748b', fontSize: '12px'}}>{req.requestedOn}</td>
                                <td style={T.td}>
                                    <div style={{ color: req.actionType === 'Approved' ? '#16a34a' : '#dc2626', fontWeight: 500, fontSize: '11px', textTransform: 'uppercase' }}>{req.actionType}</div>
                                    <div style={{ fontSize: '10px', color: '#94a3b8' }}>{req.actionOn}</div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
