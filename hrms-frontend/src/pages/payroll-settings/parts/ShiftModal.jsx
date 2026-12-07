// ShiftModal of PayrollSettings (shown while "isShiftModalOpen" is set).
// Split out of PayrollSettings.jsx so no single file grows too large. Behaviour is unchanged.
import { XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { usePayrollSettings } from '../context';

export default function ShiftModal() {
    const {
        setIsShiftModalOpen,
        shiftEditingItem,
    } = usePayrollSettings();

    return (
        <div style={{ position: 'fixed', top: '70px', left: 0, width: '100%', height: 'calc(100vh - 70px)', background: 'rgba(15,23,42,0.4)', zIndex: 99999, display: 'flex', justifyContent: 'flex-end', animation: 'fadeIn 0.2s' }}>
            <div style={{ width: '450px', background: '#fff', height: '100%', display: 'flex', flexDirection: 'column', boxShadow: '-10px 0 25px rgba(0,0,0,0.1)', animation: 'slideIn 0.3s forwards' }}>
                <div style={{ padding: '24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc' }}>
                    <h2 style={{ margin: 0, fontSize: '16px', fontWeight: '500', color: '#0f172a' }}>{shiftEditingItem ? `Edit Shift: ${shiftEditingItem.name}` : 'Create New Shift'}</h2>
                    <button onClick={() => setIsShiftModalOpen(false)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}><XCircle size={20} /></button>
                </div>

                <div style={{ padding: '24px', flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '8px', textTransform: 'uppercase' }}>Shift Name</label>
                        <input type="text" defaultValue={shiftEditingItem ? shiftEditingItem.name : ''} placeholder="e.g. Night Shift" style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', outline: 'none', fontWeight: '500', boxSizing: 'border-box' }} />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '8px', textTransform: 'uppercase' }}>In Time</label>
                            <input type="time" defaultValue={shiftEditingItem ? "09:30" : ''} style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', outline: 'none', fontWeight: '500', boxSizing: 'border-box' }} />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '8px', textTransform: 'uppercase' }}>Out Time</label>
                            <input type="time" defaultValue={shiftEditingItem ? "18:30" : ''} style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', outline: 'none', fontWeight: '500', boxSizing: 'border-box' }} />
                        </div>
                    </div>
                    <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', fontWeight: '500', color: '#0f172a', cursor: 'pointer' }}>
                            <input type="checkbox" defaultChecked={shiftEditingItem ? shiftEditingItem.isDefault : false} style={{ width: '16px', height: '16px', accentColor: '#3b82f6' }} />
                            Make this the Default Shift for all new employees
                        </label>
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '8px', textTransform: 'uppercase' }}>Working Days (Comma separated)</label>
                        <input type="text" defaultValue={shiftEditingItem ? shiftEditingItem.workingDays : 'MON, TUE, WED, THU, FRI, SAT'} style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', outline: 'none', fontWeight: '500', boxSizing: 'border-box' }} />
                    </div>
                </div>

                <div style={{ padding: '20px 24px', borderTop: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                    <button onClick={() => setIsShiftModalOpen(false)} style={{ padding: '8px 16px', background: '#fff', color: '#475569', border: '1px solid #cbd5e1', borderRadius: '8px', fontWeight: '500', cursor: 'pointer', fontSize: '12px' }}>Cancel</button>
                    <button onClick={() => { setIsShiftModalOpen(false); toast.success(shiftEditingItem ? 'Shift Updated!' : 'New Shift Created!'); }} style={{ padding: '8px 16px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer', fontSize: '12px' }}>{shiftEditingItem ? 'Update Shift' : 'Create Shift'}</button>
                </div>
            </div>
        </div>
    );
}
