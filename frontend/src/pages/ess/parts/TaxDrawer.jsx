// TaxDrawer of EmployeePortal (shown while "showTaxDrawer" is set).
// Split out of EmployeePortal.jsx so no single file grows too large. Behaviour is unchanged.
import { Download, FileText, X } from 'lucide-react';
import { useEmployeePortal } from '../context';

export default function TaxDrawer() {
    const {
        setShowTaxDrawer,
    } = useEmployeePortal();

    return (
        <><div onClick={() => setShowTaxDrawer(false)} className="tw:fixed tw:top-[70px] tw:left-0 tw:right-0 tw:bottom-0 tw:bg-[rgba(15,23,42,0.4)] tw:z-[9998] tw:[backdrop-filter:blur(2px)]" />
            <div className="tw:fixed tw:top-[70px] tw:right-0 tw:bottom-0 tw:w-[450px] tw:bg-white tw:z-[9999] tw:[box-shadow:-4px_0_24px_rgba(0,0,0,0.1)] tw:flex tw:flex-col tw:[transition:transform_0.3s]">
                <div className="tw:p-[24px] tw:flex tw:justify-between tw:items-center tw:bg-[#fdf2f8] tw:[border-bottom:1px_solid_#e2e8f0]">
                    <div>
                        <h3 className="tw:m-0 tw:text-[16px] tw:font-medium tw:text-[#9d174d]">TDS & Investment Declaration</h3>
                        <div className="tw:mt-[4px] tw:text-[11px] tw:text-[#db2777] tw:font-medium">Financial Year 2026-27</div>
                    </div>
                    <button onClick={() => setShowTaxDrawer(false)} className="tw:[background:none] tw:cursor-pointer tw:text-[#9d174d] tw:[border:none]"><X size={20}/></button>
                </div>

                <div className="tw:p-[24px] tw:flex-1 tw:overflow-y-auto">
                    <div className="tw:mb-[24px] tw:p-[12px] tw:bg-[#fef9c3] tw:rounded-[6px] tw:text-[12px] tw:text-[#854d0e] tw:leading-[1.4] tw:border tw:border-solid tw:border-[#fde047]">
                        <strong>Note:</strong> Upload valid proofs for all declared amounts. Invalid documents may result in higher TDS deduction.
                    </div>

                    <div className="tw:mb-[24px] tw:p-[12px] tw:bg-[#eff6ff] tw:rounded-[6px] tw:flex tw:justify-between tw:items-center tw:border tw:border-solid tw:border-[#bfdbfe]">
                        <div className="tw:flex-1">
                            <div className="tw:mb-[2px] tw:text-[12px] tw:font-medium tw:text-[#2563eb]">Standard Form 12BB (Govt. Format)</div>
                            <div className="tw:text-[11px] tw:text-[#1e40af]">Download the official Income Tax format, sign it, and upload with proofs.</div>
                        </div>
                        <button type="button" className="tw:py-[6px] tw:px-[12px] tw:bg-[#3b82f6] tw:text-white tw:rounded-[4px] tw:text-[11px] tw:font-medium tw:cursor-pointer tw:flex tw:items-center tw:gap-[6px] tw:[border:none]" onClick={() => alert('Downloading Form 12BB (PDF)...')}>
                            <Download size={12}/> Form 12BB
                        </button>
                    </div>

                    <form onSubmit={(e) => { e.preventDefault(); alert('Declaration Submitted Successfully!'); setShowTaxDrawer(false); }}>
                        {/* Section 80C */}
                        <h4 className="tw:mb-[12px] tw:pb-[8px] tw:text-[13px] tw:font-medium tw:text-[#0f172a] tw:[border-bottom:1px_solid_#e2e8f0]">Section 80C Investments (Max ₹1.5L)</h4>
                        <div className="tw:mb-[12px]">
                            <label className="tw:block">LIC Premium / PPF / ELSS</label>
                            <input type="number" className="tw:py-[8px] tw:px-[12px] tw:w-full tw:rounded-[4px] tw:text-[12px] tw:text-[#334155] tw:box-border tw:[outline:none] tw:bg-[#f8fafc] tw:border tw:border-solid tw:border-[#cbd5e1] tw:focus:[border-color:var(--primary-color-start,#3b82f6)]" placeholder="Enter total amount" />
                        </div>
                        <div className="tw:mb-[24px]">
                            <label className="tw:block">Tuition Fees (up to 2 children)</label>
                            <input type="number" className="tw:py-[8px] tw:px-[12px] tw:w-full tw:rounded-[4px] tw:text-[12px] tw:text-[#334155] tw:box-border tw:[outline:none] tw:bg-[#f8fafc] tw:border tw:border-solid tw:border-[#cbd5e1] tw:focus:[border-color:var(--primary-color-start,#3b82f6)]" placeholder="Enter total amount" />
                        </div>

                        {/* Section 80D */}
                        <h4 className="tw:mb-[12px] tw:pb-[8px] tw:text-[13px] tw:font-medium tw:text-[#0f172a] tw:[border-bottom:1px_solid_#e2e8f0]">Section 80D (Health Insurance)</h4>
                        <div className="tw:mb-[24px]">
                            <label className="tw:block">Medical Insurance Premium (Self & Family)</label>
                            <input type="number" className="tw:py-[8px] tw:px-[12px] tw:w-full tw:rounded-[4px] tw:text-[12px] tw:text-[#334155] tw:box-border tw:[outline:none] tw:bg-[#f8fafc] tw:border tw:border-solid tw:border-[#cbd5e1] tw:focus:[border-color:var(--primary-color-start,#3b82f6)]" placeholder="Enter premium paid" />
                        </div>

                        {/* HRA */}
                        <h4 className="tw:mb-[12px] tw:pb-[8px] tw:text-[13px] tw:font-medium tw:text-[#0f172a] tw:[border-bottom:1px_solid_#e2e8f0]">House Rent Allowance (HRA)</h4>
                        <div className="tw:mb-[12px] tw:grid tw:grid-cols-[1fr_1fr] tw:gap-[12px]">
                            <div>
                                <label className="tw:block">Rent Paid (Per Month)</label>
                                <input type="number" className="tw:py-[8px] tw:px-[12px] tw:w-full tw:rounded-[4px] tw:text-[12px] tw:text-[#334155] tw:box-border tw:[outline:none] tw:bg-[#f8fafc] tw:border tw:border-solid tw:border-[#cbd5e1] tw:focus:[border-color:var(--primary-color-start,#3b82f6)]" placeholder="₹ 0" />
                            </div>
                            <div>
                                <label className="tw:block">Landlord PAN (If &gt;1L/yr)</label>
                                <input type="text" className="tw:py-[8px] tw:px-[12px] tw:w-full tw:rounded-[4px] tw:text-[12px] tw:text-[#334155] tw:box-border tw:[outline:none] tw:bg-[#f8fafc] tw:border tw:border-solid tw:border-[#cbd5e1] tw:focus:[border-color:var(--primary-color-start,#3b82f6)]" placeholder="ABCDE1234F" />
                            </div>
                        </div>

                        {/* Previous Employment */}
                        <h4 className="tw:mt-[24px] tw:mb-[12px] tw:pb-[8px] tw:text-[13px] tw:font-medium tw:text-[#0f172a] tw:[border-bottom:1px_solid_#e2e8f0]">Previous Employer Income</h4>
                        <div className="tw:mb-[24px]">
                            <label className="tw:block">Income after exemptions (before joining here)</label>
                            <input type="number" className="tw:py-[8px] tw:px-[12px] tw:w-full tw:rounded-[4px] tw:text-[12px] tw:text-[#334155] tw:box-border tw:[outline:none] tw:bg-[#f8fafc] tw:border tw:border-solid tw:border-[#cbd5e1] tw:focus:[border-color:var(--primary-color-start,#3b82f6)]" placeholder="₹ 0" />
                        </div>

                        {/* Attachments */}
                        <div className="tw:mb-[24px] tw:p-[16px] tw:bg-[#f8fafc] tw:rounded-[6px] tw:text-center tw:border tw:border-dashed tw:border-[#cbd5e1]">
                            <FileText size={24} color="#94a3b8" className="tw:my-0 tw:mx-auto"/>
                            <div className="tw:mb-[4px] tw:text-[12px] tw:font-medium tw:text-[#0f172a]">Upload Supporting Proofs</div>
                            <div className="tw:mb-[12px] tw:text-[11px] tw:text-[#64748b]">Upload all receipts in a single PDF or ZIP file.</div>
                            <input type="file" className="tw:text-[11px]" />
                        </div>

                        <button type="submit" className="tw:p-[12px] tw:bg-[#db2777] tw:text-white tw:rounded-[4px] tw:text-[12px] tw:font-medium tw:cursor-pointer tw:flex tw:items-center tw:gap-[6px] tw:w-full tw:justify-center tw:[border:none]">Submit Declaration</button>
                    </form>
                </div>
            </div>
        </>
    );
}
