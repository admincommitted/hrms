// AdvanceHistorySection of EmployeeMaster (shown while "showAdvanceHistory" is set).
// Split out of EmployeeMaster.jsx so no single file grows too large. Behaviour is unchanged.
import { History, X } from 'lucide-react';
import { useEmployeeMaster } from '../context';

export default function AdvanceHistorySection() {
    const {
        setShowAdvanceHistory,
    } = useEmployeeMaster();

    return (
        <div className="tw:fixed tw:top-[64px] tw:left-0 tw:w-[100vw] tw:h-[calc(100vh_-_64px)] tw:z-[99999999] tw:flex tw:justify-end">
            <div onClick={() => setShowAdvanceHistory(false)} className="tw:absolute tw:top-0 tw:left-0 tw:w-full tw:h-full tw:bg-[rgba(15,23,42,0.4)] tw:[backdrop-filter:blur(2px)] tw:[animation:fadeIn_0.3s_ease]"></div>

            <div className="tw:relative tw:w-[400px] tw:h-full tw:bg-white tw:[box-shadow:-10px_0_30px_rgba(0,0,0,0.1)] tw:flex tw:flex-col tw:[animation:slideInRight_0.3s_cubic-bezier(0.16,1,0.3,1)]">

                <div className="tw:p-[24px] tw:bg-[#f8fafc] tw:flex tw:justify-between tw:items-center tw:[border-bottom:1px_solid_#e2e8f0]">
                    <div className="tw:flex tw:items-center tw:gap-[10px]">
                        <div className="tw:w-[32px] tw:h-[32px] tw:bg-[#dcfce7] tw:rounded-card tw:text-[#16a34a] tw:flex tw:items-center tw:justify-center"><History size={16}/></div>
                        <div>
                            <h3 className="tw:m-0 tw:text-[15px] tw:font-medium tw:text-[#0f172a] tw:tracking-[normal]">Recovery History</h3>
                            <div className="tw:text-[12px] tw:text-[#64748b] tw:font-medium">Medical Emergency - &#8377; 50,000</div>
                        </div>
                    </div>
                    <button onClick={() => setShowAdvanceHistory(false)} className="tw:w-[28px] tw:h-[28px] tw:bg-white tw:rounded-[6px] tw:cursor-pointer tw:flex tw:items-center tw:justify-center tw:text-[#64748b] tw:[box-shadow:0_1px_2px_rgba(0,0,0,0.05)] tw:border tw:border-solid tw:border-[#e2e8f0]"><X size={14}/></button>
                </div>

                <div className="tw:p-[24px] tw:flex-1 tw:overflow-y-auto tw:flex tw:flex-col tw:gap-[16px]">

                    <div className="tw:p-[16px] tw:rounded-card tw:bg-[#f8fafc] tw:flex tw:justify-between tw:items-center tw:border tw:border-solid tw:border-[#e2e8f0]">
                        <div>
                            <div className="tw:text-[12px] tw:font-medium tw:text-[#0f172a]">OCTOBER 2023</div>
                            <div className="tw:mt-[4px] tw:text-[11px] tw:text-[#64748b] tw:font-medium">Deducted automatically</div>
                        </div>
                        <div className="tw:text-[14px] tw:font-medium tw:text-[#16a34a]">+ &#8377; 5,000</div>
                    </div>
                    <div className="tw:p-[16px] tw:rounded-card tw:bg-[#f8fafc] tw:flex tw:justify-between tw:items-center tw:border tw:border-solid tw:border-[#e2e8f0]">
                        <div>
                            <div className="tw:text-[12px] tw:font-medium tw:text-[#0f172a]">SEPTEMBER 2023</div>
                            <div className="tw:mt-[4px] tw:text-[11px] tw:text-[#64748b] tw:font-medium">Deducted automatically</div>
                        </div>
                        <div className="tw:text-[14px] tw:font-medium tw:text-[#16a34a]">+ &#8377; 5,000</div>
                    </div>
                    <div className="tw:p-[16px] tw:rounded-card tw:bg-[#f8fafc] tw:flex tw:justify-between tw:items-center tw:border tw:border-solid tw:border-[#e2e8f0]">
                        <div>
                            <div className="tw:text-[12px] tw:font-medium tw:text-[#0f172a]">AUGUST 2023</div>
                            <div className="tw:mt-[4px] tw:text-[11px] tw:text-[#64748b] tw:font-medium">Deducted automatically</div>
                        </div>
                        <div className="tw:text-[14px] tw:font-medium tw:text-[#16a34a]">+ &#8377; 5,000</div>
                    </div>

                    <div className="tw:mt-[16px] tw:p-[16px] tw:bg-[#ecfdf5] tw:rounded-card tw:flex tw:justify-between tw:items-center tw:border tw:border-solid tw:border-[#a7f3d0]">
                        <div className="tw:text-[12px] tw:font-medium tw:text-[#065f46]">Total Recovered</div>
                        <div className="tw:text-[16px] tw:font-medium tw:text-[#059669]">&#8377; 15,000</div>
                    </div>
                </div>
            </div>
        </div>
    );
}
