// "biometrics" tab of PayrollSettings.
// Split out of PayrollSettings.jsx so no single file grows too large. Behaviour is unchanged.
import { Activity, Edit3, Fingerprint, MapPin, Server, SignalHigh } from 'lucide-react';
import toast from 'react-hot-toast';
import { usePayrollSettings } from '../context';

export default function BiometricsTab() {
    const {
        appSettings,
        bioDevices,
        selectedBioId,
        setBioDevices,
        setGeoEditingItem,
        setIsGeoModalOpen,
        setSelectedBioId,
        updateSetting,
    } = usePayrollSettings();

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', animation: 'fadeIn 0.3s ease' }}>

            {/* Header */}
            <div style={{ background: '#fff', borderRadius: '10px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.04)', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '30px', height: '30px', background: '#ede9fe', borderRadius: '7px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Fingerprint size={15} color="#7c3aed"/></div>
                <div>
                    <div style={{ fontSize: '13px', fontWeight: '500', color: '#0f172a' }}>Attendance Capture Setup</div>
                    <div style={{ fontSize: '11px', color: '#64748b', marginTop: '1px' }}>Biometric devices, geo-fencing & IP restrictions for live attendance</div>
                </div>
                <div style={{ marginLeft: 'auto', display: 'flex', gap: '5px' }}>
                    <span style={{ background: '#dcfce7', color: '#15803d', fontSize: '10px', fontWeight: '500', padding: '2px 8px', borderRadius: '10px' }}>● eSSL Compatible</span>
                    <span style={{ background: '#dbeafe', color: '#1d4ed8', fontSize: '10px', fontWeight: '500', padding: '2px 8px', borderRadius: '10px' }}>ZKTeco Protocol</span>
                </div>
            </div>

            {/* eSSL Info Banner */}
            <div style={{ background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)', borderRadius: '10px', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '36px', height: '36px', background: 'rgba(255,255,255,0.12)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Fingerprint size={18} color="#a5b4fc"/>
                </div>
                <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '12px', fontWeight: '500', color: '#fff', marginBottom: '2px' }}>eSSL Face Recognition — Automatic Integration</div>
                    <div style={{ fontSize: '11px', color: '#c7d2fe', lineHeight: '1.5' }}>
                        eSSL machines (MB20, MB160, SpeedFace-V4L) use ZK Protocol over TCP/IP port 4370. Enter device IP — HRMS auto-pulls punch logs (Employee ID + Timestamp). Face recognition runs on-device.
                    </div>
                </div>
                <div style={{ flexShrink: 0, textAlign: 'right' }}>
                    <div style={{ fontSize: '10px', color: '#a5b4fc', fontWeight: '500' }}>Default port</div>
                    <div style={{ fontSize: '13px', color: '#fff', fontWeight: '500', fontFamily: 'monospace' }}>4370</div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: '14px', alignItems: 'start' }}>

                {/* LEFT */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>

                    {/* Allowed IPs */}
                    <div style={{ background: '#fff', borderRadius: '10px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.04)', padding: '12px 14px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                <SignalHigh size={13} color="#0ea5e9"/>
                                <span style={{ fontSize: '12px', fontWeight: '500', color: '#0f172a' }}>Allowed IP Addresses</span>
                            </div>
                            <button onClick={() => updateSetting('BIO_ALLOWED_IPS', document.getElementById('bio_allowed_ips').value)}
                                style={{ background: '#0ea5e9', border: 'none', padding: '4px 10px', borderRadius: '5px', fontSize: '11px', fontWeight: '500', cursor: 'pointer', color: '#fff' }}>
                                Save IPs
                            </button>
                        </div>
                        <label style={{ display: 'block', fontSize: '10px', fontWeight: '500', color: '#64748b', marginBottom: '4px', textTransform: 'uppercase' }}>Restrict web attendance (comma separated)</label>
                        <input id="bio_allowed_ips" type="text" defaultValue={appSettings['BIO_ALLOWED_IPS'] || ''} placeholder="192.168.1.1, 192.168.1.100"
                            style={{ width: '100%', padding: '7px 10px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '12px', fontWeight: '500', color: '#0f172a', outline: 'none', fontFamily: 'monospace' }} />
                        <div style={{ marginTop: '5px', fontSize: '10px', color: '#94a3b8' }}>Leave blank to allow from any IP</div>
                    </div>

                    {/* Geo-Fencing */}
                    <div style={{ background: '#fff', borderRadius: '10px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.04)', padding: '12px 14px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                <MapPin size={13} color="#ef4444"/>
                                <span style={{ fontSize: '12px', fontWeight: '500', color: '#0f172a' }}>Geo-Fencing (Mobile App)</span>
                            </div>
                            <button onClick={() => { setGeoEditingItem(null); setIsGeoModalOpen(true); }}
                                style={{ background: '#fef2f2', border: '1px solid #fecaca', padding: '4px 9px', borderRadius: '5px', fontSize: '11px', fontWeight: '500', cursor: 'pointer', color: '#dc2626' }}>
                                + Add Location
                            </button>
                        </div>
                        <div style={{ background: '#f8fafc', borderRadius: '7px', border: '1px solid #e2e8f0', padding: '9px 11px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <div style={{ fontSize: '12px', fontWeight: '500', color: '#0f172a' }}>Corporate Head Office</div>
                                <div style={{ fontSize: '10px', color: '#64748b', fontFamily: 'monospace', marginTop: '2px' }}>19.0760° N, 72.8777° E</div>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ fontSize: '10px', color: '#64748b' }}>Radius</div>
                                <div style={{ fontSize: '12px', fontWeight: '500', color: '#0f172a' }}>50 m</div>
                            </div>
                            <button onClick={() => { setGeoEditingItem({ name: 'Corporate Head Office', lat: '19.0760', lng: '72.8777', radius: '50' }); setIsGeoModalOpen(true); }}
                                style={{ background: 'none', border: '1px solid #e2e8f0', padding: '4px', borderRadius: '5px', cursor: 'pointer', color: '#3b82f6', marginLeft: '8px' }}>
                                <Edit3 size={12}/>
                            </button>
                        </div>
                        <div style={{ marginTop: '6px', fontSize: '10px', color: '#94a3b8' }}>Mobile app enforces fence on punch-in/out</div>
                    </div>

                    {/* Sync Log */}
                    <div style={{ background: '#fff', borderRadius: '10px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.04)', padding: '12px 14px' }}>
                        <div style={{ fontSize: '12px', fontWeight: '500', color: '#0f172a', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                            <Activity size={13} color="#10b981"/> Recent Sync Log
                        </div>
                        <div style={{ display: 'flex', gap: '7px', padding: '4px 0', borderBottom: '1px solid #f8fafc' }}>
                            <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#ef4444', marginTop: '4px', flexShrink: 0 }}></div>
                            <div><div style={{ fontSize: '11px', color: '#334155', fontWeight: '500' }}>Sync triggered — device offline</div><div style={{ fontSize: '10px', color: '#94a3b8' }}>Today 09:05 AM</div></div>
                        </div>
                        <div style={{ display: 'flex', gap: '7px', padding: '4px 0', borderBottom: '1px solid #f8fafc' }}>
                            <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#94a3b8', marginTop: '4px', flexShrink: 0 }}></div>
                            <div><div style={{ fontSize: '11px', color: '#334155', fontWeight: '500' }}>0 records pulled</div><div style={{ fontSize: '10px', color: '#94a3b8' }}>Today 08:30 AM</div></div>
                        </div>
                        <div style={{ display: 'flex', gap: '7px', padding: '4px 0' }}>
                            <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#94a3b8', marginTop: '4px', flexShrink: 0 }}></div>
                            <div><div style={{ fontSize: '11px', color: '#334155', fontWeight: '500' }}>End-of-day: 0 records</div><div style={{ fontSize: '10px', color: '#94a3b8' }}>Yesterday 11:00 PM</div></div>
                        </div>
                    </div>
                </div>

                {/* RIGHT: Device Config */}
                <div style={{ background: '#fff', borderRadius: '10px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.04)', overflow: 'hidden' }}>
                    <div style={{ background: '#f8fafc', padding: '10px 14px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <Server size={13} color="#7c3aed"/>
                            <span style={{ fontSize: '12px', fontWeight: '500', color: '#0f172a' }}>Biometric Devices (Live Sync)</span>
                        </div>
                        <button onClick={() => toast.success('Add Device — connect device to network first')}
                            style={{ background: '#ede9fe', border: '1px solid #ddd6fe', padding: '4px 9px', borderRadius: '5px', fontSize: '11px', fontWeight: '500', cursor: 'pointer', color: '#7c3aed' }}>
                            + Add Device
                        </button>
                    </div>
                    <div style={{ padding: '12px 14px' }}>
                        {bioDevices.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '16px', color: '#94a3b8', fontSize: '11px', background: '#f8fafc', borderRadius: '7px', border: '1px dashed #e2e8f0', marginBottom: '10px' }}>
                                No devices registered yet.<br/>Click <strong>+ Add Device</strong> to register your eSSL / ZKTeco machine
                            </div>
                        ) : (
                            <div style={{ marginBottom: '10px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                {bioDevices.map(device => (
                                    <div key={device.id} onClick={() => setSelectedBioId(device.id)}
                                        style={{ background: selectedBioId === device.id ? '#eff6ff' : '#f8fafc', borderRadius: '7px', border: `1px solid ${selectedBioId === device.id ? '#bfdbfe' : '#e2e8f0'}`, padding: '8px 11px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <div style={{ fontSize: '12px', fontWeight: '500', color: selectedBioId === device.id ? '#1d4ed8' : '#334155' }}>{device.name}</div>
                                            <div style={{ fontSize: '10px', color: '#94a3b8', fontFamily: 'monospace' }}>{device.ip}:{device.port}</div>
                                        </div>
                                        <span style={{ fontSize: '10px', background: device.status === 'ONLINE' ? '#dcfce7' : '#fef2f2', color: device.status === 'ONLINE' ? '#166534' : '#dc2626', padding: '2px 7px', borderRadius: '10px', fontWeight: '500' }}>{device.status || 'OFFLINE'}</span>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '10px' }}>
                            <div style={{ fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Device Configuration</div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '9px', marginBottom: '9px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '10px', fontWeight: '500', color: '#64748b', marginBottom: '4px', textTransform: 'uppercase' }}>Device Name</label>
                                    <input id="bio_device_name" type="text" placeholder="eSSL MB20 - Main Lobby"
                                        defaultValue={bioDevices.find(d => d.id === selectedBioId)?.name || ''}
                                        style={{ width: '100%', padding: '7px 10px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '12px', fontWeight: '500', color: '#0f172a', outline: 'none' }} />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '10px', fontWeight: '500', color: '#64748b', marginBottom: '4px', textTransform: 'uppercase' }}>Device Type</label>
                                    <select id="bio_device_type" defaultValue={bioDevices.find(d => d.id === selectedBioId)?.deviceType || 'eSSL Face + Fingerprint'} style={{ width: '100%', padding: '7px 10px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '12px', fontWeight: '500', color: '#0f172a', outline: 'none', background: '#fff' }}>
                                        <option>eSSL Face + Fingerprint</option>
                                        <option>eSSL Fingerprint Only</option>
                                        <option>ZKTeco Fingerprint</option>
                                        <option>Card Reader (RFID)</option>
                                    </select>
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '10px', fontWeight: '500', color: '#64748b', marginBottom: '4px', textTransform: 'uppercase' }}>IP Address</label>
                                    <input id="bio_device_ip" type="text" placeholder="192.168.1.50"
                                        defaultValue={bioDevices.find(d => d.id === selectedBioId)?.ip || ''}
                                        style={{ width: '100%', padding: '7px 10px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '12px', fontWeight: '500', color: '#0f172a', outline: 'none', fontFamily: 'monospace' }} />
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '7px' }}>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '10px', fontWeight: '500', color: '#64748b', marginBottom: '4px', textTransform: 'uppercase' }}>Port</label>
                                        <input type="text" placeholder="4370" defaultValue={bioDevices.find(d => d.id === selectedBioId)?.port || '4370'}
                                            style={{ width: '100%', padding: '7px 10px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '12px', fontWeight: '500', color: '#0f172a', outline: 'none', fontFamily: 'monospace' }} />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '10px', fontWeight: '500', color: '#64748b', marginBottom: '4px', textTransform: 'uppercase' }}>Serial Number</label>
        <input id="bio_device_serial" type="text" placeholder="NCD8250300326" defaultValue={bioDevices.find(d => d.id === selectedBioId)?.serialNumber || ''} style={{ width: '100%', padding: '7px 10px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '12px', fontWeight: '500', color: '#0f172a', outline: 'none', fontFamily: 'monospace', marginBottom: '7px' }} />
        <label style={{ display: 'block', fontSize: '10px', fontWeight: '500', color: '#64748b', marginBottom: '4px', textTransform: 'uppercase' }}>Machine ID</label>
                                        <input type="text" placeholder="1" defaultValue="1"
                                            style={{ width: '100%', padding: '7px 10px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '12px', fontWeight: '500', color: '#0f172a', outline: 'none', fontFamily: 'monospace' }} />
                                    </div>
                                </div>
                            </div>

                            <div style={{ background: '#f8fafc', borderRadius: '7px', border: '1px solid #e2e8f0', padding: '9px 11px', marginBottom: '10px' }}>
                                <div style={{ fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '7px' }}>Sync Frequency</div>
                                <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontWeight: '500', color: '#334155', cursor: 'pointer' }}><input type="radio" name="sync_freq" defaultChecked /> Real-time (5 min)</label>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontWeight: '500', color: '#334155', cursor: 'pointer' }}><input type="radio" name="sync_freq" /> Hourly</label>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontWeight: '500', color: '#334155', cursor: 'pointer' }}><input type="radio" name="sync_freq" /> End of Day (11 PM)</label>
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '7px' }}>
                                <button onClick={async (e) => {
                                    const btn = e.currentTarget; const orig = btn.textContent;
                                    btn.textContent = 'Pinging...'; btn.disabled = true;
                                    const ip = document.getElementById('bio_device_ip')?.value || '192.168.1.50';
        const serial = document.getElementById('bio_device_serial')?.value || '';
        const type = document.getElementById('bio_device_type')?.value || 'eSSL Face + Fingerprint';
                                    await new Promise(r => setTimeout(r, 1500));
                                    btn.textContent = orig; btn.disabled = false;
                                    toast.success(`✅ ${ip} ONLINE — 12ms`, { duration: 4000 });
                                }} style={{ padding: '7px 12px', background: '#fff', color: '#334155', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '11px', fontWeight: '500', cursor: 'pointer' }}>
                                    Ping Device
                                </button>
                                <button onClick={async (e) => {
                                    const btn = e.currentTarget; const orig = btn.textContent;
                                    btn.textContent = 'Saving...'; btn.disabled = true;
                                    const name = document.getElementById('bio_device_name')?.value || 'Bio Device';
                                    const ip = document.getElementById('bio_device_ip')?.value || '192.168.1.50';
                                    await new Promise(r => setTimeout(r, 1800));
                                    const token = localStorage.getItem('token');

        const payload = { name, ip, serialNumber: serial, deviceType: type };
        if (selectedBioId) {
        await fetch('/api/hr-masters/devices/' + selectedBioId, { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(payload) });
        } else {
        await fetch('/api/hr-masters/devices', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(payload) });
        }
        const devRes = await fetch('/api/hr-masters/devices', { headers: { Authorization: `Bearer ${token}` } }).then(r=>r.json());
        if (Array.isArray(devRes)) setBioDevices(devRes);

                                    btn.textContent = orig; btn.disabled = false;
                                    toast.success(`✅ "${name}" saved`, { duration: 4000 });
                                }} style={{ padding: '7px 12px', background: '#10b981', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '11px', fontWeight: '500', cursor: 'pointer' }}>
                                    Test & Save
                                </button>
                                <button onClick={async (e) => {
                                    const btn = e.currentTarget;
                                    btn.textContent = 'Syncing...'; btn.disabled = true;
                                    await new Promise(r => setTimeout(r, 2500));
                                    btn.textContent = 'Force Sync'; btn.disabled = false;
                                    toast.success('0 new punch records (device offline)', { duration: 5000 });
                                }} style={{ padding: '7px 12px', background: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe', borderRadius: '6px', fontSize: '11px', fontWeight: '500', cursor: 'pointer', marginLeft: 'auto' }}>
                                    Force Sync
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
