// ViewingAssetSection of EmployeeMaster (shown while "viewingAsset" is set).
// Split out of EmployeeMaster.jsx so no single file grows too large. Behaviour is unchanged.
import { History, X } from 'lucide-react';
import ReactDOM from 'react-dom';
import { useEmployeeMaster } from '../context';

export default function ViewingAssetSection() {
    const {
        setViewingAsset,
        viewingAsset,
    } = useEmployeeMaster();

    return (
        ReactDOM.createPortal(
        <div style={{ position: 'fixed', top: '70px', left: 0, width: '100vw', height: 'calc(100vh - 70px)', background: 'rgba(15,23,42,0.4)', backdropFilter: 'blur(4px)', zIndex: 99999, display: 'flex', justifyContent: 'flex-end', animation: 'fadeIn 0.2s ease' }}>
        <div style={{ width: '400px', background: '#fff', height: '100%', display: 'flex', flexDirection: 'column', boxShadow: '-10px 0 40px rgba(0,0,0,0.1)', animation: 'slideInRight 0.3s ease' }}>
        <div style={{ padding: '24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc' }}>
        <div>
           <h3 style={{ margin: '0 0 4px 0', fontSize: '16px', fontWeight: '500', color: '#0f172a' }}>Asset Details</h3>
           <p style={{ margin: 0, fontSize: '11px', color: '#64748b', fontWeight: '500' }}>{viewingAsset.id} • {viewingAsset.type}</p>
        </div>
        <button onClick={() => setViewingAsset(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex' }}><X size={20} color="#64748b" /></button>
        </div>
        <div style={{ padding: '24px', flex: 1, overflowY: 'auto' }}>
        <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px', marginBottom: '20px' }}>
           <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase', marginBottom: '4px' }}>
               {viewingAsset.type === 'Mobile SIM' ? 'Service Provider & Plan' : 
                viewingAsset.type === 'Accommodation / House' ? 'Address / Location' : 
                viewingAsset.type === 'Vehicle / Car' ? 'Vehicle Make & Model' : 'Model / Description'}
           </div>
           <div style={{ fontSize: '15px', color: '#0f172a', fontWeight: '500' }}>{viewingAsset.model}</div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
           {viewingAsset.specialId && (
               <div style={{ gridColumn: 'span 2' }}>
                   <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase', marginBottom: '4px' }}>
                       {viewingAsset.type === 'Vehicle / Car' ? 'Registration Number' : 'Phone Number'}
                   </div>
                   <div style={{ fontSize: '14px', color: '#2563eb', fontWeight: '500' }}>{viewingAsset.specialId}</div>
               </div>
           )}
           <div>
               <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase', marginBottom: '4px' }}>
                   {viewingAsset.type === 'Mobile SIM' ? 'SIM Serial (ICCID)' : 
                    viewingAsset.type === 'Accommodation / House' ? 'Agreement / Property ID' : 
                    viewingAsset.type === 'Vehicle / Car' ? 'Chassis / Engine No.' : 'Serial Number'}
               </div>
               <div style={{ fontSize: '13px', color: '#0f172a', fontWeight: '500' }}>{viewingAsset.serial}</div>
           </div>
           <div>
               <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase', marginBottom: '4px' }}>Assigned On</div>
               <div style={{ fontSize: '13px', color: '#0f172a', fontWeight: '500' }}>{viewingAsset.assignedOn}</div>
           </div>
           <div>
               <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase', marginBottom: '4px' }}>Status</div>
               <div style={{ fontSize: '13px', color: viewingAsset.status === 'Active' ? '#16a34a' : '#64748b', fontWeight: '500' }}>{viewingAsset.status.toUpperCase()}</div>
           </div>
           <div>
               <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase', marginBottom: '4px' }}>Estimated Value</div>
               <div style={{ fontSize: '13px', color: '#0f172a', fontWeight: '500' }}>{viewingAsset.value ? `₹ ${viewingAsset.value}` : 'N/A'}</div>
           </div>
        </div>

        {viewingAsset.status === 'Returned' && (
           <div style={{ background: '#fff1f2', border: '1px solid #ffe4e6', borderRadius: '12px', padding: '16px' }}>
               <div style={{ fontSize: '12px', color: '#e11d48', fontWeight: '500', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}><History size={16} /> Return Information</div>
               <div style={{ display: 'grid', gap: '12px' }}>
                   <div>
                       <div style={{ fontSize: '10px', color: '#fb7185', fontWeight: '500', textTransform: 'uppercase' }}>Returned On</div>
                       <div style={{ fontSize: '13px', color: '#881337', fontWeight: '500' }}>{viewingAsset.returnedOn}</div>
                   </div>
                   <div>
                       <div style={{ fontSize: '10px', color: '#fb7185', fontWeight: '500', textTransform: 'uppercase' }}>Condition</div>
                       <div style={{ fontSize: '13px', color: '#881337', fontWeight: '500' }}>{viewingAsset.returnCondition}</div>
                   </div>
                   {viewingAsset.returnRemarks && (
                       <div>
                           <div style={{ fontSize: '10px', color: '#fb7185', fontWeight: '500', textTransform: 'uppercase' }}>Remarks</div>
                           <div style={{ fontSize: '12px', color: '#be123c', fontWeight: '500' }}>{viewingAsset.returnRemarks}</div>
                       </div>
                   )}
               </div>
           </div>
        )}
        </div>
        </div>
        </div>,
        document.body
        )
    );
}
