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
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', animation: 'fadeIn 0.3s ease' }}>

            {/* Header & Actions */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', paddingBottom: '8px', borderBottom: '1px solid #e2e8f0' }}>
                <div>
                    <h3 style={{ margin: '0 0 4px 0', fontSize: '18px', fontWeight: '500', color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Full & Final Settlement</h3>
                    <p style={{ margin: 0, fontSize: '11px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Calculate pending dues and generate settlement letter.</p>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                    <button onClick={() => toast.success("Printing Experience Letter...")} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', color: '#475569', fontWeight: '500', fontSize: '11px', cursor: 'pointer', textTransform: 'uppercase', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}><Printer size={14}/> Print Letter</button>
                    <button onClick={() => toast.success("Initiating Final Settlement Process...")} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', background: '#2563eb', border: 'none', borderRadius: '8px', color: '#fff', fontWeight: '500', fontSize: '11px', cursor: 'pointer', textTransform: 'uppercase', boxShadow: '0 4px 10px rgba(37,99,235,0.2)' }}><CheckCircle2 size={14}/> Process F&F</button>
                </div>
            </div>

            {/* Top Summary Banner (Sleek & Light) */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
                <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ width: '40px', height: '40px', background: '#dcfce7', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#16a34a' }}>
                        <Calculator size={20} />
                    </div>
                    <div>
                        <div style={{ fontSize: '10px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '2px' }}>Total Payables</div>
                        <div style={{ fontSize: '18px', fontWeight: '500', color: '#0f172a' }}>&#8377; { (fnfData?.leave_encashment || 0) + (fnfData?.gratuity || 0) }</div>
                    </div>
                </div>

                <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ width: '40px', height: '40px', background: '#fef2f2', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#dc2626' }}>
                        <X size={20} />
                    </div>
                    <div>
                        <div style={{ fontSize: '10px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '2px' }}>Total Recoveries</div>
                        <div style={{ fontSize: '18px', fontWeight: '500', color: '#0f172a' }}>- &#8377; { (fnfData?.loan_deduction || 0) + (fnfData?.notice_recovery || 0) }</div>
                    </div>
                </div>

                <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: '12px', padding: '16px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 4px 10px rgba(16,185,129,0.05)' }}>
                    <div style={{ width: '40px', height: '40px', background: '#10b981', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
                        <CheckCircle2 size={20} />
                    </div>
                    <div>
                        <div style={{ fontSize: '10px', color: '#047857', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '2px' }}>Net Amount Payable</div>
                        <div style={{ fontSize: '20px', fontWeight: '500', color: '#065f46' }}>&#8377; { fnfData?.net_payable || 0 }</div>
                    </div>
                </div>
            </div>

            {/* Main Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>

                {/* Exit Details */}
                <div style={{ background: '#fff', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px rgba(0,0,0,0.02)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                        <div style={{ background: '#f1f5f9', padding: '8px', borderRadius: '8px' }}><Calendar size={16} color="#3b82f6"/></div>
                        <h4 style={{ margin: 0, color: '#0f172a', textTransform: 'uppercase', fontSize: '13px', fontWeight: '500', letterSpacing: '0.5px' }}>Exit Details</h4>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '10px', fontWeight: '500', color: '#64748b', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Resignation Date</label>
                            <input type="date" style={{ width: '100%', padding: '10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '12px', outline: 'none', fontWeight: '500', color: '#0f172a', transition: 'all 0.2s' }} />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '10px', fontWeight: '500', color: '#64748b', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Last Working Date</label>
                            <input type="date" style={{ width: '100%', padding: '10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '12px', outline: 'none', fontWeight: '500', color: '#0f172a', transition: 'all 0.2s' }} />
                        </div>
                        <div style={{ gridColumn: '1 / -1' }}>
                            <label style={{ display: 'block', fontSize: '10px', fontWeight: '500', color: '#64748b', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Notice Period Status</label>
                            <select style={{ width: '100%', padding: '10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '12px', outline: 'none', fontWeight: '500', color: '#0f172a', textTransform: 'uppercase' }}>
                                <option>Fully Served (No Deduction)</option>
                                <option>Not Served (Recovery Applicable)</option>
                                <option>Partially Served</option>
                            </select>
                        </div>
                        <div style={{ gridColumn: '1 / -1' }}>
                            <label style={{ display: 'block', fontSize: '10px', fontWeight: '500', color: '#64748b', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Reason for Leaving</label>
                            <select style={{ width: '100%', padding: '10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '12px', outline: 'none', fontWeight: '500', color: '#0f172a', textTransform: 'uppercase' }}>
                                <option>Better Opportunity</option>
                                <option>Personal / Family Reasons</option>
                                <option>Health Issues</option>
                                <option>Terminated by Employer</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Settlement Adjustments */}
                <div style={{ background: '#fff', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px rgba(0,0,0,0.02)', gridRow: 'span 2' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                        <div style={{ background: '#f1f5f9', padding: '8px', borderRadius: '8px' }}><Calculator size={16} color="#2563eb"/></div>
                        <h4 style={{ margin: 0, color: '#0f172a', textTransform: 'uppercase', fontSize: '13px', fontWeight: '500', letterSpacing: '0.5px' }}>Financial Components</h4>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>

                        {/* EARNINGS HEADERS */}
                        <div style={{ fontSize: '10px', fontWeight: '500', color: '#10b981', textTransform: 'uppercase', letterSpacing: '1px', paddingBottom: '4px', borderBottom: '1px solid #e2e8f0', marginBottom: '4px' }}>Payable to Employee (Earnings)</div>

                        {/* Unpaid Salary */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 90px', gap: '16px', alignItems: 'center', background: '#f8fafc', padding: '10px 12px', borderRadius: '8px' }}>
                            <div>
                                <div style={{ fontSize: '12px', fontWeight: '500', color: '#0f172a', textTransform: 'uppercase' }}>Unpaid Salary</div>
                                <div style={{ fontSize: '10px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase' }}>Pending month days</div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '6px', overflow: 'hidden' }}>
                                <input type="number" placeholder="0" defaultValue="12" disabled style={{ width: '40px', padding: '6px', border: 'none', background: 'transparent', fontSize: '12px', textAlign: 'center', fontWeight: '500', outline: 'none' }} />
                                <span style={{ fontSize: '10px', fontWeight: '500', color: '#94a3b8', padding: '0 8px 0 0', textTransform: 'uppercase' }}>Days</span>
                            </div>
                            <div style={{ fontSize: '13px', fontWeight: '500', color: '#059669', textAlign: 'right' }}>+ &#8377; {fnfData?.unpaid_salary || 0}</div>
                        </div>

                        {/* Leave Encashment */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 90px', gap: '16px', alignItems: 'center', background: '#f8fafc', padding: '10px 12px', borderRadius: '8px' }}>
                            <div>
                                <div style={{ fontSize: '12px', fontWeight: '500', color: '#0f172a', textTransform: 'uppercase' }}>Leave Encashment</div>
                                <div style={{ fontSize: '10px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase' }}>Earned Leaves balance</div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '6px', overflow: 'hidden' }}>
                                <input type="number" placeholder="0" defaultValue={fnfData?.leave_encashment || 0} disabled style={{ width: '40px', padding: '6px', border: 'none', background: 'transparent', fontSize: '12px', textAlign: 'center', fontWeight: '500', outline: 'none' }} />
                                <span style={{ fontSize: '10px', fontWeight: '500', color: '#94a3b8', padding: '0 8px 0 0', textTransform: 'uppercase' }}>ELs</span>
                            </div>
                            <div style={{ fontSize: '13px', fontWeight: '500', color: '#059669', textAlign: 'right' }}>+ &#8377; {fnfData?.leave_encashment || 0}</div>
                        </div>

                        {/* Gratuity */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 90px', gap: '16px', alignItems: 'center', background: '#f8fafc', padding: '10px 12px', borderRadius: '8px' }}>
                            <div>
                                <div style={{ fontSize: '12px', fontWeight: '500', color: '#0f172a', textTransform: 'uppercase' }}>Gratuity</div>
                                <div style={{ fontSize: '10px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase' }}>Completed &gt; 5 Years</div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '6px', overflow: 'hidden' }}>
                                <span style={{ fontSize: '12px', fontWeight: '500', color: '#94a3b8', padding: '0 0 0 8px' }}>&#8377;</span>
                                <input type="number" placeholder="0" defaultValue={fnfData?.gratuity || 0} disabled style={{ width: '50px', padding: '6px', border: 'none', background: 'transparent', fontSize: '12px', textAlign: 'left', fontWeight: '500', outline: 'none' }} />
                            </div>
                            <div style={{ fontSize: '13px', fontWeight: '500', color: '#059669', textAlign: 'right' }}>+ &#8377; {fnfData?.gratuity || 0}</div>
                        </div>

                        {/* Pending Reimbursements */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 90px', gap: '16px', alignItems: 'center', background: '#f8fafc', padding: '10px 12px', borderRadius: '8px', marginBottom: '8px' }}>
                            <div>
                                <div style={{ fontSize: '12px', fontWeight: '500', color: '#0f172a', textTransform: 'uppercase' }}>Reimbursements</div>
                                <div style={{ fontSize: '10px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase' }}>Pending expense claims</div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '6px', overflow: 'hidden' }}>
                                <span style={{ fontSize: '12px', fontWeight: '500', color: '#94a3b8', padding: '0 0 0 8px' }}>&#8377;</span>
                                <input type="number" placeholder="0" defaultValue={0} disabled style={{ width: '50px', padding: '6px', border: 'none', background: 'transparent', fontSize: '12px', textAlign: 'left', fontWeight: '500', outline: 'none' }} />
                            </div>
                            <div style={{ fontSize: '13px', fontWeight: '500', color: '#059669', textAlign: 'right' }}>+ &#8377; 0</div>
                        </div>

                        {/* DEDUCTIONS HEADERS */}
                        <div style={{ fontSize: '10px', fontWeight: '500', color: '#ef4444', textTransform: 'uppercase', letterSpacing: '1px', paddingBottom: '4px', borderBottom: '1px solid #e2e8f0', marginBottom: '4px' }}>Recoverable from Employee (Deductions)</div>

                        {/* Notice Recovery */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 90px', gap: '16px', alignItems: 'center', background: '#fef2f2', padding: '10px 12px', borderRadius: '8px' }}>
                            <div>
                                <div style={{ fontSize: '12px', fontWeight: '500', color: '#991b1b', textTransform: 'uppercase' }}>Notice Recovery</div>
                                <div style={{ fontSize: '10px', color: '#b91c1c', fontWeight: '500', textTransform: 'uppercase' }}>Shortfall deduction</div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', background: '#fff', border: '1px solid #fecaca', borderRadius: '6px', overflow: 'hidden' }}>
                                <input type="number" placeholder="0" disabled style={{ width: '40px', padding: '6px', border: 'none', background: 'transparent', fontSize: '12px', textAlign: 'center', fontWeight: '500', color: '#dc2626', outline: 'none' }} />
                                <span style={{ fontSize: '10px', fontWeight: '500', color: '#f87171', padding: '0 8px 0 0', textTransform: 'uppercase' }}>Days</span>
                            </div>
                            <div style={{ fontSize: '13px', fontWeight: '500', color: '#ef4444', textAlign: 'right' }}>- &#8377; {fnfData?.notice_recovery || 0}</div>
                        </div>

                        {/* Salary Advance / Loan */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 90px', gap: '16px', alignItems: 'center', background: '#fef2f2', padding: '10px 12px', borderRadius: '8px' }}>
                            <div>
                                <div style={{ fontSize: '12px', fontWeight: '500', color: '#991b1b', textTransform: 'uppercase' }}>Loan / Advance</div>
                                <div style={{ fontSize: '10px', color: '#b91c1c', fontWeight: '500', textTransform: 'uppercase' }}>Pending principal amount</div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', background: '#fff', border: '1px solid #fecaca', borderRadius: '6px', overflow: 'hidden' }}>
                                <span style={{ fontSize: '12px', fontWeight: '500', color: '#dc2626', padding: '0 0 0 8px' }}>&#8377;</span>
                                <input type="number" placeholder="0" defaultValue={fnfData?.loan_deduction || 0} disabled style={{ width: '50px', padding: '6px', border: 'none', background: 'transparent', fontSize: '12px', textAlign: 'left', fontWeight: '500', color: '#dc2626', outline: 'none' }} />
                            </div>
                            <div style={{ fontSize: '13px', fontWeight: '500', color: '#ef4444', textAlign: 'right' }}>- &#8377; {fnfData?.loan_deduction || 0}</div>
                        </div>

                        {/* Asset Damages */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 90px', gap: '16px', alignItems: 'center', background: '#fef2f2', padding: '10px 12px', borderRadius: '8px' }}>
                            <div>
                                <div style={{ fontSize: '12px', fontWeight: '500', color: '#991b1b', textTransform: 'uppercase' }}>Asset Damages</div>
                                <div style={{ fontSize: '10px', color: '#b91c1c', fontWeight: '500', textTransform: 'uppercase' }}>Laptop/ID recovery</div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', background: '#fff', border: '1px solid #fecaca', borderRadius: '6px', overflow: 'hidden' }}>
                                <span style={{ fontSize: '12px', fontWeight: '500', color: '#dc2626', padding: '0 0 0 8px' }}>&#8377;</span>
                                <input type="number" placeholder="0" style={{ width: '50px', padding: '6px', border: 'none', background: 'transparent', fontSize: '12px', textAlign: 'left', fontWeight: '500', color: '#dc2626', outline: 'none' }} />
                            </div>
                            <div style={{ fontSize: '13px', fontWeight: '500', color: '#ef4444', textAlign: 'right' }}>- &#8377; 0</div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}
