// EditModal of PayrollSettings (shown while "isModalOpen" is set).
// Split out of PayrollSettings.jsx so no single file grows too large. Behaviour is unchanged.
import { Info, XCircle } from 'lucide-react';
import { usePayrollSettings } from '../context';

export default function EditModal() {
    const {
        editingComponent,
        setIsModalOpen,
    } = usePayrollSettings();

    return (
        <div style={{ position: 'fixed', top: '70px', left: 0, width: '100%', height: 'calc(100vh - 70px)', background: 'rgba(15,23,42,0.4)', zIndex: 99999, display: 'flex', justifyContent: 'flex-end', animation: 'fadeIn 0.2s' }}>
            <div style={{ width: '480px', background: '#fff', height: '100%', display: 'flex', flexDirection: 'column', boxShadow: '-10px 0 25px rgba(0,0,0,0.1)', animation: 'slideIn 0.3s forwards' }}>
                <div style={{ padding: '24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc' }}>
                    <h2 style={{ margin: 0, fontSize: '16px', fontWeight: '500', color: '#0f172a' }}>
                        {editingComponent ? `Edit ${editingComponent.name}` : 'Create Salary Component'}
                    </h2>
                    <button onClick={() => setIsModalOpen(false)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}><XCircle size={20} /></button>
                </div>
                <div style={{ padding: '24px', flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#475569', marginBottom: '8px' }}>Component Name</label>
                        <input type="text" defaultValue={editingComponent ? editingComponent.name : ''} placeholder="e.g. Travel Allowance" style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', outline: 'none', fontWeight: '500' }} />
                    </div>
                    <div style={{ display: 'flex', gap: '16px' }}>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#475569', marginBottom: '8px' }}>Component Type</label>
                            <select defaultValue={editingComponent ? editingComponent.type : 'Earning'} style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', outline: 'none', background: '#fff', fontWeight: '500' }}>
                                <option>Earning</option>
                                <option>Deduction</option>
                                <option>Employer Share</option>
                            </select>
                        </div>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#475569', marginBottom: '8px' }}>Calculation Type</label>
                            <select defaultValue={editingComponent && (editingComponent.calc || '').includes('Formula') ? 'Formula Based' : 'Flat Amount'} style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', outline: 'none', background: '#fff', fontWeight: '500' }}>
                                <option>Flat Amount</option>
                                <option>Formula Based</option>
                            </select>
                        </div>
                    </div>

                    <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: '500', color: '#475569', marginBottom: '8px' }}>
                            Formula Editor <Info size={14} color="#3b82f6"/>
                        </label>
                        <textarea defaultValue={editingComponent && (editingComponent.calc || '').includes('Formula') ? (editingComponent.calc || '').replace('Formula (', '').replace(')', '') : ''} placeholder="e.g. (BASIC + DA) * 0.12" style={{ width: '100%', padding: '10px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '13px', minHeight: '80px', fontFamily: 'monospace', fontWeight: '500' }}></textarea>
                        <div style={{ fontSize: '11px', color: '#64748b', marginTop: '6px', fontWeight: '500' }}>Use variables like BASIC, GROSS, NET, CTC</div>
                    </div>

                    <div>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#475569', marginBottom: '12px' }}>Configuration Flags</label>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: '#1e293b', fontWeight: '500' }}><input type="checkbox" defaultChecked={editingComponent ? editingComponent.printOnPayslip !== false : true} style={{ width: '16px', height: '16px' }} /> Print on Monthly Payslip</label>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: '#1e293b', fontWeight: '500' }}><input type="checkbox" defaultChecked={editingComponent ? editingComponent.hideIfZero : false} style={{ width: '16px', height: '16px' }} /> Hide if Value is Zero (0)</label>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: '#1e293b', fontWeight: '500' }}><input type="checkbox" defaultChecked={editingComponent ? editingComponent.annexure : true} style={{ width: '16px', height: '16px' }} /> Show in CTC Annexure</label>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: '#1e293b', fontWeight: '500' }}><input type="checkbox" defaultChecked={editingComponent ? editingComponent.taxable : false} style={{ width: '16px', height: '16px' }} /> Is Taxable Component?</label>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: '#1e293b', fontWeight: '500' }}><input type="checkbox" defaultChecked={true} style={{ width: '16px', height: '16px' }} /> Prorate on Attendance</label>
                        </div>
                    </div>
                </div>
                <div style={{ padding: '20px 24px', borderTop: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                    <button onClick={() => setIsModalOpen(false)} style={{ padding: '8px 16px', background: '#fff', color: '#475569', border: '1px solid #cbd5e1', borderRadius: '8px', fontWeight: '500', cursor: 'pointer', fontSize: '12px' }}>Cancel</button>
                    <button onClick={() => { setIsModalOpen(false); alert('Component Saved!'); }} style={{ padding: '8px 16px', background: '#10b981', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer', fontSize: '12px' }}>{editingComponent ? 'Update Component' : 'Save Component'}</button>
                </div>
            </div>
        </div>
    );
}
