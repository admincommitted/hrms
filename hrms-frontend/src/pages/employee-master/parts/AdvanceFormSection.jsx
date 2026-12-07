// AdvanceFormSection of EmployeeMaster (shown while "showAdvanceForm" is set).
// Split out of EmployeeMaster.jsx so no single file grows too large. Behaviour is unchanged.
import { CheckCircle2, CreditCard, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useEmployeeMaster } from '../context';

export default function AdvanceFormSection() {
    const {
        setShowAdvanceForm,
    } = useEmployeeMaster();

    return (
        <div style={{ position: 'fixed', top: '64px', left: 0, width: '100vw', height: 'calc(100vh - 64px)', zIndex: 99999999, display: 'flex', justifyContent: 'flex-end' }}>
            {/* Backdrop */}
            <div onClick={() => setShowAdvanceForm(false)} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(2px)', animation: 'fadeIn 0.3s ease' }}></div>

            {/* Drawer Panel */}
            <div style={{ position: 'relative', width: '400px', height: '100%', background: '#fff', boxShadow: '-10px 0 30px rgba(0,0,0,0.1)', display: 'flex', flexDirection: 'column', animation: 'slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1)' }}>

                {/* Header */}
                <div style={{ padding: '24px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '32px', height: '32px', background: '#eff6ff', borderRadius: '8px', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><CreditCard size={16}/></div>
                        <div>
                            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '500', color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Grant Advance</h3>
                            <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase' }}>Add to EMI Schedule</div>
                        </div>
                    </div>
                    <button onClick={() => setShowAdvanceForm(false)} style={{ width: '28px', height: '28px', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}><X size={14}/></button>
                </div>

                {/* Content Form */}
                <div style={{ flex: 1, padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '8px', textTransform: 'uppercase' }}>Advance Amount (&#8377;)</label>
                        <input type="number" placeholder="e.g. 50000" style={{ width: '100%', padding: '12px 16px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '13px', outline: 'none', fontWeight: '500', boxSizing: 'border-box' }} />
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '8px', textTransform: 'uppercase' }}>Disbursement Date</label>
                        <input type="date" style={{ width: '100%', padding: '12px 16px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '13px', outline: 'none', fontWeight: '500', boxSizing: 'border-box' }} />
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '8px', textTransform: 'uppercase' }}>Monthly EMI Deduction (&#8377;)</label>
                        <input type="number" placeholder="e.g. 5000" style={{ width: '100%', padding: '12px 16px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '13px', outline: 'none', fontWeight: '500', boxSizing: 'border-box' }} />
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '8px', textTransform: 'uppercase' }}>Reason / Description</label>
                        <select style={{ width: '100%', padding: '12px 16px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '13px', outline: 'none', fontWeight: '500', textTransform: 'uppercase', boxSizing: 'border-box' }}>
                            <option>Medical Emergency</option>
                            <option>Personal Loan</option>
                            <option>Wedding / Function</option>
                            <option>Travel Advance</option>
                        </select>
                    </div>
                </div>

                {/* Footer Actions */}
                <div style={{ padding: '24px', borderTop: '1px solid #e2e8f0', background: '#fff', display: 'flex', gap: '12px' }}>
                    <button onClick={() => setShowAdvanceForm(false)} style={{ flex: 1, padding: '12px', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', fontWeight: '500', cursor: 'pointer', color: '#475569', fontSize: '12px', textTransform: 'uppercase' }}>Cancel</button>
                    <button onClick={() => { setShowAdvanceForm(false); toast.success('Advance Granted & Added to deductions schedule!'); }} style={{ flex: 2, padding: '12px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '12px', textTransform: 'uppercase', boxShadow: '0 4px 10px rgba(37,99,235,0.3)' }}>
                        <CheckCircle2 size={16}/> Approve 
                    </button>
                </div>
            </div>
        </div>
    );
}
