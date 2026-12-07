// "structure" tab of EmployeeMaster.
// Split out of EmployeeMaster.jsx so no single file grows too large. Behaviour is unchanged.
import { Building2, Calculator, Calendar, CalendarDays, CheckCircle, Download, IndianRupee, Mail, MapPin, MinusCircle, Phone, Plus, Printer, X } from 'lucide-react';
import React from 'react';
import { useEmployeeMaster } from '../context';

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
        renderSalaryRow,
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

    return (
        <div id="salary-breakup-container" style={{ display: 'flex', flexDirection: 'column', gap: '24px', width: '100%', maxWidth: '1000px', margin: '0 auto', background: '#fff', padding: '24px', borderRadius: '16px' }}>

            {/* Print Only Letterhead */}
            <div className="print-only" style={{ textAlign: 'center', marginBottom: '8px', borderBottom: '2px solid #e2e8f0', paddingBottom: '12px' }}>
                <h1 style={{ margin: '0 0 4px 0', color: '#0f172a', fontSize: '20px', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '1px' }}>COMMITTED CARGO CARE LTD.</h1>
                <div style={{ color: '#475569', fontSize: '10px', display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap', marginBottom: '12px', fontWeight: '500' }}>
                    <span><MapPin size={10} style={{marginRight:"4px"}}/> A-406, Road No.4, Street No.8, Mahipalpur, New Delhi-110037, India</span>
                    <span><Phone size={10} style={{marginRight:"4px"}}/> +91-11-46151111</span>
                    <span><Mail size={10} style={{marginRight:"4px"}}/> hr@committedgroup.com</span>
                    <span><Building2 size={10} style={{marginRight:"4px"}}/> www.committedgroup.com</span>
                </div>
                <div style={{ background: '#f1f5f9', display: 'inline-block', padding: '4px 24px', borderRadius: '4px', border: '1px solid #e2e8f0', fontWeight: '500', fontSize: '12px', letterSpacing: '2px', color: '#0f172a' }}>
                    ANNEXURE A : SALARY BREAKUP
                </div>
            </div>

            {/* Action Bar for Print & Excel */}
            <div className="action-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '16px' }}>
                <div>
                    <h3 style={{ margin: 0, color: '#0f172a', fontSize: '18px', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Salary & CTC Breakdown</h3>
                    <div style={{ color: '#64748b', fontSize: '12px', fontWeight: '500', marginTop: '4px' }}>CONFIDENTIAL SALARY STRUCTURE</div>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                    <button onClick={() => window.print()} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', color: '#334155', fontWeight: '500', fontSize: '12px', textTransform: 'uppercase', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }} onMouseOver={e => { e.currentTarget.style.background = '#f1f5f9'; e.currentTarget.style.borderColor = '#94a3b8'; }} onMouseOut={e => { e.currentTarget.style.background = '#f8fafc'; e.currentTarget.style.borderColor = '#cbd5e1'; }}>
                        <Printer size={14} /> Print / PDF
                    </button>
                    <button onClick={() => alert('Excel Export backend trigger goes here!')} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', background: '#10b981', border: '1px solid #059669', borderRadius: '8px', color: '#fff', fontWeight: '500', fontSize: '12px', textTransform: 'uppercase', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 4px 6px rgba(16,185,129,0.2)' }} onMouseOver={e => e.currentTarget.style.background = '#059669'} onMouseOut={e => e.currentTarget.style.background = '#10b981'}>
                        <Download size={14} /> Export Excel
                    </button>
                </div>
            </div>

            {/* Earnings Card */}
            <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 4px 15px rgba(0,0,0,0.03)' }}>
                {/* Colored Header */}
                <div style={{ background: '#f0fdf4', padding: '16px 24px', borderBottom: '1px solid #bbf7d0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ padding: '8px', background: '#dcfce7', borderRadius: '8px', color: '#15803d', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <IndianRupee size={18} />
                        </div>
                        <h4 style={{ margin: 0, color: '#14532d', textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '15px', fontWeight: '500' }}>Earnings & Allowances</h4>
                    </div>
                    <div style={{ display: 'flex' }}>
                        <div style={{ width: '180px', display: 'flex', justifyContent: 'flex-end' }}>
                            <div className="monthly-annual-pill" style={{ background: '#16a34a', color: '#fff', padding: '4px 12px', borderRadius: '20px', fontSize: '10px', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '4px', boxShadow: '0 2px 4px rgba(22,163,74,0.3)' }}><Calendar size={12} color="#fff" /> MONTHLY</div>
                        </div>
                        <div style={{ width: '150px', display: 'flex', justifyContent: 'flex-end' }}>
                            <div className="monthly-annual-pill" style={{ background: '#16a34a', color: '#fff', padding: '4px 12px', borderRadius: '20px', fontSize: '10px', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '4px', boxShadow: '0 2px 4px rgba(22,163,74,0.3)' }}><CalendarDays size={12} color="#fff" /> ANNUAL</div>
                        </div>
                    </div>
                </div>
                {/* Data Rows */}
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    {renderSalaryRow('Basic Salary', basic, setBasic, false, null, '#f1f5f9')}
                    {renderSalaryRow('House Rent Allowance (HRA)', hra, setHra, false, null, '#f1f5f9')}
                    {renderSalaryRow('Transport Allowance', transportAllowance, setTransportAllowance, false, null, '#f1f5f9')}
                    {renderSalaryRow('Medical Reimbursement', medicalReimbursement, setMedicalReimbursement, false, null, '#f1f5f9')}
                    {renderSalaryRow('Conveyance', conveyance, setConveyance, false, null, '#f1f5f9')}
                    {renderSalaryRow('Special Allowance', specialAllowance, setSpecialAllowance, false, null, '#f1f5f9')}

                    {customEarnings.map((earn, index) => (
                        <React.Fragment key={earn.id}>
                            {renderSalaryRow(
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <input type="text" value={earn.name} onChange={e => {
                                        const newArr = [...customEarnings];
                                        newArr[index].name = e.target.value;
                                        setCustomEarnings(newArr);
                                    }} placeholder="Custom Earning (e.g. Bonus)" style={{ background: '#fff', border: '1px dashed #94a3b8', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: '500', color: '#0f172a', width: '250px', outline: 'none' }} onClick={e => e.stopPropagation()} />

                                    <select value={earn.type || 'One-Time'} onChange={e => {
                                        const newArr = [...customEarnings];
                                        newArr[index].type = e.target.value;
                                        setCustomEarnings(newArr);
                                    }} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '4px', fontSize: '10px', padding: '4px', color: '#475569', outline: 'none', cursor: 'pointer', fontWeight: '500' }} onClick={e => e.stopPropagation()}>
                                        <option value="One-Time">One-Time</option>
                                        <option value="Recurring">Recurring (Carry Forward)</option>
                                    </select>

                                    <button onClick={() => {
                                        setCustomEarnings(customEarnings.filter((_, i) => i !== index));
                                    }} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' }} className="no-print-custom" title="Remove"><X size={14}/></button>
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

                    <div className="no-print" style={{ padding: '8px 24px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                          <button onClick={() => setCustomEarnings([...customEarnings, { id: Date.now(), name: '', amount: 0, type: 'One-Time' }])} style={{ background: '#fff', border: '1px dashed #16a34a', color: '#16a34a', padding: '6px 12px', borderRadius: '6px', fontSize: '11px', fontWeight: '500', display: 'inline-flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}><Plus size={12} /> Add custom earning</button>
                    </div>

                    {renderSalaryRow('Gross Salary', grossSalary, null, true, '#166534', 'transparent')}
                </div>
            </div>

            {/* Deductions Card */}
            <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 4px 15px rgba(0,0,0,0.03)' }}>
                {/* Colored Header */}
                <div style={{ background: '#fef2f2', padding: '16px 24px', borderBottom: '1px solid #fecaca', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ padding: '8px', background: '#fee2e2', borderRadius: '8px', color: '#b91c1c', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <MinusCircle size={18} />
                        </div>
                        <h4 style={{ margin: 0, color: '#7f1d1d', textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '15px', fontWeight: '500' }}>Employee Deductions</h4>
                    </div>
                    <div style={{ display: 'flex' }}>
                        <div style={{ width: '180px', display: 'flex', justifyContent: 'flex-end' }}>
                            <div className="monthly-annual-pill" style={{ background: '#dc2626', color: '#fff', padding: '4px 12px', borderRadius: '20px', fontSize: '10px', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '4px', boxShadow: '0 2px 4px rgba(220,38,38,0.3)' }}><Calendar size={12} color="#fff" /> MONTHLY</div>
                        </div>
                        <div style={{ width: '150px', display: 'flex', justifyContent: 'flex-end' }}>
                            <div className="monthly-annual-pill" style={{ background: '#dc2626', color: '#fff', padding: '4px 12px', borderRadius: '20px', fontSize: '10px', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '4px', boxShadow: '0 2px 4px rgba(220,38,38,0.3)' }}><CalendarDays size={12} color="#fff" /> ANNUAL</div>
                        </div>
                    </div>
                </div>
                {/* Data Rows */}
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    {renderSalaryRow(<div><div>P.F. (Employee Contribution)</div><div style={{ fontSize: '10px', color: '#64748b', marginTop: '4px', textTransform: 'none', fontWeight: '500', letterSpacing: 'normal' }}>12% of Basic or Rs. 3000/- whichever is less</div></div>, pf, setPf, false, null, '#f1f5f9')}
                    {renderSalaryRow(<div><div>E.S.I. (Employee Contribution)</div><div style={{ fontSize: '10px', color: '#64748b', marginTop: '4px', textTransform: 'none', fontWeight: '500', letterSpacing: 'normal' }}>0.75% of Gross</div></div>, esiEmployee, setEsiEmployee, false, null, '#f1f5f9')}
                    {renderSalaryRow('Professional Tax', pt, setPt, false, null, '#f1f5f9')}
                    {renderSalaryRow('TDS (Income Tax)', tds, setTds, false, null, '#f1f5f9')}

                    {customDeductions.map((ded, index) => (
                        <React.Fragment key={ded.id}>
                            {renderSalaryRow(
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <input type="text" value={ded.name} onChange={e => {
                                        const newArr = [...customDeductions];
                                        newArr[index].name = e.target.value;
                                        setCustomDeductions(newArr);
                                    }} placeholder="Custom Deduction (e.g. Loan)" style={{ background: '#fff', border: '1px dashed #94a3b8', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: '500', color: '#0f172a', width: '250px', outline: 'none' }} onClick={e => e.stopPropagation()} />

                                    <select value={ded.type || 'One-Time'} onChange={e => {
                                        const newArr = [...customDeductions];
                                        newArr[index].type = e.target.value;
                                        setCustomDeductions(newArr);
                                    }} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '4px', fontSize: '10px', padding: '4px', color: '#475569', outline: 'none', cursor: 'pointer', fontWeight: '500' }} onClick={e => e.stopPropagation()}>
                                        <option value="One-Time">One-Time</option>
                                        <option value="Recurring">Recurring (Carry Forward)</option>
                                    </select>

                                    <button onClick={() => {
                                        setCustomDeductions(customDeductions.filter((_, i) => i !== index));
                                    }} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' }} className="no-print-custom" title="Remove"><X size={14}/></button>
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

                    <div className="no-print" style={{ padding: '8px 24px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                          <button onClick={() => setCustomDeductions([...customDeductions, { id: Date.now(), name: '', amount: 0, type: 'One-Time' }])} style={{ background: '#fff', border: '1px dashed #ef4444', color: '#ef4444', padding: '6px 12px', borderRadius: '6px', fontSize: '11px', fontWeight: '500', display: 'inline-flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}><Plus size={12} /> Add custom deduction</button>
                    </div>

                    {renderSalaryRow('Total Deductions', totalDeductions, null, true, '#991b1b', '#e2e8f0')}
                    {renderSalaryRow('Take Home Salary (Net)', netSalary, null, true, '#16a34a', 'transparent')}
                </div>
            </div>

            {/* Employer Share Card */}
            <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 4px 15px rgba(0,0,0,0.03)' }}>
                {/* Colored Header */}
                <div style={{ background: '#eff6ff', padding: '16px 24px', borderBottom: '1px solid #bfdbfe', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ padding: '8px', background: '#dbeafe', borderRadius: '8px', color: '#1d4ed8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Building2 size={18} />
                        </div>
                        <h4 style={{ margin: 0, color: '#2563eb', textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '15px', fontWeight: '500' }}>Employer Contributions (CTC Part)</h4>
                    </div>
                    <div style={{ display: 'flex' }}>
                        <div style={{ width: '180px', display: 'flex', justifyContent: 'flex-end' }}>
                            <div className="monthly-annual-pill" style={{ background: '#2563eb', color: '#fff', padding: '4px 12px', borderRadius: '20px', fontSize: '10px', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '4px', boxShadow: '0 2px 4px rgba(37,99,235,0.3)' }}><Calendar size={12} color="#fff" /> MONTHLY</div>
                        </div>
                        <div style={{ width: '150px', display: 'flex', justifyContent: 'flex-end' }}>
                            <div className="monthly-annual-pill" style={{ background: '#2563eb', color: '#fff', padding: '4px 12px', borderRadius: '20px', fontSize: '10px', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '4px', boxShadow: '0 2px 4px rgba(37,99,235,0.3)' }}><CalendarDays size={12} color="#fff" /> ANNUAL</div>
                        </div>
                    </div>
                </div>
                {/* Data Rows */}
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    {renderSalaryRow(<div><div>P.F. (Employer Contribution)</div><div style={{ fontSize: '10px', color: '#64748b', marginTop: '4px', textTransform: 'none', fontWeight: '500', letterSpacing: 'normal' }}>12% of Basic or Rs. 3000/- whichever is less</div></div>, employerPf, setEmployerPf, false, null, '#f1f5f9')}
                    {renderSalaryRow(<div><div>E.S.I. (Employer Contribution)</div><div style={{ fontSize: '10px', color: '#64748b', marginTop: '4px', textTransform: 'none', fontWeight: '500', letterSpacing: 'normal' }}>3.25% of Gross</div></div>, esiEmployer, setEsiEmployer, false, null, '#f1f5f9')}
                    {renderSalaryRow('Earn Leave', earnLeave, setEarnLeave, false, null, '#f1f5f9')}
                    {renderSalaryRow(<div><div>Annual Bonus</div><div style={{ fontSize: '10px', color: '#64748b', marginTop: '4px', textTransform: 'none', fontWeight: '500', letterSpacing: 'normal' }}>8.33% or Rs. 7000/- whichever is less</div></div>, (annualBonus/12), e => setAnnualBonus(e * 12), false, null, '#f1f5f9')}
                    {renderSalaryRow('Mobile Reimbursement', mobileReimbursement, setMobileReimbursement, false, null, '#f1f5f9')}
                    {renderSalaryRow('Gratuity', gratuity, setGratuity, false, null, '#f1f5f9')}
                    {renderSalaryRow('Total Employer Share', totalEmployerShare, null, true, '#1d4ed8', 'transparent')}
                </div>
            </div>

            {/* Final CTC Dashboard */}
              <div style={{ display: 'flex', gap: '16px', marginTop: '8px' }}>
                  <div style={{ flex: 1, background: '#ecfdf5', borderRadius: '10px', border: '1px solid #34d399', padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'flex-end', textAlign: 'right', boxShadow: '0 4px 10px -2px rgba(16,185,129,0.1)' }}>
                      <div style={{ color: '#059669', fontSize: '11px', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '6px' }}><CheckCircle size={12}/> Take Home Salary (Net)</div>
                      <div style={{ color: '#064e3b', fontSize: '24px', fontWeight: '500', letterSpacing: '-0.5px' }}>{'\u20B9'} {netSalary.toLocaleString('en-IN')} <span style={{ fontSize: '12px', color: '#059669', fontWeight: '500' }}>/ mo</span></div>
                      <div style={{ color: '#10b981', fontSize: '12px', fontWeight: '500' }}>{'\u20B9'} {(netSalary * 12).toLocaleString('en-IN')} / year</div>
                  </div>

                  <div style={{ flex: 1, background: '#eff6ff', borderRadius: '10px', border: '1px solid #818cf8', padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'flex-end', textAlign: 'right', boxShadow: '0 4px 10px -2px rgba(37,99,235,0.1)' }}>
                      <div style={{ color: '#2563eb', fontSize: '11px', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '6px' }}><Calculator size={12}/> Total Cost to Company (CTC)</div>
                      <div style={{ color: '#312e81', fontSize: '24px', fontWeight: '500', letterSpacing: '-0.5px' }}>{'\u20B9'} {ctcMonthly.toLocaleString('en-IN')} <span style={{ fontSize: '12px', color: '#2563eb', fontWeight: '500' }}>/ mo</span></div>
                      <div style={{ color: '#2563eb', fontSize: '12px', fontWeight: '500' }}>{'\u20B9'} {ctcAnnual.toLocaleString('en-IN')} / year</div>
                  </div>
              </div>
        </div>
    );
}
