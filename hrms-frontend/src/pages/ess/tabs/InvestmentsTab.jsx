// "investments" tab of EmployeePortal.
// Split out of EmployeePortal.jsx so no single file grows too large. Behaviour is unchanged.
import { FileCheck } from 'lucide-react';
import { useEmployeePortal } from '../context';

export default function InvestmentsTab() {
    const {
        T,
    } = useEmployeePortal();

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{...T.card, background: 'linear-gradient(135deg, #f8fafc 0%, #fff 100%)', border: '1px solid #e2e8f0'}}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h3 style={{...T.header, margin: 0, color: '#0f172a'}}>My IT Declarations (TDS)</h3>
                        <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>Declare your investments to save income tax for the current financial year.</div>
                    </div>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                        <div style={{ fontSize: '12px', fontWeight: '500', color: '#64748b' }}>FINANCIAL YEAR:</div>
                        <select style={{ padding: '6px 24px 6px 12px', fontSize: '12px', fontWeight: '500', background: '#fff', border: `1px solid ${T.border}`, borderRadius: '6px', color: '#0f172a', appearance: 'auto' }}>
                            <option value="2026-2027">FY 2026-2027</option>
                            <option value="2025-2026">FY 2025-2026</option>
                        </select>
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '20px' }}>
                {/* Left Column - Regime & Summary */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div style={T.card}>
                        <div style={{ fontSize: '12px', fontWeight: '500', color: '#0f172a', textTransform: 'uppercase', marginBottom: '16px' }}>Income Tax Regime</div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', border: '1px solid #3b82f6', borderRadius: '8px', background: '#eff6ff', cursor: 'pointer' }}>
                                <input type="radio" name="tax_regime" style={{ accentColor: '#3b82f6' }} />
                                <div>
                                    <div style={{ fontSize: '13px', fontWeight: '500', color: '#2563eb' }}>Old Tax Regime</div>
                                    <div style={{ fontSize: '10px', color: '#3b82f6', marginTop: '2px' }}>Allows standard deductions & 80C exemptions</div>
                                </div>
                            </label>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer', opacity: 0.7 }}>
                                <input type="radio" name="tax_regime" disabled />
                                <div>
                                    <div style={{ fontSize: '13px', fontWeight: '500', color: '#64748b' }}>New Tax Regime</div>
                                    <div style={{ fontSize: '10px', color: '#94a3b8', marginTop: '2px' }}>Lower tax slabs but no exemptions</div>
                                </div>
                            </label>
                        </div>
                        <button style={{ ...T.btnPrimary, background: '#1e293b', width: '100%', justifyContent: 'center', marginTop: '16px', fontSize: '12px', padding: '10px' }}>CHANGE REGIME</button>
                    </div>

                    <div style={{ ...T.card, background: '#f8fafc' }}>
                        <div style={{ fontSize: '12px', fontWeight: '500', color: '#0f172a', textTransform: 'uppercase', marginBottom: '16px' }}>Declaration Summary</div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed #cbd5e1', paddingBottom: '8px' }}>
                                <span style={{ fontSize: '11px', color: '#64748b', fontWeight: '500' }}>TOTAL DECLARED</span>
                                <span style={{ fontSize: '13px', color: '#0f172a', fontWeight: '500' }}>₹ 0</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed #cbd5e1', paddingBottom: '8px' }}>
                                <span style={{ fontSize: '11px', color: '#64748b', fontWeight: '500' }}>TOTAL APPROVED</span>
                                <span style={{ fontSize: '13px', color: '#16a34a', fontWeight: '500' }}>₹ 0</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ fontSize: '11px', color: '#64748b', fontWeight: '500' }}>EST. TAX SAVED</span>
                                <span style={{ fontSize: '13px', color: '#3b82f6', fontWeight: '500' }}>₹ 0</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column - Declarations List */}
                <div style={{ ...T.card, display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                        <div style={{ fontSize: '12px', fontWeight: '500', color: '#0f172a', textTransform: 'uppercase' }}>Investment Proofs</div>
                        <button style={{ ...T.btnPrimary, fontSize: '11px', padding: '6px 12px', gap: '6px' }}>+ ADD DECLARATION</button>
                    </div>

                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr>
                                <th style={{ ...T.th, paddingLeft: '0' }}>SECTION</th>
                                <th style={T.th}>INVESTMENT TYPE</th>
                                <th style={{ ...T.th, textAlign: 'right' }}>DECLARED (₹)</th>
                                <th style={{ ...T.th, textAlign: 'right' }}>APPROVED (₹)</th>
                                <th style={{ ...T.th, textAlign: 'right' }}>STATUS</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td colSpan="5" style={{ padding: '24px', textAlign: 'center', color: '#94a3b8', fontSize: '12px' }}>No investment proofs submitted yet</td>
                            </tr>
                        </tbody>
                    </table>

                    <div style={{ marginTop: 'auto', paddingTop: '20px', borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ fontSize: '11px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <FileCheck size={14} color="#3b82f6" /> Proof submission deadline is <strong>31 Jan 2027</strong>.
                        </div>
                        <button style={{ ...T.btnPrimary, background: '#3b82f6', fontSize: '11px', padding: '8px 16px' }}>SUBMIT TO HR</button>
                    </div>
                </div>
            </div>
        </div>
    );
}
