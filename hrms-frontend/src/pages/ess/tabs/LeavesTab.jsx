// "leaves" tab of EmployeePortal.
// Split out of EmployeePortal.jsx so no single file grows too large. Behaviour is unchanged.
import { useEmployeePortal } from '../context';

export default function LeavesTab() {
    const {
        T,
        allEmployees,
        handleApplyLeave,
        leaveBalances,
        leaveForm,
        leaveHistory,
        leaveType,
        setLeaveForm,
        setLeaveType,
    } = useEmployeePortal();

    return (
        (() => {
        const totalAllotted = leaveBalances.reduce((sum, lb) => sum + lb.entitled_days, 0);
        const totalTaken = leaveBalances.reduce((sum, lb) => sum + lb.used_days, 0);
        const totalBalance = leaveBalances.reduce((sum, lb) => sum + lb.balance_days, 0);
        const totalLWP = leaveHistory.filter(h => h.status === 'Approved' && h.leave_name === 'LWP').reduce((sum, h) => sum + h.total_days, 0);

        const selLeave = leaveBalances.find(l => String(l.leave_type_id) === String(leaveType));
        const currentLeaveBalance = selLeave ? selLeave.balance_days : 0;
        const canSubmit = currentLeaveBalance > 0 || (selLeave && selLeave.leave_name?.includes('LWP'));

        return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
        {[
        { label: 'Total Allotted', val: totalAllotted + ' Days', bg: '#fff', border: T.card.border, color: '#0f172a' }, 
        { label: 'Leaves Taken', val: totalTaken + ' Days', bg: '#fff', border: T.card.border, color: '#0f172a' }, 
        { label: 'Available Balance', val: totalBalance + ' Days', bg: '#fce7f3', border: '1px solid #fbcfe8', color: '#9d174d' }, 
        { label: 'Loss of Pay (LWP)', val: totalLWP + ' Days', bg: '#fff', border: T.card.border, color: '#dc2626' }
        ].map((kpi, i) => (
        <div key={i} style={{...T.card, background: kpi.bg, border: kpi.border}}>
        <div style={{ fontSize: '11px', fontWeight: '500', color: i === 2 ? '#9d174d' : T.textLight, textTransform: 'uppercase', marginBottom: '4px' }}>{kpi.label}</div>
        <div style={{ fontSize: '20px', fontWeight: '500', color: kpi.color }}>{kpi.val}</div>
        </div>
        ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '20px' }}>
        <div style={T.card}>
        <h3 style={T.header}>Apply for Leave / Request</h3>
        <form onSubmit={handleApplyLeave}>
        <div style={{ marginBottom: '16px' }}>
        <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: T.textLight, marginBottom: '6px', textTransform: 'uppercase' }}>Leave / Request Type</label>
        <select style={T.input} required value={leaveType} onChange={e => setLeaveType(e.target.value)}>
         <option value="">-- Select Type --</option>
         {leaveBalances.map(lb => (
             <option key={lb.leave_type_id} value={lb.leave_type_id}>{lb.leave_name}</option>
         ))}
        </select>
        {leaveType && (
         <div style={{ fontSize: '10px', fontWeight: '500', color: currentLeaveBalance > 0 ? '#16a34a' : '#dc2626', marginTop: '4px', textTransform: 'uppercase' }}>
             Available Balance: {currentLeaveBalance} Days
         </div>
        )}
        </div>
        <div style={{ marginBottom: '16px' }}>
        <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: T.textLight, marginBottom: '6px', textTransform: 'uppercase' }}>From Date</label>
        <input type="date" required style={T.input} value={leaveForm.fromDate} onChange={e => setLeaveForm({...leaveForm, fromDate: e.target.value})} />
        </div>
        <div style={{ marginBottom: '16px' }}>
        <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: T.textLight, marginBottom: '6px', textTransform: 'uppercase' }}>To Date</label>
        <input type="date" required style={T.input} value={leaveForm.toDate} onChange={e => setLeaveForm({...leaveForm, toDate: e.target.value})} />
        </div>
        <div style={{ marginBottom: '16px' }}>
        <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: T.textLight, marginBottom: '6px', textTransform: 'uppercase' }}>Handover To (Backup)</label>
        <select style={T.input} value={leaveForm.handoverTo} onChange={e => setLeaveForm({...leaveForm, handoverTo: e.target.value})}>
         <option value="">-- Select Alternative Employee --</option>
         {allEmployees.map(emp => (
             <option key={emp.emp_id} value={emp.full_name}>{emp.full_name}</option>
         ))}
        </select>
        </div>
        <div style={{ marginBottom: '24px' }}>
        <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: T.textLight, marginBottom: '6px', textTransform: 'uppercase' }}>Reason</label>
        <textarea rows={3} required style={T.input} placeholder="Brief description..." value={leaveForm.reason} onChange={e => setLeaveForm({...leaveForm, reason: e.target.value})}></textarea>
        </div>
        <button type="submit" disabled={!canSubmit && leaveType} style={{...T.btnPrimary, width: '100%', justifyContent: 'center', opacity: (!canSubmit && leaveType) ? 0.5 : 1, cursor: (!canSubmit && leaveType) ? 'not-allowed' : 'pointer'}}>
        {(!canSubmit && leaveType) ? 'Insufficient Balance' : 'Submit Request'}
        </button>
        </form>
        </div>
        <div style={T.card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 style={{...T.header, margin: 0}}>Leave History</h3>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '600px' }}>
        <thead>
        <tr><th style={T.th}>Type</th><th style={T.th}>Duration</th><th style={T.th}>Reason & Backup</th><th style={T.th}>Applied On</th><th style={T.th}>Status</th></tr>
        </thead>
        <tbody>
        {leaveHistory.length === 0 ? (
         <tr><td colSpan="5" style={{ textAlign: 'center', padding: '32px', color: '#64748b', fontSize: '13px' }}>No leave history found.</td></tr>
        ) : leaveHistory.map((req, i) => {
         const statColor = req.status === 'APPROVED' ? '#166534' : req.status === 'PENDING' ? '#92400e' : '#991b1b';
         const statBg = req.status === 'APPROVED' ? '#dcfce7' : req.status === 'PENDING' ? '#fef3c7' : '#fee2e2';
         const startStr = new Date(req.from_date).toLocaleDateString('en-IN', {day:'2-digit', month:'short', year:'numeric'});
         const endStr = new Date(req.to_date).toLocaleDateString('en-IN', {day:'2-digit', month:'short', year:'numeric'});
         const appliedStr = new Date(req.applied_on).toLocaleDateString('en-IN', {day:'2-digit', month:'short', year:'numeric'});

         return (
             <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                 <td style={{...T.td, fontWeight: '500', color: '#334155', textTransform: 'uppercase'}}>{req.leave_name}</td>
                 <td style={{...T.td, color: '#64748b'}}>{startStr} - {endStr}<br/><span style={{fontSize:'11px', color:'#0f172a', fontWeight:'500'}}>{req.total_days} Days</span></td>
                 <td style={{...T.td, color: '#64748b', fontSize: '12px'}}>
                     <div style={{color: '#0f172a', fontWeight: '500', marginBottom: '4px'}}>{req.reason}</div>
                     <div style={{fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: '500'}}>BACKUP: {req.handover_to_name || req.handover_to || 'N/A'}</div>
                 </td>
                 <td style={{...T.td, color: '#64748b'}}>{appliedStr}</td>
                 <td style={T.td}>
                     <span style={{ padding: '4px 10px', borderRadius: '12px', fontSize: '10px', fontWeight: 500, background: statBg, color: statColor }}>{req.status}</span>
                 </td>
             </tr>
         );
        })}
        </tbody>
        </table>
        </div>
        </div>
        </div>
        );
        })()
    );
}
