// AssetDrawer of EmployeeMaster (shown while "showAssetDrawer" is set).
// Split out of EmployeeMaster.jsx so no single file grows too large. Behaviour is unchanged.
import ReactDOM from 'react-dom';
import { X } from 'lucide-react';
import { useEmployeeMaster } from '../context';

export default function AssetDrawer() {
    const {
        handleAssignAsset,
        newAsset,
        setNewAsset,
        setShowAssetDrawer,
    } = useEmployeeMaster();

    return (
        ReactDOM.createPortal(
        <div style={{ position: 'fixed', top: '70px', left: 0, width: '100vw', height: 'calc(100vh - 70px)', background: 'rgba(15,23,42,0.4)', backdropFilter: 'blur(4px)', zIndex: 99999, display: 'flex', justifyContent: 'flex-end', animation: 'fadeIn 0.2s ease' }}>
        <div style={{ width: '400px', background: '#fff', height: '100%', display: 'flex', flexDirection: 'column', boxShadow: '-10px 0 40px rgba(0,0,0,0.1)', animation: 'slideInRight 0.3s ease' }}>

        <div style={{ padding: '24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc' }}>
        <div>
        <h3 style={{ margin: '0 0 4px 0', fontSize: '16px', fontWeight: '500', color: '#0f172a' }}>Assign New Asset</h3>
        <p style={{ margin: 0, fontSize: '11px', color: '#64748b', fontWeight: '500' }}>Allocate IT or physical assets to the employee.</p>
        </div>
        <button onClick={() => setShowAssetDrawer(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex' }}>
        <X size={20} color="#64748b" />
        </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>

        <div>
        <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '8px', textTransform: 'uppercase' }}>Asset Type</label>
        <select value={newAsset.type} onChange={e => setNewAsset({...newAsset, type: e.target.value})} style={{ width: '100%', padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '13px', fontWeight: '500', outline: 'none', color: '#0f172a', background: '#fff' }}>
            <option>Laptop</option>
            <option>Mobile Phone</option>
            <option>Mobile SIM</option>
            <option>Vehicle / Car</option>
            <option>Accommodation / House</option>
            <option>ID Card</option>
            <option>Other</option>
        </select>
        </div>

        {(newAsset.type === 'Mobile Phone' || newAsset.type === 'Mobile SIM' || newAsset.type === 'Vehicle / Car') && (
        <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '8px', textTransform: 'uppercase' }}>
                {newAsset.type === 'Vehicle / Car' ? 'Vehicle Reg No (e.g. MH-01-XX-1111)' : 'Mobile / Phone Number'} <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input type="text" value={newAsset.specialId} onChange={e => setNewAsset({...newAsset, specialId: e.target.value})} placeholder={newAsset.type === 'Vehicle / Car' ? "e.g. DL-1C-AA-1111" : "e.g. 9876543210"} style={{ width: '100%', padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '13px', fontWeight: '500', outline: 'none', color: '#0f172a', boxSizing: 'border-box' }} />
        </div>
        )}

        <div>
        <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '8px', textTransform: 'uppercase' }}>
            {newAsset.type === 'Mobile SIM' ? 'Service Provider & Plan' : 
             newAsset.type === 'Accommodation / House' ? 'Address / Location' : 
             newAsset.type === 'Vehicle / Car' ? 'Vehicle Make & Model' : 'Model / Description'} <span style={{ color: '#ef4444' }}>*</span>
        </label>
        <input type="text" value={newAsset.model} onChange={e => setNewAsset({...newAsset, model: e.target.value})} placeholder={newAsset.type === 'Mobile SIM' ? "e.g. Airtel Postpaid 599" : newAsset.type === 'Accommodation / House' ? "e.g. Flat 402, Sec 5, Rohini" : newAsset.type === 'Vehicle / Car' ? "e.g. Maruti Suzuki Dzire" : "e.g. Dell Latitude 7420"} style={{ width: '100%', padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '13px', fontWeight: '500', outline: 'none', color: '#0f172a', boxSizing: 'border-box' }} />
        </div>

        <div>
        <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '8px', textTransform: 'uppercase' }}>
            {newAsset.type === 'Mobile SIM' ? 'SIM Serial (ICCID)' : 
             newAsset.type === 'Accommodation / House' ? 'Agreement / Property ID' : 
             newAsset.type === 'Vehicle / Car' ? 'Chassis / Engine Number' : 'Serial Number / IMEI'} <span style={{ color: '#ef4444' }}>*</span>
        </label>
        <input type="text" value={newAsset.serial} onChange={e => setNewAsset({...newAsset, serial: e.target.value})} placeholder="Unique identifier" style={{ width: '100%', padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '13px', fontWeight: '500', outline: 'none', color: '#0f172a', boxSizing: 'border-box' }} />
        </div>

        <div>
        <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '8px', textTransform: 'uppercase' }}>Date of Assignment</label>
        <input type="date" value={newAsset.assignedOn} onChange={e => setNewAsset({...newAsset, assignedOn: e.target.value})} style={{ width: '100%', padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '13px', fontWeight: '500', outline: 'none', color: '#0f172a', boxSizing: 'border-box' }} />
        </div>

        <div>
        <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '8px', textTransform: 'uppercase' }}>Asset Value (Optional)</label>
        <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', fontSize: '14px', fontWeight: '500' }}>₹</span>
            <input type="number" value={newAsset.value} onChange={e => setNewAsset({...newAsset, value: e.target.value})} placeholder="Estimated Cost" style={{ width: '100%', padding: '12px 12px 12px 28px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '13px', fontWeight: '500', outline: 'none', color: '#0f172a', boxSizing: 'border-box' }} />
        </div>
        </div>

        </div>

        <div style={{ padding: '20px 24px', borderTop: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', gap: '12px' }}>
        <button onClick={() => setShowAssetDrawer(false)} style={{ flex: 1, padding: '12px', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '12px', fontWeight: '500', color: '#475569', cursor: 'pointer' }}>
        Cancel
        </button>
        <button onClick={handleAssignAsset} style={{ flex: 2, padding: '12px', background: '#2563eb', border: 'none', borderRadius: '8px', fontSize: '12px', fontWeight: '500', color: '#fff', cursor: 'pointer', boxShadow: '0 4px 12px rgba(37,99,235, 0.25)' }}>
        Assign asset
        </button>
        </div>

        </div>
        </div>,
        document.body
        )
    );
}
