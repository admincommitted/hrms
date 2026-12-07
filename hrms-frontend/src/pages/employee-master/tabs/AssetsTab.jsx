// "assets" tab of EmployeeMaster.
// Split out of EmployeeMaster.jsx so no single file grows too large. Behaviour is unchanged.
import { CreditCard, Laptop, Phone, Plus } from 'lucide-react';
import { useEmployeeMaster } from '../context';

export default function AssetsTab() {
    const {
        assignedAssets,
        setRevokingAsset,
        setShowAssetDrawer,
        setViewingAsset,
    } = useEmployeeMaster();

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', animation: 'fadeIn 0.3s ease' }}>

            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', paddingBottom: '8px', borderBottom: '1px solid #e2e8f0' }}>
                <div>
                    <h3 style={{ margin: '0 0 2px 0', fontSize: '14px', fontWeight: '500', color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.5px' }}>IT & Physical Assets</h3>
                    <p style={{ margin: 0, fontSize: '10px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Manage laptops, mobiles, and other company assets assigned to this employee.</p>
                </div>
                <button onClick={() => setShowAssetDrawer(true)} style={{ background: '#2563eb', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '8px', fontSize: '11px', fontWeight: '500', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 4px 10px rgba(37,99,235, 0.2)' }}>
                    <Plus size={14} /> Assign new asset
                </button>
            </div>

            {/* Assets List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {assignedAssets.map((asset, index) => (
                    <div key={index} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', transition: 'all 0.2s', cursor: 'pointer' }} onMouseEnter={e => e.currentTarget.style.borderColor = '#2563eb'} onMouseLeave={e => e.currentTarget.style.borderColor = '#e2e8f0'}>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                            <div style={{ width: '48px', height: '48px', borderRadius: '10px', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb' }}>
                                {asset.type === 'Laptop' ? <Laptop size={24} /> : asset.type === 'ID Card' ? <CreditCard size={24} /> : <Phone size={24} />}
                            </div>
                            <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                                    <h4 style={{ margin: 0, fontSize: '14px', fontWeight: '500', color: '#0f172a' }}>{asset.model}</h4>
                                    <span style={{ background: asset.status === 'Active' ? '#dcfce7' : '#f1f5f9', color: asset.status === 'Active' ? '#16a34a' : '#64748b', fontSize: '10px', fontWeight: '500', padding: '2px 8px', borderRadius: '20px' }}>{asset.status.toUpperCase()}</span>
                                </div>
                                <div style={{ display: 'flex', gap: '16px', fontSize: '12px', color: '#64748b', fontWeight: '500' }}>
                                    <span><strong style={{ color: '#94a3b8' }}>ID:</strong> {asset.id}</span>
                                    <span><strong style={{ color: '#94a3b8' }}>Serial:</strong> {asset.serial}</span>
                                    <span><strong style={{ color: '#94a3b8' }}>Assigned:</strong> {asset.assignedOn}</span>
                                </div>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '8px' }}>
                            <button onClick={(e) => { e.stopPropagation(); setViewingAsset(asset); }} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', color: '#475569', padding: '6px 12px', borderRadius: '6px', fontSize: '11px', fontWeight: '500', cursor: 'pointer' }}>
                                View details
                            </button>
                            {asset.status === 'Active' && (
                                <button onClick={(e) => { e.stopPropagation(); setRevokingAsset(asset); }} style={{ background: '#fff1f2', border: '1px solid #ffe4e6', color: '#e11d48', padding: '6px 12px', borderRadius: '6px', fontSize: '11px', fontWeight: '500', cursor: 'pointer' }}>
                                    Revoke
                                </button>
                            )}
                        </div>

                    </div>
                ))}
            </div>

        </div>
    );
}
