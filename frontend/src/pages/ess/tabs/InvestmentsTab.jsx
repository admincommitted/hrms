// "investments" tab of EmployeePortal.
// Split out of EmployeePortal.jsx so no single file grows too large. Behaviour is unchanged.
import { FileCheck } from 'lucide-react';
import { useEmployeePortal } from '../context';

export default function InvestmentsTab() {
    const {
    } = useEmployeePortal();

    return (
        <div className="tw:flex tw:flex-col tw:gap-[20px]">
            <div className="tw:p-[16px] tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:[background:linear-gradient(135deg,#f8fafc_0%,#fff_100%)] tw:border tw:border-solid tw:border-[#e2e8f0]">
                <div className="tw:flex tw:justify-between tw:items-center">
                    <div>
                        <h3 className="tw:m-0 tw:text-[13px] tw:font-medium tw:tracking-[0.5px] tw:text-[#0f172a]">My IT Declarations (TDS)</h3>
                        <div className="tw:mt-[4px] tw:text-[11px] tw:text-[#64748b]">Declare your investments to save income tax for the current financial year.</div>
                    </div>
                    <div className="tw:flex tw:gap-[12px] tw:items-center">
                        <div className="tw:text-[12px] tw:font-medium tw:text-[#64748b]">FINANCIAL YEAR:</div>
                        <select className="tw:py-[6px] tw:pr-[24px] tw:pl-[12px] tw:text-[12px] tw:font-medium tw:bg-white tw:rounded-[6px] tw:text-[#0f172a] tw:[appearance:auto] tw:border tw:border-solid tw:border-[#e2e8f0] tw:focus:[border-color:var(--primary-color-start,#3b82f6)]">
                            <option value="2026-2027">FY 2026-2027</option>
                            <option value="2025-2026">FY 2025-2026</option>
                        </select>
                    </div>
                </div>
            </div>

            <div className="tw:grid tw:grid-cols-[300px_1fr] tw:gap-[20px]">
                {/* Left Column - Regime & Summary */}
                <div className="tw:flex tw:flex-col tw:gap-[20px]">
                    <div className="tw:p-[16px] tw:bg-white tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:border tw:border-solid tw:border-[#e2e8f0]">
                        <div className="tw:mb-[16px] tw:text-[12px] tw:font-medium tw:text-[#0f172a]">Income Tax Regime</div>
                        <div className="tw:flex tw:flex-col tw:gap-[8px]">
                            <label className="tw:p-[12px] tw:flex tw:items-center tw:gap-[12px] tw:rounded-[8px] tw:bg-[#eff6ff] tw:cursor-pointer tw:border tw:border-solid tw:border-[#3b82f6]">
                                <input type="radio" name="tax_regime" className="tw:accent-[#3b82f6]" />
                                <div>
                                    <div className="tw:text-[13px] tw:font-medium tw:text-[#2563eb]">Old Tax Regime</div>
                                    <div className="tw:mt-[2px] tw:text-[10px] tw:text-[#3b82f6]">Allows standard deductions & 80C exemptions</div>
                                </div>
                            </label>
                            <label className="tw:p-[12px] tw:flex tw:items-center tw:gap-[12px] tw:rounded-[8px] tw:cursor-pointer tw:opacity-[0.7] tw:border tw:border-solid tw:border-[#e2e8f0]">
                                <input type="radio" name="tax_regime" disabled />
                                <div>
                                    <div className="tw:text-[13px] tw:font-medium tw:text-[#64748b]">New Tax Regime</div>
                                    <div className="tw:mt-[2px] tw:text-[10px] tw:text-[#94a3b8]">Lower tax slabs but no exemptions</div>
                                </div>
                            </label>
                        </div>
                        <button className="tw:mt-[16px] tw:p-[10px] tw:text-white tw:rounded-[4px] tw:font-medium tw:cursor-pointer tw:flex tw:items-center tw:gap-[6px] tw:bg-[#1e293b] tw:w-full tw:justify-center tw:text-[12px] tw:[border:none]">CHANGE REGIME</button>
                    </div>

                    <div className="tw:p-[16px] tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:bg-[#f8fafc] tw:border tw:border-solid tw:border-[#e2e8f0]">
                        <div className="tw:mb-[16px] tw:text-[12px] tw:font-medium tw:text-[#0f172a]">Declaration Summary</div>
                        <div className="tw:flex tw:flex-col tw:gap-[12px]">
                            <div className="tw:pb-[8px] tw:flex tw:justify-between tw:[border-bottom:1px_dashed_#cbd5e1]">
                                <span className="tw:text-[11px] tw:text-[#64748b] tw:font-medium">TOTAL DECLARED</span>
                                <span className="tw:text-[13px] tw:text-[#0f172a] tw:font-medium">₹ 0</span>
                            </div>
                            <div className="tw:pb-[8px] tw:flex tw:justify-between tw:[border-bottom:1px_dashed_#cbd5e1]">
                                <span className="tw:text-[11px] tw:text-[#64748b] tw:font-medium">TOTAL APPROVED</span>
                                <span className="tw:text-[13px] tw:text-[#16a34a] tw:font-medium">₹ 0</span>
                            </div>
                            <div className="tw:flex tw:justify-between">
                                <span className="tw:text-[11px] tw:text-[#64748b] tw:font-medium">EST. TAX SAVED</span>
                                <span className="tw:text-[13px] tw:text-[#3b82f6] tw:font-medium">₹ 0</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column - Declarations List */}
                <div className="tw:p-[16px] tw:bg-white tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:flex tw:flex-col tw:border tw:border-solid tw:border-[#e2e8f0]">
                    <div className="tw:mb-[20px] tw:flex tw:justify-between tw:items-center">
                        <div className="tw:text-[12px] tw:font-medium tw:text-[#0f172a]">Investment Proofs</div>
                        <button className="tw:py-[6px] tw:px-[12px] tw:bg-[#db2777] tw:text-white tw:rounded-[4px] tw:font-medium tw:cursor-pointer tw:flex tw:items-center tw:text-[11px] tw:gap-[6px] tw:[border:none]">+ ADD DECLARATION</button>
                    </div>

                    <table className="tw:w-full tw:[border-collapse:collapse]">
                        <thead>
                            <tr>
                                <th className="tw:text-left tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">SECTION</th>
                                <th className="tw:text-left tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">INVESTMENT TYPE</th>
                                <th className="tw:bg-[#f8fafc] tw:text-right tw:[border-bottom:1px_solid_#e2e8f0]">DECLARED (₹)</th>
                                <th className="tw:bg-[#f8fafc] tw:text-right tw:[border-bottom:1px_solid_#e2e8f0]">APPROVED (₹)</th>
                                <th className="tw:bg-[#f8fafc] tw:text-right tw:[border-bottom:1px_solid_#e2e8f0]">STATUS</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td colSpan="5" className="tw:text-center tw:text-[#94a3b8]">No investment proofs submitted yet</td>
                            </tr>
                        </tbody>
                    </table>

                    <div className="tw:mt-auto tw:pt-[20px] tw:flex tw:justify-between tw:items-center tw:[border-top:1px_solid_#f1f5f9]">
                        <div className="tw:text-[11px] tw:text-[#64748b] tw:flex tw:items-center tw:gap-[6px]">
                            <FileCheck size={14} color="#3b82f6" /> Proof submission deadline is <strong>31 Jan 2027</strong>.
                        </div>
                        <button className="tw:py-[8px] tw:px-[16px] tw:text-white tw:rounded-[4px] tw:font-medium tw:cursor-pointer tw:flex tw:items-center tw:gap-[6px] tw:bg-[#3b82f6] tw:text-[11px] tw:[border:none]">SUBMIT TO HR</button>
                    </div>
                </div>
            </div>
        </div>
    );
}
