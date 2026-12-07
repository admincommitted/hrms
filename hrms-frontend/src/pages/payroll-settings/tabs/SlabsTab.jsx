// "slabs" tab of PayrollSettings.
// Split out of PayrollSettings.jsx so no single file grows too large. Behaviour is unchanged.
import { Plus } from 'lucide-react';
import { usePayrollSettings } from '../context';

export default function SlabsTab() {
    const {
        setIsTaxModalOpen,
        setTaxEditingItem,
    } = usePayrollSettings();

    return (
        <div style={{ animation: 'fadeIn 0.3s ease' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', background: '#fff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                <div>
                    <h1 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: '500', color: '#0f172a', letterSpacing: '-0.5px' }}>Tax Slabs & PT</h1>
                    <p style={{ margin: 0, color: '#64748b', fontSize: '13px', fontWeight: '500' }}>Manage Professional Tax states and Income Tax slab rates.</p>
                </div>
                <button onClick={() => { setTaxEditingItem(null); setIsTaxModalOpen(true); }} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', background: '#0f172a', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '500', fontSize: '13px', cursor: 'pointer', boxShadow: '0 4px 12px rgba(15,23,42,0.2)' }}>
                    <Plus size={18} /> Add Tax Region
                </button>
            </div>

            <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', marginBottom: '24px', overflow: 'hidden' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', padding: '20px 24px', borderBottom: '1px solid #e2e8f0' }}>
                    <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '500', color: '#0f172a' }}>📍 Maharashtra (Professional Tax)</h3>
                    <span style={{ fontSize: '11px', background: '#dcfce7', border: '1px solid #86efac', color: '#166534', padding: '4px 12px', borderRadius: '20px', fontWeight: '500', letterSpacing: '0.5px' }}>Active</span>
                </div>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ background: '#fff', borderBottom: '1px solid #cbd5e1' }}>
                            <th style={{ padding: '16px 24px', fontSize: '11px', fontWeight: '500', color: '#64748b', letterSpacing: '1px' }}>Gross Salary Range</th>
                            <th style={{ padding: '16px 24px', fontSize: '11px', fontWeight: '500', color: '#64748b', letterSpacing: '1px' }}>Tax Amount (Monthly)</th>
                            <th style={{ padding: '16px 24px', fontSize: '11px', fontWeight: '500', color: '#64748b', letterSpacing: '1px' }}>Exception (Feb)</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr style={{ borderBottom: '1px solid #e2e8f0', transition: 'all 0.2s' }} onMouseOver={e => e.currentTarget.style.background = '#f8fafc'} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                            <td style={{ padding: '20px 24px', fontSize: '14px', fontWeight: '500', color: '#0f172a' }}>Upto ₹ 7,500</td>
                            <td style={{ padding: '20px 24px', fontSize: '14px', fontWeight: '500', color: '#10b981' }}>Nil</td>
                            <td style={{ padding: '20px 24px', fontSize: '14px', fontWeight: '500', color: '#94a3b8' }}>-</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #e2e8f0', transition: 'all 0.2s' }} onMouseOver={e => e.currentTarget.style.background = '#f8fafc'} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                            <td style={{ padding: '20px 24px', fontSize: '14px', fontWeight: '500', color: '#0f172a' }}>₹ 7,501 to ₹ 10,000</td>
                            <td style={{ padding: '20px 24px', fontSize: '14px', fontWeight: '500', color: '#ef4444' }}>₹ 175</td>
                            <td style={{ padding: '20px 24px', fontSize: '14px', fontWeight: '500', color: '#94a3b8' }}>-</td>
                        </tr>
                        <tr style={{ transition: 'all 0.2s' }} onMouseOver={e => e.currentTarget.style.background = '#f8fafc'} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                            <td style={{ padding: '20px 24px', fontSize: '14px', fontWeight: '500', color: '#0f172a' }}>More than ₹ 10,000</td>
                            <td style={{ padding: '20px 24px', fontSize: '14px', fontWeight: '500', color: '#ef4444' }}>₹ 200</td>
                            <td style={{ padding: '20px 24px', fontSize: '14px', fontWeight: '500', color: '#ef4444' }}>₹ 300</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    );
}
