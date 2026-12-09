// DeductionDrawer of EmployeePortal (shown while "showDeductionDrawer" is set).
// Split out of EmployeePortal.jsx so no single file grows too large. Behaviour is unchanged.
import { X } from 'lucide-react';
import { useEmployeePortal } from '../context';

export default function DeductionDrawer() {
    const {
        advancesData,
        setShowDeductionDrawer,
    } = useEmployeePortal();

    return (
        <><div onClick={() => setShowDeductionDrawer(false)} className="tw:fixed tw:top-[70px] tw:left-0 tw:right-0 tw:bottom-0 tw:bg-[rgba(15,23,42,0.4)] tw:z-[9998] tw:[backdrop-filter:blur(2px)]" />
            <div className="tw:p-[24px] tw:fixed tw:top-[70px] tw:right-0 tw:bottom-0 tw:w-[380px] tw:bg-white tw:z-[9999] tw:[box-shadow:-4px_0_24px_rgba(0,0,0,0.1)] tw:flex tw:flex-col tw:[transition:transform_0.3s]">
                <div className="tw:mb-[24px] tw:flex tw:justify-between tw:items-center">
                    <h3 className="tw:m-0 tw:text-[16px] tw:font-medium tw:text-[#0f172a]">Advance Deduction Log</h3>
                    <button onClick={() => setShowDeductionDrawer(false)} className="tw:[background:none] tw:cursor-pointer tw:text-[#64748b] tw:[border:none]"><X size={20}/></button>
                </div>

                                        <div className="tw:mb-[20px] tw:p-[16px] tw:bg-[#f8fafc] tw:rounded-[8px] tw:flex tw:justify-between tw:border tw:border-solid tw:border-[#e2e8f0]">
                    <div>
                        <div className="tw:text-[11px] tw:text-[#64748b] tw:font-medium">Recovered Till Date</div>
                        <div className="tw:mt-[4px] tw:text-[18px] tw:font-medium tw:text-[#16a34a]">
                            ₹ {advancesData && advancesData.length > 0 ? advancesData.reduce((acc, curr) => acc + (curr.amount_recovered || 0), 0).toLocaleString('en-IN') : '0'}
                        </div>
                    </div>
                </div>

                <div className="tw:pr-[4px] tw:flex-1 tw:overflow-y-auto">
                    <h4 className="tw:mb-[16px] tw:text-[12px] tw:font-medium tw:text-[#475569]">Recent Payroll Deductions</h4>
                    <div className="tw:ml-[8px] tw:pl-[16px] tw:flex tw:flex-col tw:gap-[16px] tw:[border-left:2px_solid_#e2e8f0]">
                        {advancesData && advancesData.length > 0 && advancesData.some(a => a.recovery_log && a.recovery_log.length > 0) ? advancesData.map(a => a.recovery_log?.map((log, i) => (
                            <div key={a.id + '-' + i} className="tw:relative">
                                <div className="tw:absolute tw:left-[-21px] tw:top-[4px] tw:w-[8px] tw:h-[8px] tw:rounded-[50%] tw:bg-[#db2777] tw:[border:2px_solid_#fff]"></div>
                                <div className="tw:text-[13px] tw:font-medium tw:text-[#0f172a]">{log.month || 'Deduction'}</div>
                                <div className="tw:mt-[2px] tw:text-[11px] tw:text-[#64748b]">Processed on {log.date || '-'}</div>
                                <div className="tw:mt-[6px] tw:text-[12px] tw:font-medium tw:text-[#ef4444]">- ₹ {log.amount || 0}</div>
                            </div>
                        ))) : <div className="tw:p-[20px] tw:text-center tw:text-[#94a3b8]">No advance deductions found</div>}
                    </div>
                </div>
            </div>
        </>
    );
}
