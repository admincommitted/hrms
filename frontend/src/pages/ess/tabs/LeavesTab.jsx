// "leaves" tab of EmployeePortal.
// Split out of EmployeePortal.jsx so no single file grows too large. Behaviour is unchanged.
import { useEmployeePortal } from '../context';
import { cn } from '@/lib/utils';

export default function LeavesTab() {
    const {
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
        <div className="tw:flex tw:flex-col tw:gap-[20px]">
        <div className="tw:grid tw:grid-cols-[repeat(4,1fr)] tw:gap-[16px]">
        {[
        { label: 'Total Allotted', val: totalAllotted + ' Days', bg: '#fff', border: '1px solid #e2e8f0', color: '#0f172a' }, 
        { label: 'Leaves Taken', val: totalTaken + ' Days', bg: '#fff', border: '1px solid #e2e8f0', color: '#0f172a' }, 
        { label: 'Available Balance', val: totalBalance + ' Days', bg: '#fce7f3', border: '1px solid #fbcfe8', color: '#9d174d' }, 
        { label: 'Loss of Pay (LWP)', val: totalLWP + ' Days', bg: '#fff', border: '1px solid #e2e8f0', color: '#dc2626' }
        ].map((kpi, i) => (
        <div key={i} className="tw:p-[16px] tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)]" style={{ background: kpi.bg, border: kpi.border }}>
        <div className={cn('tw:mb-[4px] tw:text-[11px] tw:font-medium', i === 2 ? 'tw:text-[#9d174d]' : 'tw:text-[#64748b]')}>{kpi.label}</div>
        <div className="tw:text-[20px] tw:font-medium" style={{ color: kpi.color }}>{kpi.val}</div>
        </div>
        ))}
        </div>
        <div className="tw:grid tw:grid-cols-[300px_1fr] tw:gap-[20px]">
        <div className="tw:p-[16px] tw:bg-white tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:border tw:border-solid tw:border-[#e2e8f0]">
        <h3 className="tw:mx-0 tw:mt-0 tw:mb-[16px] tw:text-[13px] tw:font-medium tw:text-[#1e293b] tw:tracking-[0.5px]">Apply for Leave / Request</h3>
        <form onSubmit={handleApplyLeave}>
        <div className="tw:mb-[16px]">
        <label className="tw:block">Leave / Request Type</label>
        <select className="tw:py-[8px] tw:px-[12px] tw:w-full tw:rounded-[4px] tw:text-[12px] tw:text-[#334155] tw:box-border tw:[outline:none] tw:border tw:border-solid tw:border-[#cbd5e1] tw:focus:[border-color:var(--primary-color-start,#3b82f6)]" required value={leaveType} onChange={e => setLeaveType(e.target.value)}>
         <option value="">-- Select Type --</option>
         {leaveBalances.map(lb => (
             <option key={lb.leave_type_id} value={lb.leave_type_id}>{lb.leave_name}</option>
         ))}
        </select>
        {leaveType && (
         <div className={cn('tw:mt-[4px] tw:text-[10px] tw:font-medium', currentLeaveBalance > 0 ? 'tw:text-[#16a34a]' : 'tw:text-[#dc2626]')}>
             Available Balance: {currentLeaveBalance} Days
         </div>
        )}
        </div>
        <div className="tw:mb-[16px]">
        <label className="tw:block">From Date</label>
        <input type="date" required className="tw:py-[8px] tw:px-[12px] tw:w-full tw:rounded-[4px] tw:text-[12px] tw:text-[#334155] tw:box-border tw:[outline:none] tw:border tw:border-solid tw:border-[#cbd5e1] tw:focus:[border-color:var(--primary-color-start,#3b82f6)]" value={leaveForm.fromDate} onChange={e => setLeaveForm({...leaveForm, fromDate: e.target.value})} />
        </div>
        <div className="tw:mb-[16px]">
        <label className="tw:block">To Date</label>
        <input type="date" required className="tw:py-[8px] tw:px-[12px] tw:w-full tw:rounded-[4px] tw:text-[12px] tw:text-[#334155] tw:box-border tw:[outline:none] tw:border tw:border-solid tw:border-[#cbd5e1] tw:focus:[border-color:var(--primary-color-start,#3b82f6)]" value={leaveForm.toDate} onChange={e => setLeaveForm({...leaveForm, toDate: e.target.value})} />
        </div>
        <div className="tw:mb-[16px]">
        <label className="tw:block">Handover To (Backup)</label>
        <select className="tw:py-[8px] tw:px-[12px] tw:w-full tw:rounded-[4px] tw:text-[12px] tw:text-[#334155] tw:box-border tw:[outline:none] tw:border tw:border-solid tw:border-[#cbd5e1] tw:focus:[border-color:var(--primary-color-start,#3b82f6)]" value={leaveForm.handoverTo} onChange={e => setLeaveForm({...leaveForm, handoverTo: e.target.value})}>
         <option value="">-- Select Alternative Employee --</option>
         {allEmployees.map(emp => (
             <option key={emp.emp_id} value={emp.full_name}>{emp.full_name}</option>
         ))}
        </select>
        </div>
        <div className="tw:mb-[24px]">
        <label className="tw:block">Reason</label>
        <textarea rows={3} required className="tw:py-[8px] tw:px-[12px] tw:w-full tw:rounded-[4px] tw:text-[12px] tw:text-[#334155] tw:box-border tw:[outline:none] tw:border tw:border-solid tw:border-[#cbd5e1] tw:focus:[border-color:var(--primary-color-start,#3b82f6)]" placeholder="Brief description..." value={leaveForm.reason} onChange={e => setLeaveForm({...leaveForm, reason: e.target.value})}></textarea>
        </div>
        <button type="submit" disabled={!canSubmit && leaveType} className={cn('tw:py-[8px] tw:px-[16px] tw:bg-[#db2777] tw:text-white tw:rounded-[4px] tw:text-[12px] tw:font-medium tw:flex tw:items-center tw:gap-[6px] tw:w-full tw:justify-center tw:[border:none]', !canSubmit && leaveType ? 'tw:opacity-[0.5] tw:cursor-not-allowed' : 'tw:opacity-[1] tw:cursor-pointer')}>
        {(!canSubmit && leaveType) ? 'Insufficient Balance' : 'Submit Request'}
        </button>
        </form>
        </div>
        <div className="tw:p-[16px] tw:bg-white tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:border tw:border-solid tw:border-[#e2e8f0]">
        <div className="tw:mb-[20px] tw:flex tw:justify-between tw:items-center">
        <h3 className="tw:m-0 tw:text-[13px] tw:font-medium tw:text-[#1e293b] tw:tracking-[0.5px]">Leave History</h3>
        </div>
        <table className="tw:w-full tw:[border-collapse:collapse] tw:min-w-[600px]">
        <thead>
        <tr><th className="tw:text-left tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">Type</th><th className="tw:text-left tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">Duration</th><th className="tw:text-left tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">Reason & Backup</th><th className="tw:text-left tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">Applied On</th><th className="tw:text-left tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">Status</th></tr>
        </thead>
        <tbody>
        {leaveHistory.length === 0 ? (
         <tr><td colSpan="5" className="tw:text-center tw:text-[#64748b]">No leave history found.</td></tr>
        ) : leaveHistory.map((req, i) => {
         const statColor = req.status === 'APPROVED' ? '#166534' : req.status === 'PENDING' ? '#92400e' : '#991b1b';
         const statBg = req.status === 'APPROVED' ? '#dcfce7' : req.status === 'PENDING' ? '#fef3c7' : '#fee2e2';
         const startStr = new Date(req.from_date).toLocaleDateString('en-IN', {day:'2-digit', month:'short', year:'numeric'});
         const endStr = new Date(req.to_date).toLocaleDateString('en-IN', {day:'2-digit', month:'short', year:'numeric'});
         const appliedStr = new Date(req.applied_on).toLocaleDateString('en-IN', {day:'2-digit', month:'short', year:'numeric'});

         return (
             <tr key={i} className="tw:[border-bottom:1px_solid_#f1f5f9]">
                 <td className="tw:font-medium tw:text-[#334155] tw:[border-bottom:1px_solid_#f1f5f9]">{req.leave_name}</td>
                 <td className="tw:text-[#64748b] tw:[border-bottom:1px_solid_#f1f5f9]">{startStr} - {endStr}<br/><span className="tw:text-[11px] tw:text-[#0f172a] tw:font-medium">{req.total_days} Days</span></td>
                 <td className="tw:text-[#64748b] tw:[border-bottom:1px_solid_#f1f5f9]">
                     <div className="tw:mb-[4px] tw:text-[#0f172a] tw:font-medium">{req.reason}</div>
                     <div className="tw:text-[10px] tw:text-[#94a3b8] tw:font-medium">BACKUP: {req.handover_to_name || req.handover_to || 'N/A'}</div>
                 </td>
                 <td className="tw:text-[#64748b] tw:[border-bottom:1px_solid_#f1f5f9]">{appliedStr}</td>
                 <td className="tw:text-[#334155] tw:[border-bottom:1px_solid_#f1f5f9]">
                     <span className="tw:py-[4px] tw:px-[10px] tw:rounded-[12px] tw:text-[10px] tw:font-medium" style={{ background: statBg, color: statColor }}>{req.status}</span>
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
