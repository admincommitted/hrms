// AdvanceFormSection of EmployeeMaster (shown while "showAdvanceForm" is set).
// Split out of EmployeeMaster.jsx so no single file grows too large. Behaviour is unchanged.
import { CheckCircle2, CreditCard, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useEmployeeMaster } from '../context';

export default function AdvanceFormSection() {
    const {
        setShowAdvanceForm,
    } = useEmployeeMaster();

    return (
        <div className="tw:fixed tw:top-[64px] tw:left-0 tw:w-[100vw] tw:h-[calc(100vh_-_64px)] tw:z-[99999999] tw:flex tw:justify-end">
            {/* Backdrop */}
            <div onClick={() => setShowAdvanceForm(false)} className="tw:absolute tw:top-0 tw:left-0 tw:w-full tw:h-full tw:bg-[rgba(15,23,42,0.4)] tw:[backdrop-filter:blur(2px)] tw:[animation:fadeIn_0.3s_ease]"></div>

            {/* Drawer Panel */}
            <div className="tw:relative tw:w-[400px] tw:h-full tw:bg-white tw:[box-shadow:-10px_0_30px_rgba(0,0,0,0.1)] tw:flex tw:flex-col tw:[animation:slideInRight_0.3s_cubic-bezier(0.16,1,0.3,1)]">

                {/* Header */}
                <div className="tw:p-[24px] tw:bg-[#f8fafc] tw:flex tw:justify-between tw:items-center tw:[border-bottom:1px_solid_#e2e8f0]">
                    <div className="tw:flex tw:items-center tw:gap-[10px]">
                        <div className="tw:w-[32px] tw:h-[32px] tw:bg-[#eff6ff] tw:rounded-card tw:text-[#2563eb] tw:flex tw:items-center tw:justify-center"><CreditCard size={16}/></div>
                        <div>
                            <h3 className="tw:m-0 tw:text-[15px] tw:font-medium tw:text-[#0f172a] tw:tracking-[normal]">Grant Advance</h3>
                            <div className="tw:text-[12px] tw:text-[#64748b] tw:font-medium">Add to EMI Schedule</div>
                        </div>
                    </div>
                    <button onClick={() => setShowAdvanceForm(false)} className="tw:w-[28px] tw:h-[28px] tw:bg-white tw:rounded-[6px] tw:cursor-pointer tw:flex tw:items-center tw:justify-center tw:text-[#64748b] tw:[box-shadow:0_1px_2px_rgba(0,0,0,0.05)] tw:border tw:border-solid tw:border-[#e2e8f0]"><X size={14}/></button>
                </div>

                {/* Content Form */}
                <div className="tw:p-[24px] tw:flex-1 tw:overflow-y-auto tw:flex tw:flex-col tw:gap-[24px]">
                    <div>
                        <label className="tw:block tw:text-[12px]">Advance Amount (&#8377;)</label>
                        <input type="number" placeholder="e.g. 50000" className="tw:py-[12px] tw:px-[16px] tw:w-full tw:bg-[#f8fafc] tw:text-[13px] tw:[outline:none] tw:font-medium tw:box-border tw:focus:bg-white" />
                    </div>
                    <div>
                        <label className="tw:block tw:text-[12px]">Disbursement Date</label>
                        <input type="date" className="tw:py-[12px] tw:px-[16px] tw:w-full tw:bg-[#f8fafc] tw:text-[13px] tw:[outline:none] tw:font-medium tw:box-border tw:focus:bg-white" />
                    </div>
                    <div>
                        <label className="tw:block tw:text-[12px]">Monthly EMI Deduction (&#8377;)</label>
                        <input type="number" placeholder="e.g. 5000" className="tw:py-[12px] tw:px-[16px] tw:w-full tw:bg-[#f8fafc] tw:text-[13px] tw:[outline:none] tw:font-medium tw:box-border tw:focus:bg-white" />
                    </div>
                    <div>
                        <label className="tw:block tw:text-[12px]">Reason / Description</label>
                        <select className="tw:py-[12px] tw:px-[16px] tw:w-full tw:bg-[#f8fafc] tw:text-[13px] tw:[outline:none] tw:font-medium tw:box-border tw:focus:bg-white">
                            <option>Medical Emergency</option>
                            <option>Personal Loan</option>
                            <option>Wedding / Function</option>
                            <option>Travel Advance</option>
                        </select>
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="tw:p-[24px] tw:bg-white tw:flex tw:gap-[12px] tw:[border-top:1px_solid_#e2e8f0]">
                    <button onClick={() => setShowAdvanceForm(false)} className="tw:p-[12px] tw:flex-1 tw:bg-white tw:rounded-[8px] tw:font-medium tw:cursor-pointer tw:text-[#475569] tw:text-[12px] tw:border tw:border-solid tw:border-[#e2e8f0]">Cancel</button>
                    <button onClick={() => { setShowAdvanceForm(false); toast.success('Advance Granted & Added to deductions schedule!'); }} className="tw:p-[12px] tw:flex-[2] tw:bg-[#2563eb] tw:text-white tw:rounded-[8px] tw:font-medium tw:cursor-pointer tw:flex tw:items-center tw:justify-center tw:gap-[8px] tw:text-[12px] tw:[box-shadow:0_4px_10px_rgba(37,99,235,0.3)] tw:[border:none]">
                        <CheckCircle2 size={16}/> Approve 
                    </button>
                </div>
            </div>
        </div>
    );
}
