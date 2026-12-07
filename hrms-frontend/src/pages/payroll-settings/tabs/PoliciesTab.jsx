// "policies" tab of PayrollSettings.
// Split out of PayrollSettings.jsx so no single file grows too large. Behaviour is unchanged.
import toast from 'react-hot-toast';
import { usePayrollSettings } from '../context';

export default function PoliciesTab() {
    const {
        appSettings,
    } = usePayrollSettings();

    return (
        <div style={{ animation: 'fadeIn 0.3s ease' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', background: '#fff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                <div>
                    <h1 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: '500', color: '#0f172a', letterSpacing: '-0.5px' }}>Workflows & Policies</h1>
                    <p style={{ margin: 0, color: '#64748b', fontSize: '13px', fontWeight: '500' }}>Configure global probation, exit rules, and approval hierarchies.</p>
                </div>
                <button onClick={() => {
                    toast.success('Workflow Policies saved successfully!');
                }} style={{ padding: '10px 20px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '500', fontSize: '13px', cursor: 'pointer', boxShadow: '0 4px 12px rgba(37,99,235,0.2)' }}>
                    Save Policies
                </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                {/* Probation Rules */}
                <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '24px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                    <h3 style={{ margin: '0 0 16px 0', fontSize: '15px', fontWeight: '500', color: '#0f172a', borderBottom: '1px solid #f1f5f9', paddingBottom: '12px' }}>Probation & Confirmation Rules</h3>
                    <div style={{ marginBottom: '16px' }}>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '8px', textTransform: 'uppercase' }}>Default Probation Period (Days)</label>
                        <input id="pol_probation_days" type="number" defaultValue={appSettings['POL_PROBATION_DAYS'] || '90'} style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', outline: 'none', fontWeight: '500', boxSizing: 'border-box' }} />
                    </div>
                    <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', fontWeight: '500', color: '#0f172a', cursor: 'pointer' }}>
                            <input type="checkbox" defaultChecked style={{ width: '16px', height: '16px', accentColor: '#2563eb' }} />
                            Require Manager Appraisal for Confirmation
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', fontWeight: '500', color: '#0f172a', cursor: 'pointer' }}>
                            <input type="checkbox" defaultChecked={false} style={{ width: '16px', height: '16px', accentColor: '#2563eb' }} />
                            Auto-Confirm Employee after Probation Period ends
                        </label>
                    </div>
                </div>

                {/* Notice Period & Exit Rules */}
                <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '24px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                    <h3 style={{ margin: '0 0 16px 0', fontSize: '15px', fontWeight: '500', color: '#0f172a', borderBottom: '1px solid #f1f5f9', paddingBottom: '12px' }}>Exit & Notice Period Policies</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '8px', textTransform: 'uppercase' }}>Notice Period (Confirmed)</label>
                            <input id="pol_notice_period" type="number" defaultValue={appSettings['POL_NOTICE_PERIOD'] || '30'} style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', outline: 'none', fontWeight: '500', boxSizing: 'border-box' }} />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '8px', textTransform: 'uppercase' }}>Notice Period (Probation)</label>
                            <input type="number" defaultValue="15" style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', outline: 'none', fontWeight: '500', boxSizing: 'border-box' }} />
                        </div>
                    </div>
                    <div style={{ marginBottom: '16px' }}>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '8px', textTransform: 'uppercase' }}>Notice Pay Recovery Formula</label>
                        <select style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', outline: 'none', fontWeight: '500', boxSizing: 'border-box', background: '#fff' }}>
                            <option>Recover on Basic Salary only</option>
                            <option>Recover on Gross Salary</option>
                        </select>
                    </div>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', fontWeight: '500', color: '#0f172a', cursor: 'pointer' }}>
                        <input type="checkbox" defaultChecked={false} style={{ width: '16px', height: '16px', accentColor: '#2563eb' }} />
                        Allow taking leaves during Notice Period?
                    </label>
                </div>

                {/* Approval Workflows */}
                <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '24px', gridColumn: '1 / -1', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                    <h3 style={{ margin: '0 0 16px 0', fontSize: '15px', fontWeight: '500', color: '#0f172a', borderBottom: '1px solid #f1f5f9', paddingBottom: '12px' }}>Approval Workflows</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '8px', textTransform: 'uppercase' }}>Leave Approvals</label>
                            <select id="pol_leave_app" defaultValue={appSettings['POL_LEAVE_APP'] || '1'} style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', outline: 'none', fontWeight: '500', boxSizing: 'border-box', background: '#fff' }}>
                                <option value="1">1-Level (Manager Only)</option>
                                <option value="2">2-Level (Manager + HR)</option>
                            </select>
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '8px', textTransform: 'uppercase' }}>Attendance Regularizations</label>
                            <select style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', outline: 'none', fontWeight: '500', boxSizing: 'border-box', background: '#fff' }}>
                                <option>1-Level (Manager Only)</option>
                                <option>1-Level (HR Only)</option>
                            </select>
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '8px', textTransform: 'uppercase' }}>Expense Claim Approvals</label>
                            <select style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', outline: 'none', fontWeight: '500', boxSizing: 'border-box', background: '#fff' }}>
                                <option>1-Level (Reporting Manager)</option>
                                <option>2-Level (Manager + Finance)</option>
                            </select>
                        </div>
                    </div>
                    <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', fontWeight: '500', color: '#0f172a', cursor: 'pointer' }}>
                                <input type="checkbox" defaultChecked style={{ width: '16px', height: '16px', accentColor: '#2563eb' }} />
                                Auto-Approve leaves if Manager does not respond in:
                            </label>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <input type="number" defaultValue="3" style={{ width: '60px', padding: '8px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', outline: 'none', fontWeight: '500', boxSizing: 'border-box', textAlign: 'center' }} />
                            <span style={{ fontSize: '12px', fontWeight: '500', color: '#475569' }}>Days</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
