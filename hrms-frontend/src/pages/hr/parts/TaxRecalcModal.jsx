// TaxRecalcModal of HRModule (shown while "taxRecalcModal" is set).
// Split out of HRModule.jsx so no single file grows too large. Behaviour is unchanged.
import { Landmark, X } from 'lucide-react';
import { useHRModule } from '../context';

export default function TaxRecalcModal() {
    const {
        employees,
        handleTdsRecalculate,
        setTaxRecalcModal,
    } = useHRModule();

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(15,23,42,0.6)', zIndex: 99999, display: 'flex', alignItems: 'stretch', justifyContent: 'flex-end', padding: 0 }}>
            <div style={{ width: '450px', background: '#fff', borderRadius: '16px', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)', animation: 'slideIn 0.3s forwards' }}>
                <div style={{ padding: '20px 24px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 500, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}><Landmark size={18} color="#2563eb"/> Recalculate TDS</h2>
                    <button onClick={() => setTaxRecalcModal(false)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}><X size={20} /></button>
                </div>
                <div style={{ padding: '24px', flex: 1 }}>
                    <div style={{ padding: '16px', background: '#eff6ff', borderRadius: '8px', border: '1px solid #bfdbfe', marginBottom: '20px', color: '#2563eb', fontSize: '13px', fontWeight: 500 }}>
                        This process will evaluate salary structure changes, recent bonuses, and declared investments to compute the updated TDS for FY 2026-27 for <strong>{employees.filter(e => e.status === 'Active').length} active employees</strong>.
                    </div>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', fontWeight: 500, color: '#475569', marginBottom: '8px' }}>
                        <input type="checkbox" defaultChecked style={{ width: '16px', height: '16px' }} /> Auto-adjust deductions in next payroll
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', fontWeight: 500, color: '#475569' }}>
                        <input type="checkbox" defaultChecked style={{ width: '16px', height: '16px' }} /> Notify employees if TDS varies by &gt; 10%
                    </label>
                </div>
                <div style={{ padding: '16px 24px', background: '#f8fafc', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                    <button onClick={() => setTaxRecalcModal(false)} style={{ padding: '8px 16px', background: '#fff', border: '1px solid #cbd5e1', borderRadius: '8px', fontWeight: 500, color: '#475569', cursor: 'pointer' }}>Cancel</button>
                    <button onClick={handleTdsRecalculate} style={{ padding: '8px 24px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 500, cursor: 'pointer' }}>Start Recalculation</button>
                </div>
            </div>
        </div>
    );
}
