// SalaryEmployeeSection of HRModule (shown while "editingSalaryEmployee" is set).
// Split out of HRModule.jsx so no single file grows too large. Behaviour is unchanged.
import { X } from 'lucide-react';
import toast from 'react-hot-toast';
import { T } from '../shared';
import { useHRModule } from '../context';

export default function SalaryEmployeeSection() {
    const {
        editingSalaryEmployee,
        setEditingSalaryEmployee,
    } = useHRModule();

    return (
        <div className="tw:fixed tw:top-0 tw:left-0 tw:right-0 tw:bottom-0 tw:bg-[rgba(15,23,42,0.6)] tw:[backdrop-filter:blur(4px)] tw:z-[9999] tw:flex tw:items-center tw:justify-center tw:[animation:fadeIn_0.2s_ease]">
            <div className="tw:bg-[#fff] tw:rounded-[16px] tw:w-[400px] tw:max-w-[90%] tw:[box-shadow:0_25px_50px_-12px_rgba(0,0,0,0.25)] tw:overflow-hidden">
                <div className="tw:py-[20px] tw:px-[24px] tw:[border-bottom:1px_solid_#e2e8f0] tw:flex tw:justify-between tw:items-center">
                    <h3 className="tw:m-0 tw:text-[18px] tw:font-medium tw:text-[#0f172a]">Edit Adjustments</h3>
                    <button onClick={() => setEditingSalaryEmployee(null)} className="tw:[background:none] tw:[border:none] tw:cursor-pointer tw:text-[#64748b]"><X size={20}/></button>
                </div>
                <div className="tw:p-[24px] tw:flex tw:flex-col tw:gap-[16px]">
                    <div className="tw:p-[12px] tw:bg-[#f8fafc] tw:rounded-[8px] tw:[border:1px_solid_#e2e8f0] tw:text-[13px] tw:text-[#475569]">
                        Editing payroll for <strong>{editingSalaryEmployee.name}</strong> ({editingSalaryEmployee.id})
                    </div>

                    <div>
                        <label className="tw:block">Add Bonus / Arrears (₹)</label>
                        <input type="number" placeholder="0" className="tw:w-full tw:py-[10px] tw:px-[14px] tw:rounded-[8px] tw:text-[14px] tw:[outline:none]" style={{ border: '1px solid #cbd5e1' }} />
                    </div>
                    <div>
                        <label className="tw:block">Ad-hoc Deduction (₹)</label>
                        <input type="number" placeholder="0" className="tw:w-full tw:py-[10px] tw:px-[14px] tw:rounded-[8px] tw:text-[14px] tw:[outline:none]" style={{ border: '1px solid #cbd5e1' }} />
                    </div>
                    <div>
                        <label className="tw:block">Remarks</label>
                        <input type="text" placeholder="Reason for adjustment" className="tw:w-full tw:py-[10px] tw:px-[14px] tw:rounded-[8px] tw:text-[14px] tw:[outline:none]" style={{ border: '1px solid #cbd5e1' }} />
                    </div>
                </div>
                <div className="tw:py-[16px] tw:px-[24px] tw:bg-[#f8fafc] tw:[border-top:1px_solid_#e2e8f0] tw:flex tw:justify-end tw:gap-[12px]">
                    <button onClick={() => setEditingSalaryEmployee(null)} className="tw:py-[8px] tw:px-[16px] tw:bg-[#fff] tw:[border:1px_solid_#cbd5e1] tw:rounded-[8px] tw:font-medium tw:text-[#475569] tw:cursor-pointer">Cancel</button>
                    <button onClick={() => { 
                        toast.success('Adjustments saved! Net Pay updated.');
                        setEditingSalaryEmployee(null);
                    }} className="tw:py-[8px] tw:px-[24px] tw:bg-[#2563eb] tw:[border:none] tw:rounded-[8px] tw:font-medium tw:text-[#fff] tw:cursor-pointer">
                        Save Changes
                    </button>
                </div>
            </div>
        </div>
    );
}
