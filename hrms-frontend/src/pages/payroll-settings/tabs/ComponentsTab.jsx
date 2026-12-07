// "components" tab of PayrollSettings.
// Split out of PayrollSettings.jsx so no single file grows too large. Behaviour is unchanged.
import { CheckCircle2, Edit3, Plus, Search, SlidersHorizontal, Trash2, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { usePayrollSettings } from '../context';

export default function ComponentsTab() {
    const {
        components,
        openEditModal,
    } = usePayrollSettings();

    return (
        <div style={{ animation: 'fadeIn 0.3s ease' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', background: '#fff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                <div>
                    <h1 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: '500', color: '#0f172a', letterSpacing: '-0.5px' }}>Salary Components</h1>
                    <p style={{ margin: 0, color: '#64748b', fontSize: '13px', fontWeight: '500' }}>Define all Earnings, Deductions, and Employer Contributions globally.</p>
                </div>
                <button onClick={() => openEditModal()} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '500', fontSize: '13px', cursor: 'pointer', boxShadow: '0 4px 12px rgba(37,99,235,0.2)', transition: 'transform 0.1s' }} onMouseDown={e => e.currentTarget.style.transform = 'scale(0.97)'} onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}>
                    <Plus size={18} /> Add New Component
                </button>
            </div>

            <div style={{ display: 'flex', gap: '16px', marginBottom: '20px', background: '#fff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '12px', background: '#f8fafc', padding: '10px 16px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                    <Search size={18} color="#64748b" />
                    <input type="text" placeholder="Search Components..." style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '14px', color: '#0f172a', fontWeight: '500' }} />
                </div>
                <button onClick={() => toast.success("Action triggered!")} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', background: '#fff', border: '1px solid #cbd5e1', borderRadius: '8px', color: '#334155', fontWeight: '500', fontSize: '13px', cursor: 'pointer', transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = '#f1f5f9'} onMouseLeave={e => e.currentTarget.style.background = '#fff'}>
                    <SlidersHorizontal size={16} /> Filter
                </button>
            </div>

            <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ background: '#f8fafc', borderBottom: '1px solid #cbd5e1' }}>
                            <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '11px', fontWeight: '500', color: '#64748b', letterSpacing: '1px' }}>Component Name</th>
                            <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '11px', fontWeight: '500', color: '#64748b', letterSpacing: '1px' }}>Type</th>
                            <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '11px', fontWeight: '500', color: '#64748b', letterSpacing: '1px' }}>Calculation</th>
                            <th style={{ padding: '16px 24px', textAlign: 'center', fontSize: '11px', fontWeight: '500', color: '#64748b', letterSpacing: '1px' }}>Status</th>
                            <th style={{ padding: '16px 24px', textAlign: 'right', fontSize: '11px', fontWeight: '500', color: '#64748b', letterSpacing: '1px' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {components.map((comp, index) => (
                            <tr key={comp.id} style={{ borderBottom: index === components.length - 1 ? 'none' : '1px solid #e2e8f0', transition: 'all 0.2s' }} onMouseOver={e => e.currentTarget.style.background = '#f8fafc'} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                                <td style={{ padding: '20px 24px', fontSize: '14px', fontWeight: '500', color: '#0f172a' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        {comp.name}
                                        {comp.taxable && <span style={{ fontSize: '9px', background: '#fef2f2', border: '1px solid #fca5a5', color: '#dc2626', padding: '2px 6px', borderRadius: '10px', fontWeight: '500' }}>Taxable</span>}
                                        {comp.printOnPayslip !== false ? <span style={{ fontSize: '9px', background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#166534', padding: '2px 6px', borderRadius: '10px', fontWeight: '500' }}>Prints</span> : <span style={{ fontSize: '9px', background: '#f1f5f9', border: '1px solid #cbd5e1', color: '#64748b', padding: '2px 6px', borderRadius: '10px', fontWeight: '500' }}>Hidden</span>}
                                        {comp.hideIfZero && <span style={{ fontSize: '9px', background: '#fef3c7', border: '1px solid #fde68a', color: '#92400e', padding: '2px 6px', borderRadius: '10px', fontWeight: '500' }}>Hide on 0</span>}
                                    </div>
                                </td>
                                <td style={{ padding: '20px 24px' }}>
                                    <span style={{ 
                                        fontSize: '11px', fontWeight: '500', padding: '4px 12px', borderRadius: '20px', letterSpacing: '0.5px',
                                        background: comp.type === 'Earning' ? '#dcfce7' : comp.type === 'Deduction' ? '#fee2e2' : '#eff6ff',
                                        border: `1px solid ${comp.type === 'Earning' ? '#86efac' : comp.type === 'Deduction' ? '#fca5a5' : '#a5b4fc'}`,
                                        color: comp.type === 'Earning' ? '#166534' : comp.type === 'Deduction' ? '#991b1b' : '#3730a3'
                                    }}>
                                        {comp.type}
                                    </span>
                                </td>
                                <td style={{ padding: '20px 24px', fontSize: '13px', color: '#475569', fontWeight: '500' }}>{comp.calc}</td>
                                <td style={{ padding: '20px 24px', textAlign: 'center' }}>
                                    {comp.active ? <CheckCircle2 size={18} color="#10b981" /> : <XCircle size={18} color="#94a3b8" />}
                                </td>
                                <td style={{ padding: '20px 24px', textAlign: 'right' }}>
                                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                        <button onClick={() => openEditModal(comp)} style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '6px', cursor: 'pointer', color: '#2563eb', padding: '6px' }} title="Edit"><Edit3 size={16}/></button>
                                        <button onClick={() => alert('Delete ' + comp.name)} style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '6px', cursor: 'pointer', color: '#dc2626', padding: '6px' }} title="Delete"><Trash2 size={16}/></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
