// RevokingAssetSection of EmployeeMaster (shown while "revokingAsset" is set).
// Split out of EmployeeMaster.jsx so no single file grows too large. Behaviour is unchanged.
import ReactDOM from 'react-dom';
import { useEmployeeMaster } from '../context';

export default function RevokingAssetSection() {
    const {
        handleRevokeConfirm,
        revokeForm,
        revokingAsset,
        setRevokeForm,
        setRevokingAsset,
    } = useEmployeeMaster();

    return (
        ReactDOM.createPortal(
        <div style={{ position: 'fixed', top: '70px', left: 0, width: '100vw', height: 'calc(100vh - 70px)', background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(4px)', zIndex: 99999, display: 'flex', justifyContent: 'center', alignItems: 'center', animation: 'fadeIn 0.2s ease' }}>
        <div style={{ width: '400px', background: '#fff', borderRadius: '16px', padding: '24px', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}>
        <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: '500', color: '#0f172a' }}>Revoke Asset</h3>
        <p style={{ margin: '0 0 20px 0', fontSize: '12px', color: '#64748b', fontWeight: '500' }}>You are revoking <strong>{revokingAsset.model} ({revokingAsset.id})</strong>.</p>

        <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '8px', textTransform: 'uppercase' }}>Return Condition</label>
        <select value={revokeForm.condition} onChange={e => setRevokeForm({...revokeForm, condition: e.target.value})} style={{ width: '100%', padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '13px', fontWeight: '500', outline: 'none', color: '#0f172a', background: '#fff', marginBottom: '16px' }}>
        <option>Good / Working</option>
        <option>Damaged / Needs Repair</option>
        <option>Lost / Stolen</option>
        </select>

        <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '8px', textTransform: 'uppercase' }}>Remarks (Optional)</label>
        <textarea value={revokeForm.remarks} onChange={e => setRevokeForm({...revokeForm, remarks: e.target.value})} placeholder="Any damages, missing accessories, etc." rows={3} style={{ width: '100%', padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '13px', fontWeight: '500', outline: 'none', color: '#0f172a', resize: 'none', boxSizing: 'border-box', marginBottom: '24px' }} />

        <div style={{ display: 'flex', gap: '12px' }}>
        <button onClick={() => setRevokingAsset(null)} style={{ flex: 1, padding: '12px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '12px', fontWeight: '500', color: '#475569', cursor: 'pointer' }}>Cancel</button>
        <button onClick={handleRevokeConfirm} style={{ flex: 1, padding: '12px', background: '#e11d48', border: 'none', borderRadius: '8px', fontSize: '12px', fontWeight: '500', color: '#fff', cursor: 'pointer', boxShadow: '0 4px 12px rgba(225, 29, 72, 0.25)' }}>Confirm revoke</button>
        </div>
        </div>
        </div>,
        document.body
        )
    );
}
