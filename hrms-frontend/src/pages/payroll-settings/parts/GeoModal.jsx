// GeoModal of PayrollSettings (shown while "isGeoModalOpen" is set).
// Split out of PayrollSettings.jsx so no single file grows too large. Behaviour is unchanged.
import { MapPin, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { usePayrollSettings } from '../context';

export default function GeoModal() {
    const {
        geoEditingItem,
        setIsGeoModalOpen,
    } = usePayrollSettings();

    return (
        <div style={{ position: 'fixed', top: '70px', left: 0, width: '100%', height: 'calc(100vh - 70px)', background: 'rgba(15,23,42,0.4)', zIndex: 99999, display: 'flex', justifyContent: 'flex-end', animation: 'fadeIn 0.2s' }}>
            <div style={{ width: '450px', background: '#fff', height: '100%', display: 'flex', flexDirection: 'column', boxShadow: '-10px 0 25px rgba(0,0,0,0.1)', animation: 'slideIn 0.3s forwards' }}>
                <div style={{ padding: '24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc' }}>
                    <h2 style={{ margin: 0, fontSize: '16px', fontWeight: '500', color: '#0f172a' }}>
                        {geoEditingItem ? 'Edit Geo-Fence Location' : 'Add Geo-Fence Location'}
                    </h2>
                    <button onClick={() => setIsGeoModalOpen(false)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}><XCircle size={20} /></button>
                </div>
                <div style={{ padding: '24px', flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#475569', marginBottom: '8px' }}>Location Name</label>
                        <input type="text" defaultValue={geoEditingItem ? geoEditingItem.name : ''} placeholder="e.g. Corporate Head Office" style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', outline: 'none', fontWeight: '500' }} />
                    </div>

                    <div style={{ display: 'flex', gap: '16px' }}>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#475569', marginBottom: '8px' }}>Latitude</label>
                            <input type="text" defaultValue={geoEditingItem ? geoEditingItem.lat : ''} placeholder="e.g. 19.0760" style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', outline: 'none', fontWeight: '500', fontFamily: 'monospace' }} />
                        </div>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#475569', marginBottom: '8px' }}>Longitude</label>
                            <input type="text" defaultValue={geoEditingItem ? geoEditingItem.lng : ''} placeholder="e.g. 72.8777" style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', outline: 'none', fontWeight: '500', fontFamily: 'monospace' }} />
                        </div>
                    </div>
                    <button style={{ padding: '8px 12px', background: '#eff6ff', color: '#2563eb', border: '1px dashed #bfdbfe', borderRadius: '8px', fontSize: '12px', fontWeight: '500', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                        <MapPin size={16} /> Fetch Current Location
                    </button>

                    <div>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#475569', marginBottom: '8px' }}>Allowed Radius (in Meters)</label>
                        <input type="number" defaultValue={geoEditingItem ? geoEditingItem.radius : '50'} style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', outline: 'none', fontWeight: '500' }} />
                        <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '6px' }}>Employees must be within this radius to punch their attendance from the mobile app.</div>
                    </div>
                </div>
                <div style={{ padding: '20px 24px', borderTop: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                    <button onClick={() => setIsGeoModalOpen(false)} style={{ padding: '10px 20px', background: '#fff', color: '#475569', border: '1px solid #cbd5e1', borderRadius: '8px', fontWeight: '500', cursor: 'pointer', fontSize: '13px' }}>Cancel</button>
                    <button onClick={() => { setIsGeoModalOpen(false); toast.success('Geo-Fence Location Saved!'); }} style={{ padding: '10px 24px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer', fontSize: '13px' }}>{geoEditingItem ? 'Update Location' : 'Save Location'}</button>
                </div>
            </div>
        </div>
    );
}
