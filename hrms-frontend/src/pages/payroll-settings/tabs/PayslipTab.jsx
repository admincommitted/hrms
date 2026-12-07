// "payslip" tab of PayrollSettings.
// Split out of PayrollSettings.jsx so no single file grows too large. Behaviour is unchanged.
import { LayoutTemplate, Palette, Save, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { usePayrollSettings } from '../context';

export default function PayslipTab() {
    const {
        appSettings,
        companyProfile,
        updateSetting,
    } = usePayrollSettings();

    return (
        <div style={{ animation: 'fadeIn 0.3s ease' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', background: '#fff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                <div>
                    <h1 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: '500', color: '#0f172a', letterSpacing: '-0.5px' }}>Payslip Template</h1>
                    <p style={{ margin: 0, color: '#64748b', fontSize: '13px', fontWeight: '500' }}>Customize how the PDF payslips look for employees.</p>
                </div>
                <button onClick={() => toast.success("Template Saved Successfully!")} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '500', fontSize: '13px', cursor: 'pointer', boxShadow: '0 4px 12px rgba(37,99,235,0.2)' }}>
                    <Save size={18} /> Save Changes
                </button>
            </div>

            <div style={{ display: 'flex', gap: '24px' }}>
                <div style={{ width: '380px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    <div style={{ background: '#fff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                        <h3 style={{ margin: '0 0 20px 0', fontSize: '15px', fontWeight: '500', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '10px' }}><LayoutTemplate size={18} color="#2563eb"/> Structure Options</h3>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '13px', color: '#1e293b', fontWeight: '500', cursor: 'pointer' }}><input type="checkbox" checked={appSettings['PS_SHOW_LOGO'] === '1'} onChange={e => updateSetting('PS_SHOW_LOGO', e.target.checked ? '1' : '0')} style={{ width: '18px', height: '18px', accentColor: '#2563eb', cursor: 'pointer' }} /> Show Company Logo</label>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '13px', color: '#1e293b', fontWeight: '500', cursor: 'pointer' }}><input type="checkbox" checked={appSettings['PS_SHOW_LEAVE'] === '1'} onChange={e => updateSetting('PS_SHOW_LEAVE', e.target.checked ? '1' : '0')} style={{ width: '18px', height: '18px', accentColor: '#2563eb', cursor: 'pointer' }} /> Show Leave Balance (CL/PL)</label>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '13px', color: '#1e293b', fontWeight: '500', cursor: 'pointer' }}><input type="checkbox" checked={appSettings['PS_SHOW_YTD'] === '1'} onChange={e => updateSetting('PS_SHOW_YTD', e.target.checked ? '1' : '0')} style={{ width: '18px', height: '18px', accentColor: '#2563eb', cursor: 'pointer' }} /> Show YTD (Year To Date) Totals</label>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '13px', color: '#1e293b', fontWeight: '500', cursor: 'pointer' }}><input type="checkbox" checked={appSettings['PS_SHOW_PF_ER'] === '1'} onChange={e => updateSetting('PS_SHOW_PF_ER', e.target.checked ? '1' : '0')} checked={appSettings['PS_SHOW_PF_ER'] === '1'} onChange={e => updateSetting('PS_SHOW_PF_ER', e.target.checked ? '1' : '0')} style={{ width: '18px', height: '18px', accentColor: '#2563eb', cursor: 'pointer' }} /> Include Employer PF Contribution</label>
                            <div style={{ height: '1px', background: '#e2e8f0', margin: '4px 0' }}></div>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '13px', color: '#1e293b', fontWeight: '500', cursor: 'pointer' }}><input type="checkbox" checked={appSettings['PS_SHOW_PAN_UAN'] === '1'} onChange={e => updateSetting('PS_SHOW_PAN_UAN', e.target.checked ? '1' : '0')} style={{ width: '18px', height: '18px', accentColor: '#2563eb', cursor: 'pointer' }} /> Show PAN & UAN Numbers</label>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '13px', color: '#1e293b', fontWeight: '500', cursor: 'pointer' }}><input type="checkbox" checked={appSettings['PS_SHOW_BANK'] === '1'} onChange={e => updateSetting('PS_SHOW_BANK', e.target.checked ? '1' : '0')} style={{ width: '18px', height: '18px', accentColor: '#2563eb', cursor: 'pointer' }} /> Show Bank Account Details</label>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '13px', color: '#1e293b', fontWeight: '500', cursor: 'pointer' }}><input type="checkbox" checked={appSettings['PS_SHOW_DOJ'] === '1'} onChange={e => updateSetting('PS_SHOW_DOJ', e.target.checked ? '1' : '0')} style={{ width: '18px', height: '18px', accentColor: '#2563eb', cursor: 'pointer' }} /> Display Date of Joining (DOJ)</label>
                            <div style={{ height: '1px', background: '#e2e8f0', margin: '4px 0' }}></div>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '13px', color: '#1e293b', fontWeight: '500', cursor: 'pointer' }}><input type="checkbox" checked={appSettings['PS_SHOW_SIGN'] === '1'} onChange={e => updateSetting('PS_SHOW_SIGN', e.target.checked ? '1' : '0')} style={{ width: '18px', height: '18px', accentColor: '#2563eb', cursor: 'pointer' }} /> Enable Authorized Signature</label>
                        </div>
                    </div>

                    <div style={{ background: '#fff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                        <h3 style={{ margin: '0 0 20px 0', fontSize: '15px', fontWeight: '500', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '10px' }}><Palette size={18} color="#ec4899"/> Theme Colors</h3>
                        <div style={{ display: 'flex', gap: '12px' }}>
                            {['#3b82f6', '#2563eb', '#8b5cf6', '#ec4899', '#f97316', '#10b981', '#0f172a'].map((c, i) => (
                                <div key={i} style={{ width: '32px', height: '32px', borderRadius: '50%', background: c, cursor: 'pointer', border: i === 0 ? '2px solid #000' : 'none', outline: i === 0 ? '2px solid #fff' : 'none', outlineOffset: '-4px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}></div>
                            ))}
                        </div>
                    </div>
                </div>

                <div style={{ flex: 1, background: '#cbd5e1', padding: '32px', borderRadius: '12px', display: 'flex', justifyContent: 'center', backgroundImage: 'radial-gradient(#94a3b8 1px, transparent 1px)', backgroundSize: '20px 20px', minHeight: '600px' }}>
                    <div style={{ width: '100%', maxWidth: '600px', background: '#fff', padding: '32px', borderRadius: '8px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '3px solid #3b82f6', paddingBottom: '24px', marginBottom: '24px' }}>
                            <div>
                                <div style={{ fontSize: '20px', fontWeight: '500', color: '#0f172a', letterSpacing: '-0.5px' }}>{companyProfile.name}</div>
                                <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '500', marginTop: '6px', maxWidth: '350px' }}>{companyProfile.address}</div>
                                <div style={{ fontSize: '13px', color: '#1e293b', fontWeight: '500', marginTop: '12px' }}>PAYSLIP FOR SEPTEMBER 2026</div>
                            </div>
                            <div style={{ width: '80px', height: '80px', background: '#f8fafc', border: '2px dashed #cbd5e1', borderRadius: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', gap: '4px', overflow: 'hidden' }}>
                                {companyProfile.logo ? (
                                    <img src={companyProfile.logo} alt="Logo" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                                ) : (
                                    <>
                                        <Upload size={20}/>
                                        <span style={{ fontSize: '9px', fontWeight: '500' }}>LOGO</span>
                                    </>
                                )}
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px', background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                            <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '12px' }}><span style={{ color: '#64748b', fontWeight: '500' }}>Employee Name:</span><span style={{ fontWeight: '500', color: '#0f172a' }}>Amit Sharma</span></div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '12px' }}><span style={{ color: '#64748b', fontWeight: '500' }}>Employee ID:</span><span style={{ fontWeight: '500', color: '#0f172a' }}>EMP-1024</span></div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '12px' }}><span style={{ color: '#64748b', fontWeight: '500' }}>Designation:</span><span style={{ fontWeight: '500', color: '#0f172a' }}>Senior Developer</span></div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '12px' }}><span style={{ color: '#64748b', fontWeight: '500' }}>Date of Joining:</span><span style={{ fontWeight: '500', color: '#0f172a' }}>01 Apr 2023</span></div>
                            </div>
                            <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '12px' }}><span style={{ color: '#64748b', fontWeight: '500' }}>PAN Number:</span><span style={{ fontWeight: '500', color: '#0f172a' }}>ABCD1234E</span></div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '12px' }}><span style={{ color: '#64748b', fontWeight: '500' }}>UAN Number:</span><span style={{ fontWeight: '500', color: '#0f172a' }}>10092837465</span></div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '12px' }}><span style={{ color: '#64748b', fontWeight: '500' }}>Bank A/c:</span><span style={{ fontWeight: '500', color: '#0f172a' }}>XXXX-XXXX-8991</span></div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '12px' }}><span style={{ color: '#64748b', fontWeight: '500' }}>Paid Days / LWP:</span><span style={{ fontWeight: '500', color: '#0f172a' }}>30 / 0</span></div>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '20px', marginBottom: '24px' }}>
                            <div style={{ flex: 1, border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden' }}>
                                <div style={{ background: '#f1f5f9', padding: '10px 16px', fontSize: '12px', fontWeight: '500', color: '#475569', borderBottom: '1px solid #e2e8f0' }}>EARNINGS</div>
                                <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}><span style={{ fontWeight: '500', color: '#334155' }}>Basic Salary</span><span style={{ fontWeight: '500' }}>₹45,000</span></div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}><span style={{ fontWeight: '500', color: '#334155' }}>HRA</span><span style={{ fontWeight: '500' }}>₹22,500</span></div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}><span style={{ fontWeight: '500', color: '#334155' }}>Special Allowance</span><span style={{ fontWeight: '500' }}>₹26,000</span></div>
                                </div>
                                <div style={{ background: '#f8fafc', padding: '12px 16px', fontSize: '13px', fontWeight: '500', color: '#16a34a', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', marginTop: '40px' }}><span>Gross Earnings</span><span>₹93,500</span></div>
                            </div>
                            <div style={{ flex: 1, border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden' }}>
                                <div style={{ background: '#f1f5f9', padding: '10px 16px', fontSize: '12px', fontWeight: '500', color: '#475569', borderBottom: '1px solid #e2e8f0' }}>DEDUCTIONS</div>
                                <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}><span style={{ fontWeight: '500', color: '#334155' }}>Provident Fund (PF)</span><span style={{ fontWeight: '500' }}>₹1,800</span></div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}><span style={{ fontWeight: '500', color: '#334155' }}>Professional Tax</span><span style={{ fontWeight: '500' }}>₹200</span></div>
                                </div>
                                <div style={{ background: '#f8fafc', padding: '12px 16px', fontSize: '13px', fontWeight: '500', color: '#dc2626', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', marginTop: 'auto' }}><span>Total Deductions</span><span>₹2,000</span></div>
                            </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', marginBottom: '24px' }}>
                            <span style={{ fontSize: '16px', fontWeight: '500', color: '#166534' }}>NET PAYABLE AMOUNT</span>
                            <span style={{ fontSize: '24px', fontWeight: '500', color: '#166534' }}>₹91,500</span>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '40px' }}>
                            <div style={{ fontSize: '11px', color: '#64748b', fontStyle: 'italic' }}>* This is a computer generated document and does not require a physical signature.</div>
                            <div style={{ textAlign: 'center' }}>
                                <div style={{ width: '120px', borderBottom: '1px solid #cbd5e1', marginBottom: '8px', height: '40px', backgroundImage: 'url(\"data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 100 30%27%3E%3Cpath d=%27M10,25 Q15,5 25,15 T40,20 T50,10 T65,25 T80,10 T90,20%27 fill=%27none%27 stroke=%27%230f172a%27 stroke-width=%272%27/%3E%3C/svg%3E\")', backgroundRepeat: 'no-repeat', backgroundPosition: 'center', backgroundSize: 'contain' }}></div>
                                <div style={{ fontSize: '12px', fontWeight: '500', color: '#0f172a' }}>Authorized Signatory</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
