// RemarkModal of HRModule (shown while "remarkModal" is set).
// Split out of HRModule.jsx so no single file grows too large. Behaviour is unchanged.
import { CheckSquare, X, XCircle } from 'lucide-react';
import { useHRModule } from '../context';

export default function RemarkModal() {
    const {
        confirmLeaveAction,
        remarkModal,
        remarkText,
        setRemarkModal,
        setRemarkText,
    } = useHRModule();

    return (
        <div style={{ position: 'fixed', top: '70px', left: 0, right: 0, bottom: 0, background: 'rgba(15,23,42,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100000, padding: '24px', backdropFilter: 'blur(4px)' }}>
            <div style={{ background: '#fff', borderRadius: '16px', width: '100%', maxWidth: '420px', padding: '32px', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                    <div style={{ fontSize: '18px', fontWeight: 500, color: '#0f172a' }}>
                        {remarkModal.action === 'Approved' ? 'Approve Request(s)' : 'Reject Request(s)'}
                    </div>
                    <button onClick={() => setRemarkModal(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#94a3b8' }}>
                        <X size={20} />
                    </button>
                </div>

                <div style={{ marginBottom: '24px' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: '#475569', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Add Remark (Optional)</label>
                    <textarea 
                        value={remarkText}
                        onChange={e => setRemarkText(e.target.value)}
                        placeholder="Enter reason for this action..."
                        rows={4}
                        style={{ width: '100%', padding: '12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px', outline: 'none', resize: 'none', fontFamily: 'inherit' }}
                    />
                </div>

                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                    <button onClick={() => setRemarkModal(null)} style={{ padding: '10px 16px', background: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: 500, cursor: 'pointer' }}>Cancel</button>
                    <button onClick={confirmLeaveAction} style={{ padding: '10px 24px', background: remarkModal.action === 'Approved' ? '#16a34a' : '#dc2626', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {remarkModal.action === 'Approved' ? <CheckSquare size={16} /> : <XCircle size={16} />}
                        Confirm {remarkModal.action}
                    </button>
                </div>
            </div>
        </div>
    );
}
