// "approvals" tab of EmployeePortal.
// Split out of EmployeePortal.jsx so no single file grows too large. Behaviour is unchanged.
import { Check, X } from 'lucide-react';
import { useEmployeePortal } from '../context';
import { cn } from '@/lib/utils';

export default function ApprovalsTab() {
    const {
        actionedLeaves,
        handleApprove,
        handleReject,
        pendingLeaves,
    } = useEmployeePortal();

    return (
        <div className="tw:flex tw:flex-col tw:gap-[20px]">
            <div className="tw:p-[16px] tw:bg-white tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:border tw:border-solid tw:border-[#e2e8f0]">
                <h3 className="tw:mx-0 tw:mt-0 tw:mb-[20px] tw:text-[13px] tw:font-medium tw:text-[#1e293b] tw:tracking-[0.5px]">Leave Requests Pending Approval</h3>
                <table className="tw:w-full tw:[border-collapse:collapse] tw:min-w-[700px]">
                    <thead>
                        <tr><th className="tw:text-left tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">Employee</th><th className="tw:text-left tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">Leave Type</th><th className="tw:text-left tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">Duration</th><th className="tw:text-left tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">Reason & Backup</th><th className="tw:text-left tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">Requested On</th><th className="tw:bg-[#f8fafc] tw:text-center tw:[border-bottom:1px_solid_#e2e8f0]">Action</th></tr>
                    </thead>
                    <tbody>
                        {pendingLeaves.length === 0 ? <tr><td colSpan="6" className="tw:text-center tw:text-[#64748b]">No pending requests.</td></tr> : pendingLeaves.map((req, i) => (
                            <tr key={i} className="tw:[border-bottom:1px_solid_#f1f5f9]">
                                <td className="tw:font-medium tw:text-[#334155] tw:[border-bottom:1px_solid_#f1f5f9]">{req.name}</td>
                                <td className="tw:font-medium tw:text-[#d97706] tw:[border-bottom:1px_solid_#f1f5f9]"><span className="tw:py-[4px] tw:px-[8px] tw:bg-[#fef3c7] tw:rounded-[4px]">{req.type}</span></td>
                                <td className="tw:text-[#64748b] tw:[border-bottom:1px_solid_#f1f5f9]">{req.duration}</td>
                                <td className="tw:text-[#64748b] tw:[border-bottom:1px_solid_#f1f5f9]">{req.reason}<br/><span className="tw:text-[10px] tw:text-[#94a3b8]">Backup: {req.backup}</span></td>
                                <td className="tw:text-[#64748b] tw:[border-bottom:1px_solid_#f1f5f9]">{req.requestedOn}</td>
                                <td className="tw:text-[#334155] tw:text-center tw:[border-bottom:1px_solid_#f1f5f9]">
                                    <div className="tw:flex tw:gap-[8px] tw:justify-center">
                                        <button onClick={() => handleApprove(req)} className="tw:py-[6px] tw:px-[12px] tw:text-[11px] tw:bg-[#22c55e] tw:text-white tw:rounded-[4px] tw:cursor-pointer tw:font-medium tw:flex tw:items-center tw:gap-[4px] tw:[border:none]"><Check size={12}/> Approve</button>
                                        <button onClick={() => handleReject(req)} className="tw:py-[6px] tw:px-[12px] tw:text-[11px] tw:bg-[#ef4444] tw:text-white tw:rounded-[4px] tw:cursor-pointer tw:font-medium tw:flex tw:items-center tw:gap-[4px] tw:[border:none]"><X size={12}/> Reject</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="tw:p-[16px] tw:bg-white tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:border tw:border-solid tw:border-[#e2e8f0]">
                <h3 className="tw:mx-0 tw:mt-0 tw:mb-[20px] tw:text-[13px] tw:font-medium tw:text-[#1e293b] tw:tracking-[0.5px]">Past Approval History</h3>
                <table className="tw:w-full tw:[border-collapse:collapse] tw:min-w-[700px]">
                    <thead>
                        <tr><th className="tw:text-left tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">Employee</th><th className="tw:text-left tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">Leave Type</th><th className="tw:text-left tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">Duration</th><th className="tw:text-left tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">Reason & Backup</th><th className="tw:text-left tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">Requested On</th><th className="tw:text-left tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">Action Taken</th></tr>
                    </thead>
                    <tbody>
                        {actionedLeaves.length === 0 ? <tr><td colSpan="6" className="tw:text-center tw:text-[#64748b]">No history.</td></tr> : actionedLeaves.map((req, i) => (
                            <tr key={i} className="tw:[border-bottom:1px_solid_#f1f5f9]">
                                <td className="tw:font-medium tw:text-[#334155] tw:[border-bottom:1px_solid_#f1f5f9]">{req.name}</td>
                                <td className="tw:font-medium tw:text-[#d97706] tw:[border-bottom:1px_solid_#f1f5f9]"><span className="tw:py-[4px] tw:px-[8px] tw:bg-[#fef3c7] tw:rounded-[4px]">{req.type}</span></td>
                                <td className="tw:text-[#64748b] tw:[border-bottom:1px_solid_#f1f5f9]">{req.duration}</td>
                                <td className="tw:text-[#64748b] tw:[border-bottom:1px_solid_#f1f5f9]">{req.reason}<br/><span className="tw:text-[10px] tw:text-[#94a3b8]">Backup: {req.backup}</span></td>
                                <td className="tw:text-[#64748b] tw:[border-bottom:1px_solid_#f1f5f9]">{req.requestedOn}</td>
                                <td className="tw:text-[#334155] tw:[border-bottom:1px_solid_#f1f5f9]">
                                    <div className={cn('tw:font-medium tw:text-[11px]', req.actionType === 'Approved' ? 'tw:text-[#16a34a]' : 'tw:text-[#dc2626]')}>{req.actionType}</div>
                                    <div className="tw:text-[10px] tw:text-[#94a3b8]">{req.actionOn}</div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
