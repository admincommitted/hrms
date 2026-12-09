// TaxRecalcModal of HRModule (shown while "taxRecalcModal" is set).
// Split out of HRModule.jsx so no single file grows too large. Behaviour is unchanged.
import { Landmark, X } from 'lucide-react';
import { useHRModule } from '../context';

export default function TaxRecalcModal() {
    const {
        employees,
        handleTdsRecalculate,
        setTaxRecalcModal,
    } = useHRModule();

    return (
        <div className="tw:fixed tw:top-0 tw:left-0 tw:w-[100vw] tw:h-[100vh] tw:bg-[rgba(15,23,42,0.6)] tw:z-[99999] tw:flex tw:items-stretch tw:justify-end tw:p-0">
            <div className="tw:w-[450px] tw:bg-[#fff] tw:rounded-[16px] tw:flex tw:flex-col tw:overflow-hidden tw:[box-shadow:0_25px_50px_-12px_rgba(0,0,0,0.5)] tw:[animation:slideIn_0.3s_forwards]">
                <div className="tw:py-[20px] tw:px-[24px] tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0] tw:flex tw:justify-between tw:items-center">
                    <h2 className="tw:m-0 tw:text-[16px] tw:font-medium tw:text-[#0f172a] tw:flex tw:items-center tw:gap-[8px]"><Landmark size={18} color="#2563eb"/> Recalculate TDS</h2>
                    <button onClick={() => setTaxRecalcModal(false)} className="tw:bg-transparent tw:[border:none] tw:cursor-pointer tw:text-[#64748b]"><X size={20} /></button>
                </div>
                <div className="tw:p-[24px] tw:flex-1">
                    <div className="tw:p-[16px] tw:bg-[#eff6ff] tw:rounded-[8px] tw:[border:1px_solid_#bfdbfe] tw:mb-[20px] tw:text-[#2563eb] tw:text-[13px] tw:font-medium">
                        This process will evaluate salary structure changes, recent bonuses, and declared investments to compute the updated TDS for FY 2026-27 for <strong>{employees.filter(e => e.status === 'Active').length} active employees</strong>.
                    </div>
                    <label className="tw:flex tw:items-center tw:gap-[10px]">
                        <input type="checkbox" defaultChecked className="tw:w-[16px] tw:h-[16px]" /> Auto-adjust deductions in next payroll
                    </label>
                    <label className="tw:flex tw:items-center tw:gap-[10px]">
                        <input type="checkbox" defaultChecked className="tw:w-[16px] tw:h-[16px]" /> Notify employees if TDS varies by &gt; 10%
                    </label>
                </div>
                <div className="tw:py-[16px] tw:px-[24px] tw:bg-[#f8fafc] tw:[border-top:1px_solid_#e2e8f0] tw:flex tw:justify-end tw:gap-[12px]">
                    <button onClick={() => setTaxRecalcModal(false)} className="tw:py-[8px] tw:px-[16px] tw:bg-[#fff] tw:[border:1px_solid_#cbd5e1] tw:rounded-[8px] tw:font-medium tw:text-[#475569] tw:cursor-pointer">Cancel</button>
                    <button onClick={handleTdsRecalculate} className="tw:py-[8px] tw:px-[24px] tw:bg-[#2563eb] tw:text-[#fff] tw:[border:none] tw:rounded-[8px] tw:font-medium tw:cursor-pointer">Start Recalculation</button>
                </div>
            </div>
        </div>
    );
}
