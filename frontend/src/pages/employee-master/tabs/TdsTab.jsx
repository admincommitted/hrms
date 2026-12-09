// "tds" tab of EmployeeMaster.
// Split out of EmployeeMaster.jsx so no single file grows too large. Behaviour is unchanged.
import { FileText, ShieldCheck } from 'lucide-react';
import { useEmployeeMaster } from '../context';

export default function TdsTab() {
    const {
        tdsData,
    } = useEmployeeMaster();

    return (
        <div className="tw:flex tw:flex-col tw:gap-[20px] tw:[animation:fadeIn_0.3s_ease]">

            <div className="tw:pb-[8px] tw:flex tw:justify-between tw:items-end tw:[border-bottom:1px_solid_#e2e8f0]">
                <div>
                    <h3 className="tw:mx-0 tw:mt-0 tw:mb-[4px] tw:text-[18px] tw:font-medium tw:text-[#0f172a] tw:tracking-[normal]">TDS & Investment Declarations</h3>
                    <p className="tw:m-0 tw:text-[12px] tw:text-[#64748b] tw:font-medium tw:tracking-[normal]">Financial Year 2026-27 Declarations submitted by employee</p>
                </div>
                <div className="tw:flex tw:gap-[10px]">
                    <button className="tw:py-[6px] tw:px-[16px] tw:bg-[#eff6ff] tw:text-[#1d4ed8] tw:rounded-[6px] tw:text-[12px] tw:font-medium tw:cursor-pointer tw:flex tw:items-center tw:gap-[6px] tw:border tw:border-solid tw:border-[#c7d2fe]" onClick={() => alert('Opening attached proofs...')}>
                        <FileText size={14} /> View Attached Proofs
                    </button>
                    <button className="tw:py-[6px] tw:px-[16px] tw:bg-[#16a34a] tw:text-white tw:rounded-[6px] tw:text-[12px] tw:font-medium tw:cursor-pointer tw:[border:none]" onClick={() => alert('Declarations approved successfully!')}>
                        Approve Declarations
                    </button>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="tw:grid tw:grid-cols-[repeat(4,1fr)] tw:gap-[16px]">
                <div className="tw:p-[16px] tw:bg-white tw:rounded-card tw:border tw:border-solid tw:border-line tw:[box-shadow:var(--fl-shadow4)]">
                    <div className="tw:text-[12px] tw:text-[#64748b] tw:font-medium">Section 80C Total</div>
                    <div className="tw:mt-[4px] tw:text-[20px] tw:font-medium tw:text-[#0f172a]">₹ {tdsData?.sec_80c || 0}</div>
                </div>
                <div className="tw:p-[16px] tw:bg-white tw:rounded-card tw:border tw:border-solid tw:border-line tw:[box-shadow:var(--fl-shadow4)]">
                    <div className="tw:text-[12px] tw:text-[#64748b] tw:font-medium">Section 80D (Health)</div>
                    <div className="tw:mt-[4px] tw:text-[20px] tw:font-medium tw:text-[#0f172a]">₹ {tdsData?.sec_80d || 0}</div>
                </div>
                <div className="tw:p-[16px] tw:bg-white tw:rounded-card tw:border tw:border-solid tw:border-line tw:[box-shadow:var(--fl-shadow4)]">
                    <div className="tw:text-[12px] tw:text-[#64748b] tw:font-medium">Declared Rent (HRA)</div>
                    <div className="tw:mt-[4px] tw:text-[20px] tw:font-medium tw:text-[#0f172a]">₹ {tdsData?.hra_rent || 0} <span className="tw:text-[12px] tw:font-medium tw:text-[#64748b]">/ mo</span></div>
                </div>
                <div className="tw:p-[16px] tw:bg-[#fef3c7] tw:rounded-card tw:border tw:border-solid tw:border-[#fde68a]">
                    <div className="tw:text-[12px] tw:text-[#92400e] tw:font-medium">Status</div>
                    <div className="tw:mt-[4px] tw:text-[20px] tw:font-medium tw:text-[#b45309]">{tdsData?.status || 'No Data'}</div>
                </div>
            </div>

            {/* Detailed Grid */}
            <div className="tw:p-[24px] tw:bg-white tw:rounded-card tw:border tw:border-solid tw:border-line tw:[box-shadow:var(--fl-shadow4)]">
                <div className="tw:grid tw:grid-cols-[1fr_1fr] tw:gap-[24px]">

                    <div>
                        <h4 className="tw:mb-[16px] tw:pb-[8px] tw:text-[13px] tw:font-medium tw:text-[#334155] tw:[border-bottom:2px_solid_#f1f5f9]">80C & 80D Investments</h4>
                        <div className="tw:flex tw:flex-col tw:gap-[12px]">
                            <div className="tw:flex tw:justify-between tw:items-center">
                                <span className="tw:text-[12px] tw:text-[#64748b] tw:font-medium">LIC Premium / PPF / ELSS (80C)</span>
                                <span className="tw:text-[13px] tw:text-[#0f172a] tw:font-medium">₹ {tdsData?.sec_80c || 0}</span>
                            </div>
                            <div className="tw:flex tw:justify-between tw:items-center">
                                <span className="tw:text-[12px] tw:text-[#64748b] tw:font-medium">Medical Insurance (80D)</span>
                                <span className="tw:text-[13px] tw:text-[#0f172a] tw:font-medium">₹ {tdsData?.sec_80d || 0}</span>
                            </div>
                        </div>
                    </div>

                    <div>
                        <h4 className="tw:mb-[16px] tw:pb-[8px] tw:text-[13px] tw:font-medium tw:text-[#334155] tw:[border-bottom:2px_solid_#f1f5f9]">HRA & Previous Employer</h4>
                        <div className="tw:flex tw:flex-col tw:gap-[12px]">
                            <div className="tw:flex tw:justify-between tw:items-center">
                                <span className="tw:text-[12px] tw:text-[#64748b] tw:font-medium">Rent Paid (Per Month)</span>
                                <span className="tw:text-[13px] tw:text-[#0f172a] tw:font-medium">₹ {tdsData?.hra_rent || 0}</span>
                            </div>
                            <div className="tw:flex tw:justify-between tw:items-center">
                                <span className="tw:text-[12px] tw:text-[#64748b] tw:font-medium">Landlord PAN</span>
                                <span className="tw:text-[13px] tw:text-[#0f172a] tw:font-medium">{tdsData?.landlord_pan || 'N/A'}</span>
                            </div>
                            <div className="tw:flex tw:justify-between tw:items-center">
                                <span className="tw:text-[12px] tw:text-[#64748b] tw:font-medium">Previous Employer Income</span>
                                <span className="tw:text-[13px] tw:text-[#0f172a] tw:font-medium">₹ {tdsData?.prev_income || 0}</span>
                            </div>
                        </div>
                    </div>

                </div>
                <div className="tw:mt-[24px] tw:p-[16px] tw:bg-[#f8fafc] tw:rounded-card tw:flex tw:justify-between tw:items-center tw:border tw:border-dashed tw:border-[#cbd5e1]">
                    <div>
                        <div className="tw:mb-[4px] tw:text-[12px] tw:font-medium tw:text-[#334155]">Form 12BB Status</div>
                        <div className="tw:text-[12px] tw:text-[#64748b]">Employee has uploaded the signed Govt. Form 12BB along with proofs. Ready for verification.</div>
                    </div>
                    <ShieldCheck size={24} color="#10b981" />
                </div>
            </div>

        </div>
    );
}
