// "structure" tab of EmployeeMaster.
// Split out of EmployeeMaster.jsx so no single file grows too large. Behaviour is unchanged.
import { Building2, Calculator, Calendar, CalendarDays, CheckCircle, Download, IndianRupee, Mail, MapPin, MinusCircle, Phone, Plus, Printer, X } from 'lucide-react';
import React from 'react';
import { useEmployeeMaster } from '../context';
import SalaryRow from '../parts/SalaryRow';

export default function StructureTab() {
    const {
        annualBonus,
        basic,
        conveyance,
        ctcAnnual,
        ctcMonthly,
        customDeductions,
        customEarnings,
        earnLeave,
        employerPf,
        esiEmployee,
        esiEmployer,
        gratuity,
        grossSalary,
        hra,
        medicalReimbursement,
        mobileReimbursement,
        netSalary,
        pf,
        pt,
        setAnnualBonus,
        setBasic,
        setConveyance,
        setCustomDeductions,
        setCustomEarnings,
        setEarnLeave,
        setEmployerPf,
        setEsiEmployee,
        setEsiEmployer,
        setGratuity,
        setHra,
        setMedicalReimbursement,
        setMobileReimbursement,
        setPf,
        setPt,
        setSpecialAllowance,
        setTds,
        setTransportAllowance,
        specialAllowance,
        tds,
        totalDeductions,
        totalEmployerShare,
        transportAllowance,
    } = useEmployeeMaster();
    const renderSalaryRow = (label, value, setter, isSubtotal, highlightColor, borderColor) => (
        <SalaryRow label={label} value={value} setter={setter} isSubtotal={isSubtotal} highlightColor={highlightColor} borderColor={borderColor} />
    );

    return (
        <div id="salary-breakup-container" className="tw:my-0 tw:mx-auto tw:p-[24px] tw:flex tw:flex-col tw:gap-[24px] tw:w-full tw:max-w-[1000px] tw:bg-white tw:rounded-[16px] tw:print:gap-0 tw:print:p-0">

            {/* Print Only Letterhead */}
            <div className="tw:hidden tw:print:block tw:mb-[8px] tw:pb-[12px] tw:text-center tw:[border-bottom:2px_solid_#e2e8f0]">
                <h1 className="tw:mx-0 tw:mt-0 tw:mb-[4px] tw:text-[#0f172a] tw:text-[20px] tw:font-medium tw:tracking-[normal] tw:print:text-[16px] tw:print:mb-[2px]">COMMITTED CARGO CARE LTD.</h1>
                <div className="tw:mb-[12px] tw:text-[#475569] tw:text-[11px] tw:print:mb-[4px] tw:flex tw:justify-center tw:gap-[16px] tw:flex-wrap tw:font-medium">
                    <span><MapPin size={10} className="tw:mr-[4px]"/> A-406, Road No.4, Street No.8, Mahipalpur, New Delhi-110037, India</span>
                    <span><Phone size={10} className="tw:mr-[4px]"/> +91-11-46151111</span>
                    <span><Mail size={10} className="tw:mr-[4px]"/> hr@committedgroup.com</span>
                    <span><Building2 size={10} className="tw:mr-[4px]"/> www.committedgroup.com</span>
                </div>
                <div className="tw:py-[4px] tw:px-[24px] tw:bg-[#f1f5f9] tw:inline-block tw:rounded-[4px] tw:font-medium tw:text-[12px] tw:tracking-[normal] tw:text-[#0f172a] tw:border tw:border-solid tw:border-[#e2e8f0]">
                    ANNEXURE A : SALARY BREAKUP
                </div>
            </div>

            {/* Action Bar for Print & Excel */}
            <div className="tw:print:hidden tw:pb-[16px] tw:flex tw:justify-between tw:items-center tw:[border-bottom:1px_solid_#e2e8f0]">
                <div>
                    <h3 className="tw:m-0 tw:text-[#0f172a] tw:text-[18px] tw:font-medium tw:tracking-[normal]">Salary & CTC Breakdown</h3>
                    <div className="tw:mt-[4px] tw:text-[#64748b] tw:text-[12px] tw:font-medium">CONFIDENTIAL SALARY STRUCTURE</div>
                </div>
                <div className="tw:flex tw:gap-[12px]">
                    <button onClick={() => window.print()} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', color: '#334155', fontWeight: '500', fontSize: '12px', textTransform: 'uppercase', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }} onMouseOver={e => { e.currentTarget.style.background = '#f1f5f9'; e.currentTarget.style.borderColor = '#94a3b8'; }} onMouseOut={e => { e.currentTarget.style.background = '#f8fafc'; e.currentTarget.style.borderColor = '#cbd5e1'; }}>
                        <Printer size={14} /> Print / PDF
                    </button>
                    <button onClick={() => alert('Excel Export backend trigger goes here!')} className="tw:py-[8px] tw:px-[16px] tw:flex tw:items-center tw:gap-[8px] tw:bg-[#10b981] tw:rounded-[8px] tw:text-white tw:font-medium tw:text-[12px] tw:cursor-pointer tw:[box-shadow:0_4px_6px_rgba(16,185,129,0.2)] tw:border tw:border-solid tw:border-[#059669] tw:hover:bg-[#059669]">
                        <Download size={14} /> Export Excel
                    </button>
                </div>
            </div>

            {/* Earnings Card */}
            <div className="tw:bg-white tw:rounded-[16px] tw:overflow-hidden tw:[box-shadow:0_4px_15px_rgba(0,0,0,0.03)] tw:border tw:border-solid tw:border-line">
                {/* Colored Header */}
                <div className="tw:py-[16px] tw:px-[24px] tw:bg-[#f0fdf4] tw:print:py-[4px] tw:print:px-[8px] tw:flex tw:justify-between tw:items-center tw:[border-bottom:1px_solid_#bbf7d0]">
                    <div className="tw:flex tw:items-center tw:gap-[12px]">
                        <div className="tw:p-[8px] tw:bg-[#dcfce7] tw:rounded-card tw:text-[#15803d] tw:flex tw:items-center tw:justify-center">
                            <IndianRupee size={18} />
                        </div>
                        <h4 className="tw:m-0 tw:text-[#14532d] tw:tracking-[normal] tw:text-[15px] tw:font-medium tw:print:text-[11px] tw:print:mt-0 tw:print:mb-[2px]">Earnings & Allowances</h4>
                    </div>
                    <div className="tw:flex">
                        <div className="tw:w-[180px] tw:flex tw:justify-end">
                            <div className="tw:print:py-[2px] tw:print:px-[6px] tw:print:text-[11px] tw:print:font-extrabold tw:print:[box-shadow:none] tw:print:[border:none] tw:print:bg-transparent tw:print:text-[#475569] tw:print:[&_svg]:hidden tw:py-[4px] tw:px-[12px] tw:bg-[#16a34a] tw:text-white tw:rounded-[20px] tw:text-[11px] tw:font-medium tw:tracking-[normal] tw:flex tw:items-center tw:gap-[4px] tw:[box-shadow:0_2px_4px_rgba(22,163,74,0.3)]"><Calendar size={12} color="#fff" /> MONTHLY</div>
                        </div>
                        <div className="tw:w-[150px] tw:flex tw:justify-end">
                            <div className="tw:print:py-[2px] tw:print:px-[6px] tw:print:text-[11px] tw:print:font-extrabold tw:print:[box-shadow:none] tw:print:[border:none] tw:print:bg-transparent tw:print:text-[#475569] tw:print:[&_svg]:hidden tw:py-[4px] tw:px-[12px] tw:bg-[#16a34a] tw:text-white tw:rounded-[20px] tw:text-[11px] tw:font-medium tw:tracking-[normal] tw:flex tw:items-center tw:gap-[4px] tw:[box-shadow:0_2px_4px_rgba(22,163,74,0.3)]"><CalendarDays size={12} color="#fff" /> ANNUAL</div>
                        </div>
                    </div>
                </div>
                {/* Data Rows */}
                <div className="tw:flex tw:flex-col">
                    {renderSalaryRow('Basic Salary', basic, setBasic, false, null, '#f1f5f9')}
                    {renderSalaryRow('House Rent Allowance (HRA)', hra, setHra, false, null, '#f1f5f9')}
                    {renderSalaryRow('Transport Allowance', transportAllowance, setTransportAllowance, false, null, '#f1f5f9')}
                    {renderSalaryRow('Medical Reimbursement', medicalReimbursement, setMedicalReimbursement, false, null, '#f1f5f9')}
                    {renderSalaryRow('Conveyance', conveyance, setConveyance, false, null, '#f1f5f9')}
                    {renderSalaryRow('Special Allowance', specialAllowance, setSpecialAllowance, false, null, '#f1f5f9')}

                    {customEarnings.map((earn, index) => (
                        <React.Fragment key={earn.id}>
                            {renderSalaryRow(
                                <div className="tw:flex tw:items-center tw:gap-[8px]">
                                    <input type="text" value={earn.name} onChange={e => {
                                        const newArr = [...customEarnings];
                                        newArr[index].name = e.target.value;
                                        setCustomEarnings(newArr);
                                    }} placeholder="Custom Earning (e.g. Bonus)" className="tw:py-[4px] tw:px-[8px] tw:bg-white tw:text-[12px] tw:font-medium tw:text-[#0f172a] tw:w-[250px] tw:[outline:none] tw:focus:bg-white tw:print:[border:none] tw:print:bg-transparent tw:print:[box-shadow:none] tw:print:p-0 tw:print:h-auto tw:print:text-[10px] tw:print:text-[#0f172a] tw:print:text-left tw:print:placeholder:text-transparent tw:print:focus:bg-transparent" onClick={e => e.stopPropagation()} />

                                    <select value={earn.type || 'One-Time'} onChange={e => {
                                        const newArr = [...customEarnings];
                                        newArr[index].type = e.target.value;
                                        setCustomEarnings(newArr);
                                    }} className="tw:p-[4px] tw:bg-[#f8fafc] tw:text-[11px] tw:text-[#475569] tw:[outline:none] tw:cursor-pointer tw:font-medium tw:focus:bg-white tw:print:hidden" onClick={e => e.stopPropagation()}>
                                        <option value="One-Time">One-Time</option>
                                        <option value="Recurring">Recurring (Carry Forward)</option>
                                    </select>

                                    <button onClick={() => {
                                        setCustomEarnings(customEarnings.filter((_, i) => i !== index));
                                    }} className="tw:print:hidden tw:p-[4px] tw:[background:none] tw:text-[#ef4444] tw:cursor-pointer tw:flex tw:items-center tw:[border:none]" title="Remove"><X size={14}/></button>
                                </div>,
                                earn.amount,
                                (val) => {
                                    const newArr = [...customEarnings];
                                    newArr[index].amount = Number(val);
                                    setCustomEarnings(newArr);
                                },
                                false, null, '#f0fdf4'
                            )}
                        </React.Fragment>
                    ))}

                    <div className="tw:print:hidden tw:py-[8px] tw:px-[24px] tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">
                          <button onClick={() => setCustomEarnings([...customEarnings, { id: Date.now(), name: '', amount: 0, type: 'One-Time' }])} className="tw:py-[6px] tw:px-[12px] tw:bg-white tw:text-[#16a34a] tw:rounded-[6px] tw:text-[12px] tw:font-medium tw:inline-flex tw:items-center tw:gap-[4px] tw:cursor-pointer tw:border tw:border-dashed tw:border-[#16a34a]"><Plus size={12} /> Add custom earning</button>
                    </div>

                    {renderSalaryRow('Gross Salary', grossSalary, null, true, '#166534', 'transparent')}
                </div>
            </div>

            {/* Deductions Card */}
            <div className="tw:bg-white tw:rounded-[16px] tw:overflow-hidden tw:[box-shadow:0_4px_15px_rgba(0,0,0,0.03)] tw:border tw:border-solid tw:border-line">
                {/* Colored Header */}
                <div className="tw:py-[16px] tw:px-[24px] tw:bg-[#fef2f2] tw:print:py-[4px] tw:print:px-[8px] tw:flex tw:justify-between tw:items-center tw:[border-bottom:1px_solid_#fecaca]">
                    <div className="tw:flex tw:items-center tw:gap-[12px]">
                        <div className="tw:p-[8px] tw:bg-[#fee2e2] tw:rounded-card tw:text-[#b91c1c] tw:flex tw:items-center tw:justify-center">
                            <MinusCircle size={18} />
                        </div>
                        <h4 className="tw:m-0 tw:text-[#7f1d1d] tw:tracking-[normal] tw:text-[15px] tw:font-medium tw:print:text-[11px] tw:print:mt-0 tw:print:mb-[2px]">Employee Deductions</h4>
                    </div>
                    <div className="tw:flex">
                        <div className="tw:w-[180px] tw:flex tw:justify-end">
                            <div className="tw:print:py-[2px] tw:print:px-[6px] tw:print:text-[11px] tw:print:font-extrabold tw:print:[box-shadow:none] tw:print:[border:none] tw:print:bg-transparent tw:print:text-[#475569] tw:print:[&_svg]:hidden tw:py-[4px] tw:px-[12px] tw:bg-[#dc2626] tw:text-white tw:rounded-[20px] tw:text-[11px] tw:font-medium tw:tracking-[normal] tw:flex tw:items-center tw:gap-[4px] tw:[box-shadow:0_2px_4px_rgba(220,38,38,0.3)]"><Calendar size={12} color="#fff" /> MONTHLY</div>
                        </div>
                        <div className="tw:w-[150px] tw:flex tw:justify-end">
                            <div className="tw:print:py-[2px] tw:print:px-[6px] tw:print:text-[11px] tw:print:font-extrabold tw:print:[box-shadow:none] tw:print:[border:none] tw:print:bg-transparent tw:print:text-[#475569] tw:print:[&_svg]:hidden tw:py-[4px] tw:px-[12px] tw:bg-[#dc2626] tw:text-white tw:rounded-[20px] tw:text-[11px] tw:font-medium tw:tracking-[normal] tw:flex tw:items-center tw:gap-[4px] tw:[box-shadow:0_2px_4px_rgba(220,38,38,0.3)]"><CalendarDays size={12} color="#fff" /> ANNUAL</div>
                        </div>
                    </div>
                </div>
                {/* Data Rows */}
                <div className="tw:flex tw:flex-col">
                    {renderSalaryRow(<div><div>P.F. (Employee Contribution)</div><div className="tw:mt-[4px] tw:text-[11px] tw:text-[#64748b] tw:font-medium tw:tracking-[normal]">12% of Basic or Rs. 3000/- whichever is less</div></div>, pf, setPf, false, null, '#f1f5f9')}
                    {renderSalaryRow(<div><div>E.S.I. (Employee Contribution)</div><div className="tw:mt-[4px] tw:text-[11px] tw:text-[#64748b] tw:font-medium tw:tracking-[normal]">0.75% of Gross</div></div>, esiEmployee, setEsiEmployee, false, null, '#f1f5f9')}
                    {renderSalaryRow('Professional Tax', pt, setPt, false, null, '#f1f5f9')}
                    {renderSalaryRow('TDS (Income Tax)', tds, setTds, false, null, '#f1f5f9')}

                    {customDeductions.map((ded, index) => (
                        <React.Fragment key={ded.id}>
                            {renderSalaryRow(
                                <div className="tw:flex tw:items-center tw:gap-[8px]">
                                    <input type="text" value={ded.name} onChange={e => {
                                        const newArr = [...customDeductions];
                                        newArr[index].name = e.target.value;
                                        setCustomDeductions(newArr);
                                    }} placeholder="Custom Deduction (e.g. Loan)" className="tw:py-[4px] tw:px-[8px] tw:bg-white tw:text-[12px] tw:font-medium tw:text-[#0f172a] tw:w-[250px] tw:[outline:none] tw:focus:bg-white tw:print:[border:none] tw:print:bg-transparent tw:print:[box-shadow:none] tw:print:p-0 tw:print:h-auto tw:print:text-[10px] tw:print:text-[#0f172a] tw:print:text-left tw:print:placeholder:text-transparent tw:print:focus:bg-transparent" onClick={e => e.stopPropagation()} />

                                    <select value={ded.type || 'One-Time'} onChange={e => {
                                        const newArr = [...customDeductions];
                                        newArr[index].type = e.target.value;
                                        setCustomDeductions(newArr);
                                    }} className="tw:p-[4px] tw:bg-[#f8fafc] tw:text-[11px] tw:text-[#475569] tw:[outline:none] tw:cursor-pointer tw:font-medium tw:focus:bg-white tw:print:hidden" onClick={e => e.stopPropagation()}>
                                        <option value="One-Time">One-Time</option>
                                        <option value="Recurring">Recurring (Carry Forward)</option>
                                    </select>

                                    <button onClick={() => {
                                        setCustomDeductions(customDeductions.filter((_, i) => i !== index));
                                    }} className="tw:print:hidden tw:p-[4px] tw:[background:none] tw:text-[#ef4444] tw:cursor-pointer tw:flex tw:items-center tw:[border:none]" title="Remove"><X size={14}/></button>
                                </div>,
                                ded.amount,
                                (val) => {
                                    const newArr = [...customDeductions];
                                    newArr[index].amount = Number(val);
                                    setCustomDeductions(newArr);
                                },
                                false, null, '#fff1f2'
                            )}
                        </React.Fragment>
                    ))}

                    <div className="tw:print:hidden tw:py-[8px] tw:px-[24px] tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">
                          <button onClick={() => setCustomDeductions([...customDeductions, { id: Date.now(), name: '', amount: 0, type: 'One-Time' }])} className="tw:py-[6px] tw:px-[12px] tw:bg-white tw:text-[#ef4444] tw:rounded-[6px] tw:text-[12px] tw:font-medium tw:inline-flex tw:items-center tw:gap-[4px] tw:cursor-pointer tw:border tw:border-dashed tw:border-[#ef4444]"><Plus size={12} /> Add custom deduction</button>
                    </div>

                    {renderSalaryRow('Total Deductions', totalDeductions, null, true, '#991b1b', '#e2e8f0')}
                    {renderSalaryRow('Take Home Salary (Net)', netSalary, null, true, '#16a34a', 'transparent')}
                </div>
            </div>

            {/* Employer Share Card */}
            <div className="tw:bg-white tw:rounded-[16px] tw:overflow-hidden tw:[box-shadow:0_4px_15px_rgba(0,0,0,0.03)] tw:border tw:border-solid tw:border-line">
                {/* Colored Header */}
                <div className="tw:py-[16px] tw:px-[24px] tw:bg-[#eff6ff] tw:print:py-[4px] tw:print:px-[8px] tw:flex tw:justify-between tw:items-center tw:[border-bottom:1px_solid_#bfdbfe]">
                    <div className="tw:flex tw:items-center tw:gap-[12px]">
                        <div className="tw:p-[8px] tw:bg-[#dbeafe] tw:rounded-card tw:text-[#1d4ed8] tw:flex tw:items-center tw:justify-center">
                            <Building2 size={18} />
                        </div>
                        <h4 className="tw:m-0 tw:text-[#2563eb] tw:tracking-[normal] tw:text-[15px] tw:font-medium tw:print:text-[11px] tw:print:mt-0 tw:print:mb-[2px]">Employer Contributions (CTC Part)</h4>
                    </div>
                    <div className="tw:flex">
                        <div className="tw:w-[180px] tw:flex tw:justify-end">
                            <div className="tw:print:py-[2px] tw:print:px-[6px] tw:print:text-[11px] tw:print:font-extrabold tw:print:[box-shadow:none] tw:print:[border:none] tw:print:bg-transparent tw:print:text-[#475569] tw:print:[&_svg]:hidden tw:py-[4px] tw:px-[12px] tw:bg-[#2563eb] tw:text-white tw:rounded-[20px] tw:text-[11px] tw:font-medium tw:tracking-[normal] tw:flex tw:items-center tw:gap-[4px] tw:[box-shadow:0_2px_4px_rgba(37,99,235,0.3)]"><Calendar size={12} color="#fff" /> MONTHLY</div>
                        </div>
                        <div className="tw:w-[150px] tw:flex tw:justify-end">
                            <div className="tw:print:py-[2px] tw:print:px-[6px] tw:print:text-[11px] tw:print:font-extrabold tw:print:[box-shadow:none] tw:print:[border:none] tw:print:bg-transparent tw:print:text-[#475569] tw:print:[&_svg]:hidden tw:py-[4px] tw:px-[12px] tw:bg-[#2563eb] tw:text-white tw:rounded-[20px] tw:text-[11px] tw:font-medium tw:tracking-[normal] tw:flex tw:items-center tw:gap-[4px] tw:[box-shadow:0_2px_4px_rgba(37,99,235,0.3)]"><CalendarDays size={12} color="#fff" /> ANNUAL</div>
                        </div>
                    </div>
                </div>
                {/* Data Rows */}
                <div className="tw:flex tw:flex-col">
                    {renderSalaryRow(<div><div>P.F. (Employer Contribution)</div><div className="tw:mt-[4px] tw:text-[11px] tw:text-[#64748b] tw:font-medium tw:tracking-[normal]">12% of Basic or Rs. 3000/- whichever is less</div></div>, employerPf, setEmployerPf, false, null, '#f1f5f9')}
                    {renderSalaryRow(<div><div>E.S.I. (Employer Contribution)</div><div className="tw:mt-[4px] tw:text-[11px] tw:text-[#64748b] tw:font-medium tw:tracking-[normal]">3.25% of Gross</div></div>, esiEmployer, setEsiEmployer, false, null, '#f1f5f9')}
                    {renderSalaryRow('Earn Leave', earnLeave, setEarnLeave, false, null, '#f1f5f9')}
                    {renderSalaryRow(<div><div>Annual Bonus</div><div className="tw:mt-[4px] tw:text-[11px] tw:text-[#64748b] tw:font-medium tw:tracking-[normal]">8.33% or Rs. 7000/- whichever is less</div></div>, (annualBonus/12), e => setAnnualBonus(e * 12), false, null, '#f1f5f9')}
                    {renderSalaryRow('Mobile Reimbursement', mobileReimbursement, setMobileReimbursement, false, null, '#f1f5f9')}
                    {renderSalaryRow('Gratuity', gratuity, setGratuity, false, null, '#f1f5f9')}
                    {renderSalaryRow('Total Employer Share', totalEmployerShare, null, true, '#1d4ed8', 'transparent')}
                </div>
            </div>

            {/* Final CTC Dashboard */}
              <div className="tw:mt-[8px] tw:flex tw:gap-[16px]">
                  <div className="tw:py-[12px] tw:px-[16px] tw:flex-1 tw:bg-[#ecfdf5] tw:rounded-card tw:flex tw:flex-col tw:gap-[4px] tw:items-end tw:text-right tw:[box-shadow:0_4px_10px_-2px_rgba(16,185,129,0.1)] tw:border tw:border-solid tw:border-[#34d399]">
                      <div className="tw:text-[#059669] tw:text-[12px] tw:font-medium tw:tracking-[normal] tw:flex tw:items-center tw:gap-[6px]"><CheckCircle size={12}/> Take Home Salary (Net)</div>
                      <div className="tw:text-[#064e3b] tw:text-[24px] tw:font-medium tw:tracking-[normal]">{'\u20B9'} {netSalary.toLocaleString('en-IN')} <span className="tw:text-[12px] tw:text-[#059669] tw:font-medium">/ mo</span></div>
                      <div className="tw:text-[#10b981] tw:text-[12px] tw:font-medium">{'\u20B9'} {(netSalary * 12).toLocaleString('en-IN')} / year</div>
                  </div>

                  <div className="tw:py-[12px] tw:px-[16px] tw:flex-1 tw:bg-[#eff6ff] tw:rounded-card tw:flex tw:flex-col tw:gap-[4px] tw:items-end tw:text-right tw:[box-shadow:0_4px_10px_-2px_rgba(37,99,235,0.1)] tw:border tw:border-solid tw:border-[#818cf8]">
                      <div className="tw:text-[#2563eb] tw:text-[12px] tw:font-medium tw:tracking-[normal] tw:flex tw:items-center tw:gap-[6px]"><Calculator size={12}/> Total Cost to Company (CTC)</div>
                      <div className="tw:text-[#312e81] tw:text-[24px] tw:font-medium tw:tracking-[normal]">{'\u20B9'} {ctcMonthly.toLocaleString('en-IN')} <span className="tw:text-[12px] tw:text-[#2563eb] tw:font-medium">/ mo</span></div>
                      <div className="tw:text-[#2563eb] tw:text-[12px] tw:font-medium">{'\u20B9'} {ctcAnnual.toLocaleString('en-IN')} / year</div>
                  </div>
              </div>
        </div>
    );
}
