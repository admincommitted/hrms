// BulkModal of AttendanceTab (shown while "showBulkModal" is set).
// Split out of AttendanceTab.jsx so no single file grows too large. Behaviour is unchanged.
import { CheckCircle2, X } from 'lucide-react';
import ReactDOM from 'react-dom';
import { useAttendance } from '../context';

export default function BulkModal() {
    const {
        checkedCount,
        checkedRows,
        currentDate,
        filtered,
        setCheckedRows,
        setShowBulkModal,
    } = useAttendance();

    return (
        ReactDOM.createPortal(







        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>







        <div style={{ background: '#fff', borderRadius: '16px', width: '480px', maxWidth: '95vw', boxShadow: '0 24px 64px rgba(0,0,0,0.25)', overflow: 'hidden' }}>







        {/* Header */}







        <div style={{ background: 'linear-gradient(135deg, #1e40af, #3b82f6)', padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>







        <div>







          <div style={{ color: '#fff', fontWeight: 500, fontSize: '16px' }}>? Bulk Regularization</div>







          <div style={{ color: '#bfdbfe', fontSize: '12px', marginTop: '2px' }}>{checkedCount} employee{checkedCount > 1 ? 's' : ''} selected</div>







        </div>







        <button onClick={() => setShowBulkModal(false)} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: '8px', padding: '6px', cursor: 'pointer', color: '#fff' }}>







          <X size={18} />







        </button>







        </div>















        {/* Body */}







        <div style={{ padding: '24px' }}>







        {/* Selected employees list */}







        <div style={{ marginBottom: '16px' }}>







          <div style={{ fontSize: '11px', fontWeight: 500, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>Selected Employees</div>







          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>







              {filtered.filter(e => checkedRows[e.id]).map(e => (







                  <span key={e.id} style={{ background: '#eff6ff', color: '#1d4ed8', borderRadius: '50px', padding: '4px 12px', fontSize: '11px', fontWeight: 500, border: '1px solid #bfdbfe' }}>







                      {e.name.split(' ')[0]} ({e.id})







                  </span>







              ))}







          </div>







        </div>















        {/* Date range */}







        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>







          <div>







              <label style={{ fontSize: '11px', fontWeight: 500, color: '#374151', display: 'block', marginBottom: '6px' }}>From date</label>







              <input type="date" defaultValue={`${currentDate.getFullYear()}-${String(currentDate.getMonth()+1).padStart(2,'0')}-01`}







                  style={{ width: '100%', padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '12px', outline: 'none', boxSizing: 'border-box' }} />







          </div>







          <div>







              <label style={{ fontSize: '11px', fontWeight: 500, color: '#374151', display: 'block', marginBottom: '6px' }}>To date</label>







              <input type="date" defaultValue={`${currentDate.getFullYear()}-${String(currentDate.getMonth()+1).padStart(2,'0')}-${new Date(currentDate.getFullYear(), currentDate.getMonth()+1, 0).getDate()}`}







                  style={{ width: '100%', padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '12px', outline: 'none', boxSizing: 'border-box' }} />







          </div>







        </div>















        {/* Reason */}







        <div style={{ marginBottom: '20px' }}>







          <label style={{ fontSize: '11px', fontWeight: 500, color: '#374151', display: 'block', marginBottom: '6px' }}>Regularization reason</label>







          <select style={{ width: '100%', padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '12px', outline: 'none', background: '#fff', boxSizing: 'border-box' }}>







              <option>Biometric Device Malfunction</option>







              <option>Employee Was On Field Duty</option>







              <option>System Error · Punch Not Registered</option>







              <option>Work From Home Approved</option>







              <option>Client Visit · Out Of Office</option>







              <option>Manager Approved Early Departure</option>







              <option>Medical Emergency · HR Verified</option>







          </select>







        </div>















        {/* Info note */}







        <div style={{ background: '#fefce8', border: '1px solid #fde68a', borderRadius: '8px', padding: '10px 14px', fontSize: '11px', color: '#92400e', marginBottom: '20px' }}>







          ? This will mark the attendance as Regularized for all selected employees for the chosen date range. This action requires manager approval.







        </div>















        {/* Actions */}







        <div style={{ display: 'flex', gap: '10px' }}>







          <button onClick={() => setShowBulkModal(false)}







              style={{ flex: 1, padding: '12px', background: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 500, fontSize: '13px' }}>







              Cancel







          </button>







          <button onClick={() => { setShowBulkModal(false); setCheckedRows({}); alert(`? Regularization submitted for ${checkedCount} employee(s). Pending manager approval.`); }}







              style={{ flex: 2, padding: '12px', background: 'linear-gradient(135deg, #1e40af, #3b82f6)', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 500, fontSize: '13px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>







              <CheckCircle2 size={16} /> Submit for Approval







          </button>







        </div>







        </div>







        </div>







        </div>,







        document.body







        )
    );
}
