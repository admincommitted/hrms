// TaxModal of PayrollSettings (shown while "isTaxModalOpen" is set).
// Split out of PayrollSettings.jsx so no single file grows too large. Behaviour is unchanged.
import { Plus, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { usePayrollSettings } from '../context';

export default function TaxModal() {
    const {
        setIsTaxModalOpen,
        taxEditingItem,
    } = usePayrollSettings();

    return (
        <div style={{ position: 'fixed', top: '70px', left: 0, width: '100%', height: 'calc(100vh - 70px)', background: 'rgba(15,23,42,0.4)', zIndex: 99999, display: 'flex', justifyContent: 'flex-end', animation: 'fadeIn 0.2s' }}>
            <div style={{ width: '500px', background: '#fff', height: '100%', display: 'flex', flexDirection: 'column', boxShadow: '-10px 0 25px rgba(0,0,0,0.1)', animation: 'slideIn 0.3s forwards' }}>
                <div style={{ padding: '24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc' }}>
                    <h2 style={{ margin: 0, fontSize: '16px', fontWeight: '500', color: '#0f172a' }}>
                        {taxEditingItem ? `Edit Tax Region: ${taxEditingItem.name}` : 'Add New Tax Region'}
                    </h2>
                    <button onClick={() => setIsTaxModalOpen(false)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}><XCircle size={20} /></button>
                </div>
                <div style={{ padding: '24px', flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div style={{ display: 'flex', gap: '16px' }}>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#475569', marginBottom: '8px' }}>Region / State</label>
                            <input type="text" defaultValue={taxEditingItem ? taxEditingItem.name : ''} placeholder="e.g. Karnataka" style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', outline: 'none', fontWeight: '500' }} />
                        </div>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#475569', marginBottom: '8px' }}>Tax Type</label>
                            <select defaultValue={taxEditingItem ? taxEditingItem.type : 'Professional Tax'} style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', outline: 'none', background: '#fff', fontWeight: '500' }}>
                                <option>Professional Tax</option>
                                <option>Income Tax (TDS)</option>
                                <option>LWF (Labor Fund)</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <h3 style={{ fontSize: '14px', fontWeight: '500', color: '#0f172a', marginBottom: '12px', borderBottom: '2px solid #e2e8f0', paddingBottom: '8px' }}>Slab Rates</h3>
                        <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                <input type="text" placeholder="Min Range (e.g. 0)" defaultValue="0" style={{ flex: 1, padding: '8px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '12px' }} />
                                <span style={{ fontSize: '12px', fontWeight: '500', color: '#64748b' }}>TO</span>
                                <input type="text" placeholder="Max Range (e.g. 7500)" defaultValue="7500" style={{ flex: 1, padding: '8px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '12px' }} />
                            </div>
                            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                <input type="text" placeholder="Monthly Tax (₹)" defaultValue="0" style={{ flex: 1, padding: '8px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '12px' }} />
                                <input type="text" placeholder="Exception Month Tax (e.g. Feb)" style={{ flex: 1, padding: '8px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '12px' }} />
                            </div>
                        </div>
                        <button style={{ marginTop: '12px', background: '#eff6ff', color: '#2563eb', border: '1px dashed #bfdbfe', padding: '8px 16px', borderRadius: '6px', fontSize: '12px', fontWeight: '500', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <Plus size={14}/> Add Another Slab
                        </button>
                    </div>
                </div>
                <div style={{ padding: '20px 24px', borderTop: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                    <button onClick={() => setIsTaxModalOpen(false)} style={{ padding: '10px 20px', background: '#fff', color: '#475569', border: '1px solid #cbd5e1', borderRadius: '8px', fontWeight: '500', cursor: 'pointer', fontSize: '13px' }}>Cancel</button>
                    <button onClick={() => { setIsTaxModalOpen(false); toast.success('Tax Region Saved Successfully!'); }} style={{ padding: '10px 24px', background: '#0f172a', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer', fontSize: '13px' }}>{taxEditingItem ? 'Update Tax Region' : 'Save Tax Region'}</button>
                </div>
            </div>
        </div>
    );
}
