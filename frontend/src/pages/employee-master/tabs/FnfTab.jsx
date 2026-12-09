// "fnf" tab of EmployeeMaster.
// Split out of EmployeeMaster.jsx so no single file grows too large. Behaviour is unchanged.
import { Calculator, Calendar, CheckCircle2, Printer, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useEmployeeMaster } from '../context';

export default function FnfTab() {
    const {
        fnfData,
    } = useEmployeeMaster();

    return (
        <div className="tw:flex tw:flex-col tw:gap-[20px] tw:[animation:fadeIn_0.3s_ease]">

            {/* Header & Actions */}
            <div className="tw:pb-[8px] tw:flex tw:justify-between tw:items-end tw:[border-bottom:1px_solid_#e2e8f0]">
                <div>
                    <h3 className="tw:mx-0 tw:mt-0 tw:mb-[4px] tw:text-[18px] tw:font-medium tw:text-[#0f172a] tw:tracking-[normal]">Full & Final Settlement</h3>
                    <p className="tw:m-0 tw:text-[12px] tw:text-[#64748b] tw:font-medium tw:tracking-[normal]">Calculate pending dues and generate settlement letter.</p>
                </div>
                <div className="tw:flex tw:gap-[12px]">
                    <button onClick={() => toast.success("Printing Experience Letter...")} className="tw:py-[8px] tw:px-[16px] tw:flex tw:items-center tw:gap-[6px] tw:bg-[#f8fafc] tw:rounded-[8px] tw:text-[#475569] tw:font-medium tw:text-[12px] tw:cursor-pointer tw:[box-shadow:0_1px_2px_rgba(0,0,0,0.05)] tw:border tw:border-solid tw:border-[#e2e8f0]"><Printer size={14}/> Print Letter</button>
                    <button onClick={() => toast.success("Initiating Final Settlement Process...")} className="tw:py-[8px] tw:px-[16px] tw:flex tw:items-center tw:gap-[6px] tw:bg-[#2563eb] tw:rounded-[8px] tw:text-white tw:font-medium tw:text-[12px] tw:cursor-pointer tw:[box-shadow:0_4px_10px_rgba(37,99,235,0.2)] tw:[border:none]"><CheckCircle2 size={14}/> Process F&F</button>
                </div>
            </div>

            {/* Top Summary Banner (Sleek & Light) */}
            <div className="tw:grid tw:grid-cols-[repeat(3,1fr)] tw:gap-[16px]">
                <div className="tw:p-[16px] tw:bg-[#f8fafc] tw:rounded-card tw:flex tw:items-center tw:gap-[16px] tw:border tw:border-solid tw:border-[#e2e8f0]">
                    <div className="tw:w-[40px] tw:h-[40px] tw:bg-[#dcfce7] tw:rounded-[50%] tw:flex tw:items-center tw:justify-center tw:text-[#16a34a]">
                        <Calculator size={20} />
                    </div>
                    <div>
                        <div className="tw:mb-[2px] tw:text-[11px] tw:text-[#64748b] tw:font-medium tw:tracking-[normal]">Total Payables</div>
                        <div className="tw:text-[18px] tw:font-medium tw:text-[#0f172a]">&#8377; { (fnfData?.leave_encashment || 0) + (fnfData?.gratuity || 0) }</div>
                    </div>
                </div>

                <div className="tw:p-[16px] tw:bg-[#f8fafc] tw:rounded-card tw:flex tw:items-center tw:gap-[16px] tw:border tw:border-solid tw:border-[#e2e8f0]">
                    <div className="tw:w-[40px] tw:h-[40px] tw:bg-[#fef2f2] tw:rounded-[50%] tw:flex tw:items-center tw:justify-center tw:text-[#dc2626]">
                        <X size={20} />
                    </div>
                    <div>
                        <div className="tw:mb-[2px] tw:text-[11px] tw:text-[#64748b] tw:font-medium tw:tracking-[normal]">Total Recoveries</div>
                        <div className="tw:text-[18px] tw:font-medium tw:text-[#0f172a]">- &#8377; { (fnfData?.loan_deduction || 0) + (fnfData?.notice_recovery || 0) }</div>
                    </div>
                </div>

                <div className="tw:p-[16px] tw:bg-[#ecfdf5] tw:rounded-card tw:flex tw:items-center tw:gap-[16px] tw:[box-shadow:0_4px_10px_rgba(16,185,129,0.05)] tw:border tw:border-solid tw:border-[#a7f3d0]">
                    <div className="tw:w-[40px] tw:h-[40px] tw:bg-[#10b981] tw:rounded-[50%] tw:flex tw:items-center tw:justify-center tw:text-white">
                        <CheckCircle2 size={20} />
                    </div>
                    <div>
                        <div className="tw:mb-[2px] tw:text-[11px] tw:text-[#047857] tw:font-medium tw:tracking-[normal]">Net Amount Payable</div>
                        <div className="tw:text-[20px] tw:font-medium tw:text-[#065f46]">&#8377; { fnfData?.net_payable || 0 }</div>
                    </div>
                </div>
            </div>

            {/* Main Grid */}
            <div className="tw:grid tw:grid-cols-[repeat(auto-fit,minmax(320px,1fr))] tw:gap-[24px]">

                {/* Exit Details */}
                <div className="tw:p-[24px] tw:bg-white tw:rounded-[16px] tw:[box-shadow:0_4px_6px_rgba(0,0,0,0.02)] tw:border tw:border-solid tw:border-line">
                    <div className="tw:mb-[20px] tw:flex tw:items-center tw:gap-[10px]">
                        <div className="tw:p-[8px] tw:bg-[#f1f5f9] tw:rounded-card"><Calendar size={16} color="#3b82f6"/></div>
                        <h4 className="tw:m-0 tw:text-[#0f172a] tw:text-[13px] tw:font-medium tw:tracking-[normal]">Exit Details</h4>
                    </div>

                    <div className="tw:grid tw:grid-cols-[1fr_1fr] tw:gap-[16px]">
                        <div>
                            <label className="tw:block tw:text-[11px] tw:tracking-[normal]">Resignation Date</label>
                            <input type="date" className="tw:p-[10px] tw:w-full tw:bg-[#f8fafc] tw:text-[12px] tw:[outline:none] tw:font-medium tw:text-[#0f172a] tw:[transition:all_0.2s] tw:focus:bg-white" />
                        </div>
                        <div>
                            <label className="tw:block tw:text-[11px] tw:tracking-[normal]">Last Working Date</label>
                            <input type="date" className="tw:p-[10px] tw:w-full tw:bg-[#f8fafc] tw:text-[12px] tw:[outline:none] tw:font-medium tw:text-[#0f172a] tw:[transition:all_0.2s] tw:focus:bg-white" />
                        </div>
                        <div className="tw:[grid-column:1_/_-1]">
                            <label className="tw:block tw:text-[11px] tw:tracking-[normal]">Notice Period Status</label>
                            <select className="tw:p-[10px] tw:w-full tw:bg-[#f8fafc] tw:text-[12px] tw:[outline:none] tw:font-medium tw:text-[#0f172a] tw:focus:bg-white">
                                <option>Fully Served (No Deduction)</option>
                                <option>Not Served (Recovery Applicable)</option>
                                <option>Partially Served</option>
                            </select>
                        </div>
                        <div className="tw:[grid-column:1_/_-1]">
                            <label className="tw:block tw:text-[11px] tw:tracking-[normal]">Reason for Leaving</label>
                            <select className="tw:p-[10px] tw:w-full tw:bg-[#f8fafc] tw:text-[12px] tw:[outline:none] tw:font-medium tw:text-[#0f172a] tw:focus:bg-white">
                                <option>Better Opportunity</option>
                                <option>Personal / Family Reasons</option>
                                <option>Health Issues</option>
                                <option>Terminated by Employer</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Settlement Adjustments */}
                <div className="tw:p-[24px] tw:bg-white tw:rounded-[16px] tw:[box-shadow:0_4px_6px_rgba(0,0,0,0.02)] tw:[grid-row:span_2] tw:border tw:border-solid tw:border-line">
                    <div className="tw:mb-[20px] tw:flex tw:items-center tw:gap-[10px]">
                        <div className="tw:p-[8px] tw:bg-[#f1f5f9] tw:rounded-card"><Calculator size={16} color="#2563eb"/></div>
                        <h4 className="tw:m-0 tw:text-[#0f172a] tw:text-[13px] tw:font-medium tw:tracking-[normal]">Financial Components</h4>
                    </div>

                    <div className="tw:flex tw:flex-col tw:gap-[12px]">

                        {/* EARNINGS HEADERS */}
                        <div className="tw:mb-[4px] tw:pb-[4px] tw:text-[11px] tw:font-medium tw:text-[#10b981] tw:tracking-[normal] tw:[border-bottom:1px_solid_#e2e8f0]">Payable to Employee (Earnings)</div>

                        {/* Unpaid Salary */}
                        <div className="tw:py-[10px] tw:px-[12px] tw:grid tw:grid-cols-[1fr_auto_90px] tw:gap-[16px] tw:items-center tw:bg-[#f8fafc] tw:rounded-card">
                            <div>
                                <div className="tw:text-[12px] tw:font-medium tw:text-[#0f172a]">Unpaid Salary</div>
                                <div className="tw:text-[11px] tw:text-[#64748b] tw:font-medium">Pending month days</div>
                            </div>
                            <div className="tw:flex tw:items-center tw:bg-white tw:rounded-[6px] tw:overflow-hidden tw:border tw:border-solid tw:border-line tw:[box-shadow:var(--fl-shadow4)]">
                                <input type="number" placeholder="0" defaultValue="12" disabled className="tw:p-[6px] tw:w-[40px] tw:text-[12px] tw:text-center tw:font-medium tw:[outline:none]" />
                                <span className="tw:py-0 tw:pr-[8px] tw:pl-0 tw:text-[11px] tw:font-medium tw:text-[#94a3b8]">Days</span>
                            </div>
                            <div className="tw:text-[13px] tw:font-medium tw:text-[#059669] tw:text-right">+ &#8377; {fnfData?.unpaid_salary || 0}</div>
                        </div>

                        {/* Leave Encashment */}
                        <div className="tw:py-[10px] tw:px-[12px] tw:grid tw:grid-cols-[1fr_auto_90px] tw:gap-[16px] tw:items-center tw:bg-[#f8fafc] tw:rounded-card">
                            <div>
                                <div className="tw:text-[12px] tw:font-medium tw:text-[#0f172a]">Leave Encashment</div>
                                <div className="tw:text-[11px] tw:text-[#64748b] tw:font-medium">Earned Leaves balance</div>
                            </div>
                            <div className="tw:flex tw:items-center tw:bg-white tw:rounded-[6px] tw:overflow-hidden tw:border tw:border-solid tw:border-line tw:[box-shadow:var(--fl-shadow4)]">
                                <input type="number" placeholder="0" defaultValue={fnfData?.leave_encashment || 0} disabled className="tw:p-[6px] tw:w-[40px] tw:text-[12px] tw:text-center tw:font-medium tw:[outline:none]" />
                                <span className="tw:py-0 tw:pr-[8px] tw:pl-0 tw:text-[11px] tw:font-medium tw:text-[#94a3b8]">ELs</span>
                            </div>
                            <div className="tw:text-[13px] tw:font-medium tw:text-[#059669] tw:text-right">+ &#8377; {fnfData?.leave_encashment || 0}</div>
                        </div>

                        {/* Gratuity */}
                        <div className="tw:py-[10px] tw:px-[12px] tw:grid tw:grid-cols-[1fr_auto_90px] tw:gap-[16px] tw:items-center tw:bg-[#f8fafc] tw:rounded-card">
                            <div>
                                <div className="tw:text-[12px] tw:font-medium tw:text-[#0f172a]">Gratuity</div>
                                <div className="tw:text-[11px] tw:text-[#64748b] tw:font-medium">Completed &gt; 5 Years</div>
                            </div>
                            <div className="tw:flex tw:items-center tw:bg-white tw:rounded-[6px] tw:overflow-hidden tw:border tw:border-solid tw:border-line tw:[box-shadow:var(--fl-shadow4)]">
                                <span className="tw:py-0 tw:pr-0 tw:pl-[8px] tw:text-[12px] tw:font-medium tw:text-[#94a3b8]">&#8377;</span>
                                <input type="number" placeholder="0" defaultValue={fnfData?.gratuity || 0} disabled className="tw:p-[6px] tw:w-[50px] tw:text-[12px] tw:text-left tw:font-medium tw:[outline:none]" />
                            </div>
                            <div className="tw:text-[13px] tw:font-medium tw:text-[#059669] tw:text-right">+ &#8377; {fnfData?.gratuity || 0}</div>
                        </div>

                        {/* Pending Reimbursements */}
                        <div className="tw:mb-[8px] tw:py-[10px] tw:px-[12px] tw:grid tw:grid-cols-[1fr_auto_90px] tw:gap-[16px] tw:items-center tw:bg-[#f8fafc] tw:rounded-card">
                            <div>
                                <div className="tw:text-[12px] tw:font-medium tw:text-[#0f172a]">Reimbursements</div>
                                <div className="tw:text-[11px] tw:text-[#64748b] tw:font-medium">Pending expense claims</div>
                            </div>
                            <div className="tw:flex tw:items-center tw:bg-white tw:rounded-[6px] tw:overflow-hidden tw:border tw:border-solid tw:border-line tw:[box-shadow:var(--fl-shadow4)]">
                                <span className="tw:py-0 tw:pr-0 tw:pl-[8px] tw:text-[12px] tw:font-medium tw:text-[#94a3b8]">&#8377;</span>
                                <input type="number" placeholder="0" defaultValue={0} disabled className="tw:p-[6px] tw:w-[50px] tw:text-[12px] tw:text-left tw:font-medium tw:[outline:none]" />
                            </div>
                            <div className="tw:text-[13px] tw:font-medium tw:text-[#059669] tw:text-right">+ &#8377; 0</div>
                        </div>

                        {/* DEDUCTIONS HEADERS */}
                        <div className="tw:mb-[4px] tw:pb-[4px] tw:text-[11px] tw:font-medium tw:text-[#ef4444] tw:tracking-[normal] tw:[border-bottom:1px_solid_#e2e8f0]">Recoverable from Employee (Deductions)</div>

                        {/* Notice Recovery */}
                        <div className="tw:py-[10px] tw:px-[12px] tw:grid tw:grid-cols-[1fr_auto_90px] tw:gap-[16px] tw:items-center tw:bg-[#fef2f2] tw:rounded-card">
                            <div>
                                <div className="tw:text-[12px] tw:font-medium tw:text-[#991b1b]">Notice Recovery</div>
                                <div className="tw:text-[11px] tw:text-[#b91c1c] tw:font-medium">Shortfall deduction</div>
                            </div>
                            <div className="tw:flex tw:items-center tw:bg-white tw:rounded-[6px] tw:overflow-hidden tw:border tw:border-solid tw:border-line tw:[box-shadow:var(--fl-shadow4)]">
                                <input type="number" placeholder="0" disabled className="tw:p-[6px] tw:w-[40px] tw:text-[12px] tw:text-center tw:font-medium tw:text-[#dc2626] tw:[outline:none]" />
                                <span className="tw:py-0 tw:pr-[8px] tw:pl-0 tw:text-[11px] tw:font-medium tw:text-[#f87171]">Days</span>
                            </div>
                            <div className="tw:text-[13px] tw:font-medium tw:text-[#ef4444] tw:text-right">- &#8377; {fnfData?.notice_recovery || 0}</div>
                        </div>

                        {/* Salary Advance / Loan */}
                        <div className="tw:py-[10px] tw:px-[12px] tw:grid tw:grid-cols-[1fr_auto_90px] tw:gap-[16px] tw:items-center tw:bg-[#fef2f2] tw:rounded-card">
                            <div>
                                <div className="tw:text-[12px] tw:font-medium tw:text-[#991b1b]">Loan / Advance</div>
                                <div className="tw:text-[11px] tw:text-[#b91c1c] tw:font-medium">Pending principal amount</div>
                            </div>
                            <div className="tw:flex tw:items-center tw:bg-white tw:rounded-[6px] tw:overflow-hidden tw:border tw:border-solid tw:border-line tw:[box-shadow:var(--fl-shadow4)]">
                                <span className="tw:py-0 tw:pr-0 tw:pl-[8px] tw:text-[12px] tw:font-medium tw:text-[#dc2626]">&#8377;</span>
                                <input type="number" placeholder="0" defaultValue={fnfData?.loan_deduction || 0} disabled className="tw:p-[6px] tw:w-[50px] tw:text-[12px] tw:text-left tw:font-medium tw:text-[#dc2626] tw:[outline:none]" />
                            </div>
                            <div className="tw:text-[13px] tw:font-medium tw:text-[#ef4444] tw:text-right">- &#8377; {fnfData?.loan_deduction || 0}</div>
                        </div>

                        {/* Asset Damages */}
                        <div className="tw:py-[10px] tw:px-[12px] tw:grid tw:grid-cols-[1fr_auto_90px] tw:gap-[16px] tw:items-center tw:bg-[#fef2f2] tw:rounded-card">
                            <div>
                                <div className="tw:text-[12px] tw:font-medium tw:text-[#991b1b]">Asset Damages</div>
                                <div className="tw:text-[11px] tw:text-[#b91c1c] tw:font-medium">Laptop/ID recovery</div>
                            </div>
                            <div className="tw:flex tw:items-center tw:bg-white tw:rounded-[6px] tw:overflow-hidden tw:border tw:border-solid tw:border-line tw:[box-shadow:var(--fl-shadow4)]">
                                <span className="tw:py-0 tw:pr-0 tw:pl-[8px] tw:text-[12px] tw:font-medium tw:text-[#dc2626]">&#8377;</span>
                                <input type="number" placeholder="0" className="tw:p-[6px] tw:w-[50px] tw:text-[12px] tw:text-left tw:font-medium tw:text-[#dc2626] tw:[outline:none]" />
                            </div>
                            <div className="tw:text-[13px] tw:font-medium tw:text-[#ef4444] tw:text-right">- &#8377; 0</div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}
