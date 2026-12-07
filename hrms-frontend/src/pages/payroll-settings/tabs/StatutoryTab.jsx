// "statutory" tab of PayrollSettings.
// Split out of PayrollSettings.jsx so no single file grows too large. Behaviour is unchanged.
import toast from 'react-hot-toast';
import { usePayrollSettings } from '../context';

export default function StatutoryTab() {
    const {
        appSettings,
        updateSetting,
    } = usePayrollSettings();

    return (
        <div style={{ animation: 'fadeIn 0.3s ease' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', background: '#fff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                <div>
                    <h1 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: '500', color: '#0f172a', letterSpacing: '-0.5px' }}>Statutory Configuration</h1>
                    <p style={{ margin: 0, color: '#64748b', fontSize: '13px', fontWeight: '500' }}>Manage EPF rules, ESI ceilings, LWF cycles, and Tax details.</p>
                </div>
                <button onClick={() => {
                    updateSetting('STAT_PF_NO', document.getElementById('stat_pf_no').value);
                    updateSetting('STAT_ESI_NO', document.getElementById('stat_esi_no').value);
                    updateSetting('STAT_TAN', document.getElementById('stat_tan').value);
                    updateSetting('STAT_PAN', document.getElementById('stat_pan').value);
                    toast.success('Statutory configuration saved!');
                }} style={{ padding: '10px 20px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '500', fontSize: '13px', cursor: 'pointer', boxShadow: '0 4px 12px rgba(37,99,235,0.2)' }}>
                    Save Statutory Info
                </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '24px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
        <h3 style={{ margin: '0 0 16px 0', fontSize: '15px', fontWeight: '500', color: '#0f172a', borderBottom: '1px solid #f1f5f9', paddingBottom: '12px' }}>Advanced Provident Fund (EPF) Rules</h3>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
        <div>
        <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '8px', textTransform: 'uppercase' }}>PF Registration Number</label>
        <input id="stat_pf_no" type="text" defaultValue={appSettings['STAT_PF_NO'] || ''} placeholder="DL/CPM/1234567/000" style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', outline: 'none', fontWeight: '500', boxSizing: 'border-box' }} />
        </div>
        <div>
        <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '8px', textTransform: 'uppercase' }}>Standard EPF Rate</label>
        <select style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', outline: 'none', fontWeight: '500', boxSizing: 'border-box', background: '#fff' }}>
        <option>12% (Standard for most Companies)</option>
        <option>10% (Specific Entities / Sick units)</option>
        </select>
        </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '16px' }}>
        <div>
        <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '8px', textTransform: 'uppercase' }}>Statutory Wage Ceiling</label>
        <input type="number" defaultValue="15000" style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', outline: 'none', fontWeight: '500', boxSizing: 'border-box' }} />
        </div>
        <div>
        <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '8px', textTransform: 'uppercase' }}>Employee PF Deduction</label>
        <select style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', outline: 'none', fontWeight: '500', boxSizing: 'border-box', background: '#fff' }}>
        <option>Restrict to Wage Ceiling (?1,800)</option>
        <option>Calculate on actual Basic Pay</option>
        </select>
        </div>
        <div>
        <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '8px', textTransform: 'uppercase' }}>Employer PF Contribution</label>
        <select style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', outline: 'none', fontWeight: '500', boxSizing: 'border-box', background: '#fff' }}>
        <option>Restrict to Wage Ceiling (?1,800)</option>
        <option>Match Employee PF Amount</option>
        </select>
        </div>
        </div>

        <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', fontWeight: '500', color: '#0f172a', cursor: 'pointer' }}>
        <input type="checkbox" defaultChecked style={{ width: '16px', height: '16px', accentColor: '#2563eb' }} />
        Allow Voluntary Provident Fund (VPF) for Employees
        </label>
        <div style={{ height: '1px', background: '#e2e8f0', margin: '4px 0' }}></div>
        <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', fontWeight: '500', color: '#0f172a', cursor: 'pointer' }}>
        <input type="checkbox" defaultChecked style={{ width: '16px', height: '16px', accentColor: '#2563eb' }} />
        Include Employer's PF Contribution in CTC
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', fontWeight: '500', color: '#0f172a', cursor: 'pointer' }}>
        <input type="checkbox" defaultChecked style={{ width: '16px', height: '16px', accentColor: '#2563eb' }} />
        Include EDLI (0.5%) & Admin Charges (0.5%) in CTC
        </label>
        </div>
        </div><div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '24px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                    <h3 style={{ margin: '0 0 16px 0', fontSize: '15px', fontWeight: '500', color: '#0f172a', borderBottom: '1px solid #f1f5f9', paddingBottom: '12px' }}>ESI & Labour Welfare Fund (LWF)</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '8px', textTransform: 'uppercase' }}>ESI Registration Number</label>
                            <input id="stat_esi_no" type="text" defaultValue={appSettings['STAT_ESI_NO'] || ''} placeholder="e.g. 11000123450001001" style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', outline: 'none', fontWeight: '500', boxSizing: 'border-box' }} />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '8px', textTransform: 'uppercase' }}>LWF Deduction Cycle</label>
                            <select style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', outline: 'none', fontWeight: '500', boxSizing: 'border-box', background: '#fff' }}>
                                <option>Half-Yearly (June & Dec)</option>
                                <option>Monthly</option>
                                <option>Not Applicable</option>
                            </select>
                        </div>
                    </div>
                    <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', fontWeight: '500', color: '#0f172a', cursor: 'pointer', marginBottom: '8px' }}><input type="checkbox" defaultChecked style={{ width: '16px', height: '16px', accentColor: '#2563eb' }} />Include Employer's ESI (3.25%) in CTC</label><label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', fontWeight: '500', color: '#0f172a', cursor: 'pointer' }}><input type="checkbox" defaultChecked style={{ width: '16px', height: '16px', accentColor: '#2563eb' }} />Apply ESIC Cycle Rule (Check limit in April & October only)</label>
                    </div>
                </div>

                <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '24px', gridColumn: '1 / -1', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                    <h3 style={{ margin: '0 0 16px 0', fontSize: '15px', fontWeight: '500', color: '#0f172a', borderBottom: '1px solid #f1f5f9', paddingBottom: '12px' }}>Tax Registration & Authorized Signatory</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '8px', textTransform: 'uppercase' }}>PAN Number</label>
                            <input id="stat_pan" type="text" defaultValue={appSettings['STAT_PAN'] || ''} placeholder="ABCDE1234F" style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', outline: 'none', fontWeight: '500', boxSizing: 'border-box' }} />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '8px', textTransform: 'uppercase' }}>TAN Number</label>
                            <input id="stat_tan" type="text" defaultValue={appSettings['STAT_TAN'] || ''} placeholder="DELC12345F" style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', outline: 'none', fontWeight: '500', boxSizing: 'border-box' }} />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '8px', textTransform: 'uppercase' }}>Authorized Signatory Name</label>
                            <input type="text" placeholder="e.g. Ramesh Kumar" style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', outline: 'none', fontWeight: '500', boxSizing: 'border-box' }} />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '8px', textTransform: 'uppercase' }}>Signatory Designation</label>
                            <input type="text" placeholder="e.g. Director" style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', outline: 'none', fontWeight: '500', boxSizing: 'border-box' }} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
