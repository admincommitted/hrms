// LeaveProcessModal of HRModule (shown while "leaveProcessModal" is set).
// Split out of HRModule.jsx so no single file grows too large. Behaviour is unchanged.
import { CalendarClock, PlayCircle, X } from 'lucide-react';
import { useHRModule } from '../context';

export default function LeaveProcessModal() {
    const {
        handleLeaveEncashmentProcess,
        setLeaveProcessModal,
    } = useHRModule();

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(15,23,42,0.6)', zIndex: 99999, display: 'flex', alignItems: 'stretch', justifyContent: 'flex-end', padding: 0 }}>
            <div style={{ width: '500px', background: '#fff', borderRadius: '16px', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)', animation: 'slideIn 0.3s forwards' }}>
                <div style={{ padding: '20px 24px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 500, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}><CalendarClock size={18} color="#16a34a"/> Process Leave Encashment</h2>
                    <button onClick={() => setLeaveProcessModal(false)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}><X size={20} /></button>
                </div>
                <div style={{ padding: '24px', flex: 1 }}>
                    <div style={{ padding: '16px', background: '#f0fdf4', borderRadius: '8px', border: '1px solid #bbf7d0', marginBottom: '20px', color: '#166534', fontSize: '13px', fontWeight: 500 }}>
                        Proceeding will lock the current leave balances, transfer up to the maximum allowed carry forward to the next year, and prepare the encashment payout file for payroll processing.
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
                        <div style={{ padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px', textAlign: 'center' }}>
                            <div style={{ fontSize: '11px', fontWeight: 500, color: '#64748b', textTransform: 'uppercase' }}>Eligible Employees</div>
                            <div style={{ fontSize: '24px', fontWeight: 500, color: '#0f172a', marginTop: '4px' }}>86</div>
                        </div>
                        <div style={{ padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px', textAlign: 'center' }}>
                            <div style={{ fontSize: '11px', fontWeight: 500, color: '#64748b', textTransform: 'uppercase' }}>Est. Payout</div>
                            <div style={{ fontSize: '24px', fontWeight: 500, color: '#16a34a', marginTop: '4px' }}>₹4,25,000</div>
                        </div>
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: '#475569', marginBottom: '8px' }}>Action on Payout</label>
                        <select style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', outline: 'none', background: '#fff', fontWeight: 500 }}>
                            <option>Add to Upcoming Payroll (Sep 2026)</option>
                            <option>Process as Off-cycle Payment</option>
                        </select>
                    </div>
                </div>
                <div style={{ padding: '16px 24px', background: '#f8fafc', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                    <button onClick={() => setLeaveProcessModal(false)} style={{ padding: '8px 16px', background: '#fff', border: '1px solid #cbd5e1', borderRadius: '8px', fontWeight: 500, color: '#475569', cursor: 'pointer' }}>Cancel</button>
                    <button onClick={handleLeaveEncashmentProcess} style={{ padding: '8px 24px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}><PlayCircle size={16}/> Confirm & Process</button>
                </div>
            </div>
        </div>
    );
}
