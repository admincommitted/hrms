// LeaveProcessModal of HRModule (shown while "leaveProcessModal" is set).
// Split out of HRModule.jsx so no single file grows too large. Behaviour is unchanged.
import { CalendarClock, PlayCircle, X } from 'lucide-react';
import { useHRModule } from '../context';

export default function LeaveProcessModal() {
    const {
        handleLeaveEncashmentProcess,
        setLeaveProcessModal,
    } = useHRModule();

    return (
        <div className="tw:fixed tw:top-0 tw:left-0 tw:w-[100vw] tw:h-[100vh] tw:bg-[rgba(15,23,42,0.6)] tw:z-[99999] tw:flex tw:items-stretch tw:justify-end tw:p-0">
            <div className="tw:w-[500px] tw:bg-[#fff] tw:rounded-[16px] tw:flex tw:flex-col tw:overflow-hidden tw:[box-shadow:0_25px_50px_-12px_rgba(0,0,0,0.5)] tw:[animation:slideIn_0.3s_forwards]">
                <div className="tw:py-[20px] tw:px-[24px] tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0] tw:flex tw:justify-between tw:items-center">
                    <h2 className="tw:m-0 tw:text-[16px] tw:font-medium tw:text-[#0f172a] tw:flex tw:items-center tw:gap-[8px]"><CalendarClock size={18} color="#16a34a"/> Process Leave Encashment</h2>
                    <button onClick={() => setLeaveProcessModal(false)} className="tw:bg-transparent tw:[border:none] tw:cursor-pointer tw:text-[#64748b]"><X size={20} /></button>
                </div>
                <div className="tw:p-[24px] tw:flex-1">
                    <div className="tw:p-[16px] tw:bg-[#f0fdf4] tw:rounded-[8px] tw:[border:1px_solid_#bbf7d0] tw:mb-[20px] tw:text-[#166534] tw:text-[13px] tw:font-medium">
                        Proceeding will lock the current leave balances, transfer up to the maximum allowed carry forward to the next year, and prepare the encashment payout file for payroll processing.
                    </div>
                    <div className="tw:grid tw:grid-cols-[1fr_1fr] tw:gap-[16px] tw:mb-[20px]">
                        <div className="tw:p-[12px] tw:[border:1px_solid_#e2e8f0] tw:rounded-[8px] tw:text-center">
                            <div className="tw:text-[11px] tw:font-medium tw:text-[#64748b]">Eligible Employees</div>
                            <div className="tw:text-[24px] tw:font-medium tw:text-[#0f172a] tw:mt-[4px]">86</div>
                        </div>
                        <div className="tw:p-[12px] tw:[border:1px_solid_#e2e8f0] tw:rounded-[8px] tw:text-center">
                            <div className="tw:text-[11px] tw:font-medium tw:text-[#64748b]">Est. Payout</div>
                            <div className="tw:text-[24px] tw:font-medium tw:text-[#16a34a] tw:mt-[4px]">₹4,25,000</div>
                        </div>
                    </div>
                    <div>
                        <label className="tw:block">Action on Payout</label>
                        <select className="tw:w-full tw:py-[10px] tw:px-[12px] tw:rounded-[8px] tw:text-[13px] tw:[outline:none] tw:bg-[#fff] tw:font-medium" style={{ border: '1px solid #cbd5e1' }}>
                            <option>Add to Upcoming Payroll (Sep 2026)</option>
                            <option>Process as Off-cycle Payment</option>
                        </select>
                    </div>
                </div>
                <div className="tw:py-[16px] tw:px-[24px] tw:bg-[#f8fafc] tw:[border-top:1px_solid_#e2e8f0] tw:flex tw:justify-end tw:gap-[12px]">
                    <button onClick={() => setLeaveProcessModal(false)} className="tw:py-[8px] tw:px-[16px] tw:bg-[#fff] tw:[border:1px_solid_#cbd5e1] tw:rounded-[8px] tw:font-medium tw:text-[#475569] tw:cursor-pointer">Cancel</button>
                    <button onClick={handleLeaveEncashmentProcess} className="tw:py-[8px] tw:px-[24px] tw:bg-[#16a34a] tw:text-[#fff] tw:[border:none] tw:rounded-[8px] tw:font-medium tw:cursor-pointer tw:flex tw:items-center tw:gap-[6px]"><PlayCircle size={16}/> Confirm & Process</button>
                </div>
            </div>
        </div>
    );
}
