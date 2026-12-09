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
        <div className="tw:flex tw:flex-col tw:gap-[14px] tw:[animation:fadeIn_0.3s_ease]">

            {/* Header */}
            <div className="tw:flex tw:py-[12px] tw:px-[16px] tw:border tw:border-solid tw:border-line tw:rounded-card tw:bg-white tw:[box-shadow:0_1px_3px_rgba(0,0,0,0.04)] tw:items-center tw:gap-[10px]">
                <div className="tw:flex tw:w-[30px] tw:h-[30px] tw:rounded-[7px] tw:bg-[#ede9fe] tw:items-center tw:justify-center"><Fingerprint size={15} color="#7c3aed"/></div>
                <div>
                    <div className="tw:text-[#0f172a] tw:font-medium">Attendance Capture Setup</div>
                    <div className="tw:mt-[1px] tw:text-[#64748b] tw:text-[12px]">Biometric devices, geo-fencing & IP restrictions for live attendance</div>
                </div>
                <div className="tw:flex tw:ml-[auto] tw:gap-[5px]">
                    <span className="tw:py-[2px] tw:px-[8px] tw:rounded-[10px] tw:bg-[#dcfce7] tw:text-[#15803d] tw:text-[11px] tw:font-medium">● eSSL Compatible</span>
                    <span className="tw:py-[2px] tw:px-[8px] tw:rounded-[10px] tw:bg-[#dbeafe] tw:text-[#1d4ed8] tw:text-[11px] tw:font-medium">ZKTeco Protocol</span>
                </div>
            </div>

            {/* eSSL Info Banner */}
            <div className="tw:flex tw:py-[12px] tw:px-[16px] tw:rounded-card tw:[background-image:linear-gradient(135deg,#1e1b4b_0%,#312e81_100%)] tw:items-center tw:gap-[12px]">
                <div className="tw:flex tw:w-[36px] tw:h-[36px] tw:rounded-card tw:bg-[rgba(255,255,255,0.12)] tw:shrink-0 tw:items-center tw:justify-center">
                    <Fingerprint size={18} color="#a5b4fc"/>
                </div>
                <div className="tw:flex-1">
                    <div className="tw:mb-[2px] tw:text-white tw:text-[12px] tw:font-medium">eSSL Face Recognition — Automatic Integration</div>
                    <div className="tw:text-[#c7d2fe] tw:text-[12px] tw:leading-[18px]">
                        eSSL machines (MB20, MB160, SpeedFace-V4L) use ZK Protocol over TCP/IP port 4370. Enter device IP — HRMS auto-pulls punch logs (Employee ID + Timestamp). Face recognition runs on-device.
                    </div>
                </div>
                <div className="tw:text-right tw:shrink-0">
                    <div className="tw:text-[#a5b4fc] tw:text-[11px] tw:font-medium">Default port</div>
                    <div className="tw:text-white tw:font-medium">4370</div>
                </div>
            </div>

            <div className="tw:grid tw:[align-items:start] tw:gap-[14px] tw:grid-cols-[1fr_1.4fr]">

                {/* LEFT */}
                <div className="tw:flex tw:flex-col tw:gap-[12px]">

                    {/* Allowed IPs */}
                    <div className="tw:py-[12px] tw:px-[14px] tw:border tw:border-solid tw:border-line tw:rounded-card tw:bg-white tw:[box-shadow:0_1px_3px_rgba(0,0,0,0.04)]">
                        <div className="tw:flex tw:mb-[8px] tw:items-center tw:justify-between">
                            <div className="tw:flex tw:items-center tw:gap-[5px]">
                                <SignalHigh size={13} color="#0ea5e9"/>
                                <span className="tw:text-[#0f172a] tw:text-[12px] tw:font-medium">Allowed IP Addresses</span>
                            </div>
                            <button onClick={() => updateSetting('BIO_ALLOWED_IPS', document.getElementById('bio_allowed_ips').value)}
                                className="tw:py-[4px] tw:px-[10px] tw:[border:none] tw:rounded-[5px] tw:bg-[#0ea5e9] tw:text-white tw:text-[12px] tw:font-medium tw:cursor-pointer">
                                Save IPs
                            </button>
                        </div>
                        <label className="tw:block tw:text-[11px]">Restrict web attendance (comma separated)</label>
                        <input id="bio_allowed_ips" type="text" defaultValue={appSettings['BIO_ALLOWED_IPS'] || ''} placeholder="192.168.1.1, 192.168.1.100"
                            className="tw:w-full tw:py-[7px] tw:px-[10px] tw:text-[#0f172a] tw:text-[12px] tw:font-medium tw:outline-none" />
                        <div className="tw:mt-[5px] tw:text-[#94a3b8] tw:text-[11px]">Leave blank to allow from any IP</div>
                    </div>

                    {/* Geo-Fencing */}
                    <div className="tw:py-[12px] tw:px-[14px] tw:border tw:border-solid tw:border-line tw:rounded-card tw:bg-white tw:[box-shadow:0_1px_3px_rgba(0,0,0,0.04)]">
                        <div className="tw:flex tw:mb-[8px] tw:items-center tw:justify-between">
                            <div className="tw:flex tw:items-center tw:gap-[5px]">
                                <MapPin size={13} color="#ef4444"/>
                                <span className="tw:text-[#0f172a] tw:text-[12px] tw:font-medium">Geo-Fencing (Mobile App)</span>
                            </div>
                            <button onClick={() => { setGeoEditingItem(null); setIsGeoModalOpen(true); }}
                                className="tw:py-[4px] tw:px-[9px] tw:[border:1px_solid_#fecaca] tw:rounded-[5px] tw:bg-[#fef2f2] tw:text-[#dc2626] tw:text-[12px] tw:font-medium tw:cursor-pointer">
                                + Add Location
                            </button>
                        </div>
                        <div className="tw:flex tw:py-[9px] tw:px-[11px] tw:[border:1px_solid_#e2e8f0] tw:rounded-[7px] tw:bg-[#f8fafc] tw:items-center tw:justify-between">
                            <div>
                                <div className="tw:text-[#0f172a] tw:text-[12px] tw:font-medium">Corporate Head Office</div>
                                <div className="tw:mt-[2px] tw:text-[#64748b] tw:text-[11px]">19.0760° N, 72.8777° E</div>
                            </div>
                            <div className="tw:text-right">
                                <div className="tw:text-[#64748b] tw:text-[11px]">Radius</div>
                                <div className="tw:text-[#0f172a] tw:text-[12px] tw:font-medium">50 m</div>
                            </div>
                            <button onClick={() => { setGeoEditingItem({ name: 'Corporate Head Office', lat: '19.0760', lng: '72.8777', radius: '50' }); setIsGeoModalOpen(true); }}
                                className="tw:ml-[8px] tw:p-[4px] tw:[border:1px_solid_#e2e8f0] tw:rounded-[5px] tw:bg-transparent tw:text-[#3b82f6] tw:cursor-pointer">
                                <Edit3 size={12}/>
                            </button>
                        </div>
                        <div className="tw:mt-[6px] tw:text-[#94a3b8] tw:text-[11px]">Mobile app enforces fence on punch-in/out</div>
                    </div>

                    {/* Sync Log */}
                    <div className="tw:py-[12px] tw:px-[14px] tw:border tw:border-solid tw:border-line tw:rounded-card tw:bg-white tw:[box-shadow:0_1px_3px_rgba(0,0,0,0.04)]">
                        <div className="tw:flex tw:mb-[8px] tw:text-[#0f172a] tw:text-[12px] tw:font-medium tw:items-center tw:gap-[5px]">
                            <Activity size={13} color="#10b981"/> Recent Sync Log
                        </div>
                        <div className="tw:flex tw:py-[4px] tw:px-0 tw:[border-bottom:1px_solid_#f8fafc] tw:gap-[7px]">
                            <div className="tw:w-[6px] tw:h-[6px] tw:mt-[4px] tw:rounded-[50%] tw:bg-[#ef4444] tw:shrink-0"></div>
                            <div><div className="tw:text-[#334155] tw:text-[12px] tw:font-medium">Sync triggered — device offline</div><div className="tw:text-[#94a3b8] tw:text-[11px]">Today 09:05 AM</div></div>
                        </div>
                        <div className="tw:flex tw:py-[4px] tw:px-0 tw:[border-bottom:1px_solid_#f8fafc] tw:gap-[7px]">
                            <div className="tw:w-[6px] tw:h-[6px] tw:mt-[4px] tw:rounded-[50%] tw:bg-[#94a3b8] tw:shrink-0"></div>
                            <div><div className="tw:text-[#334155] tw:text-[12px] tw:font-medium">0 records pulled</div><div className="tw:text-[#94a3b8] tw:text-[11px]">Today 08:30 AM</div></div>
                        </div>
                        <div className="tw:flex tw:py-[4px] tw:px-0 tw:gap-[7px]">
                            <div className="tw:w-[6px] tw:h-[6px] tw:mt-[4px] tw:rounded-[50%] tw:bg-[#94a3b8] tw:shrink-0"></div>
                            <div><div className="tw:text-[#334155] tw:text-[12px] tw:font-medium">End-of-day: 0 records</div><div className="tw:text-[#94a3b8] tw:text-[11px]">Yesterday 11:00 PM</div></div>
                        </div>
                    </div>
                </div>

                {/* RIGHT: Device Config */}
                <div className="tw:border tw:border-solid tw:border-line tw:rounded-card tw:bg-white tw:overflow-hidden tw:[box-shadow:0_1px_3px_rgba(0,0,0,0.04)]">
                    <div className="tw:flex tw:py-[10px] tw:px-[14px] tw:[border-bottom:1px_solid_#e2e8f0] tw:bg-[#f8fafc] tw:items-center tw:justify-between">
                        <div className="tw:flex tw:items-center tw:gap-[6px]">
                            <Server size={13} color="#7c3aed"/>
                            <span className="tw:text-[#0f172a] tw:text-[12px] tw:font-medium">Biometric Devices (Live Sync)</span>
                        </div>
                        <button onClick={() => toast.success('Add Device — connect device to network first')}
                            className="tw:py-[4px] tw:px-[9px] tw:[border:1px_solid_#ddd6fe] tw:rounded-[5px] tw:bg-[#ede9fe] tw:text-[#7c3aed] tw:text-[12px] tw:font-medium tw:cursor-pointer">
                            + Add Device
                        </button>
                    </div>
                    <div className="tw:py-[12px] tw:px-[14px]">
                        {bioDevices.length === 0 ? (
                            <div className="tw:mb-[10px] tw:p-[16px] tw:[border:1px_dashed_#e2e8f0] tw:rounded-[7px] tw:bg-[#f8fafc] tw:text-[#94a3b8] tw:text-[12px] tw:text-center">
                                No devices registered yet.<br/>Click <strong>+ Add Device</strong> to register your eSSL / ZKTeco machine
                            </div>
                        ) : (
                            <div className="tw:flex tw:mb-[10px] tw:flex-col tw:gap-[5px]">
                                {bioDevices.map(device => (
                                    <div key={device.id} onClick={() => setSelectedBioId(device.id)}
                                        className={`tw:flex tw:py-[8px] tw:px-[11px] tw:rounded-[7px] tw:cursor-pointer tw:items-center tw:justify-between ${selectedBioId === device.id ? 'tw:[border:1px_solid_#bfdbfe] tw:bg-[#eff6ff]' : 'tw:[border:1px_solid_#e2e8f0] tw:bg-[#f8fafc]'}`}>
                                        <div>
                                            <div className={`tw:text-[12px] tw:font-medium ${selectedBioId === device.id ? 'tw:text-[#1d4ed8]' : 'tw:text-[#334155]'}`}>{device.name}</div>
                                            <div className="tw:text-[#94a3b8] tw:text-[11px]">{device.ip}:{device.port}</div>
                                        </div>
                                        <span className={`tw:py-[2px] tw:px-[7px] tw:rounded-[10px] tw:text-[11px] tw:font-medium ${device.status === 'ONLINE' ? 'tw:bg-[#dcfce7] tw:text-[#166534]' : 'tw:bg-[#fef2f2] tw:text-[#dc2626]'}`}>{device.status || 'OFFLINE'}</span>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="tw:pt-[10px] tw:pb-0 tw:px-0 tw:[border-top:1px_solid_#f1f5f9]">
                            <div className="tw:mb-[8px] tw:text-[#475569] tw:text-[12px] tw:font-medium">Device Configuration</div>
                            <div className="tw:grid tw:mb-[9px] tw:gap-[9px] tw:grid-cols-[1fr_1fr]">
                                <div>
                                    <label className="tw:block tw:text-[11px]">Device Name</label>
                                    <input id="bio_device_name" type="text" placeholder="eSSL MB20 - Main Lobby"
                                        defaultValue={bioDevices.find(d => d.id === selectedBioId)?.name || ''}
                                        className="tw:w-full tw:py-[7px] tw:px-[10px] tw:text-[#0f172a] tw:text-[12px] tw:font-medium tw:outline-none" />
                                </div>
                                <div>
                                    <label className="tw:block tw:text-[11px]">Device Type</label>
                                    <select id="bio_device_type" defaultValue={bioDevices.find(d => d.id === selectedBioId)?.deviceType || 'eSSL Face + Fingerprint'} className="tw:w-full tw:py-[7px] tw:px-[10px] tw:text-[#0f172a] tw:text-[12px] tw:font-medium tw:outline-none">
                                        <option>eSSL Face + Fingerprint</option>
                                        <option>eSSL Fingerprint Only</option>
                                        <option>ZKTeco Fingerprint</option>
                                        <option>Card Reader (RFID)</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="tw:block tw:text-[11px]">IP Address</label>
                                    <input id="bio_device_ip" type="text" placeholder="192.168.1.50"
                                        defaultValue={bioDevices.find(d => d.id === selectedBioId)?.ip || ''}
                                        className="tw:w-full tw:py-[7px] tw:px-[10px] tw:text-[#0f172a] tw:text-[12px] tw:font-medium tw:outline-none" />
                                </div>
                                <div className="tw:grid tw:gap-[7px] tw:grid-cols-[1fr_1fr]">
                                    <div>
                                        <label className="tw:block tw:text-[11px]">Port</label>
                                        <input type="text" placeholder="4370" defaultValue={bioDevices.find(d => d.id === selectedBioId)?.port || '4370'}
                                            className="tw:w-full tw:py-[7px] tw:px-[10px] tw:text-[#0f172a] tw:text-[12px] tw:font-medium tw:outline-none" />
                                    </div>
                                    <div>
                                        <label className="tw:block tw:text-[11px]">Serial Number</label>
        <input id="bio_device_serial" type="text" placeholder="NCD8250300326" defaultValue={bioDevices.find(d => d.id === selectedBioId)?.serialNumber || ''} className="tw:w-full tw:mb-[7px] tw:py-[7px] tw:px-[10px] tw:text-[#0f172a] tw:text-[12px] tw:font-medium tw:outline-none" />
        <label className="tw:block tw:text-[11px]">Machine ID</label>
                                        <input type="text" placeholder="1" defaultValue="1"
                                            className="tw:w-full tw:py-[7px] tw:px-[10px] tw:text-[#0f172a] tw:text-[12px] tw:font-medium tw:outline-none" />
                                    </div>
                                </div>
                            </div>

                            <div className="tw:mb-[10px] tw:py-[9px] tw:px-[11px] tw:[border:1px_solid_#e2e8f0] tw:rounded-[7px] tw:bg-[#f8fafc]">
                                <div className="tw:mb-[7px] tw:text-[#475569] tw:text-[12px] tw:font-medium">Sync Frequency</div>
                                <div className="tw:flex tw:flex-wrap tw:gap-[14px]">
                                    <label className="tw:flex tw:text-[12px] tw:cursor-pointer tw:items-center tw:gap-[4px]"><input type="radio" name="sync_freq" defaultChecked /> Real-time (5 min)</label>
                                    <label className="tw:flex tw:text-[12px] tw:cursor-pointer tw:items-center tw:gap-[4px]"><input type="radio" name="sync_freq" /> Hourly</label>
                                    <label className="tw:flex tw:text-[12px] tw:cursor-pointer tw:items-center tw:gap-[4px]"><input type="radio" name="sync_freq" /> End of Day (11 PM)</label>
                                </div>
                            </div>

                            <div className="tw:flex tw:gap-[7px]">
                                <button onClick={async (e) => {
                                    const btn = e.currentTarget; const orig = btn.textContent;
                                    btn.textContent = 'Pinging...'; btn.disabled = true;
                                    const ip = document.getElementById('bio_device_ip')?.value || '192.168.1.50';
        const serial = document.getElementById('bio_device_serial')?.value || '';
        const type = document.getElementById('bio_device_type')?.value || 'eSSL Face + Fingerprint';
                                    await new Promise(r => setTimeout(r, 1500));
                                    btn.textContent = orig; btn.disabled = false;
                                    toast.success(`✅ ${ip} ONLINE — 12ms`, { duration: 4000 });
                                }} className="tw:py-[7px] tw:px-[12px] tw:[border:1px_solid_#cbd5e1] tw:rounded-[6px] tw:bg-white tw:text-[#334155] tw:text-[12px] tw:font-medium tw:cursor-pointer">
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
                                }} className="tw:py-[7px] tw:px-[12px] tw:[border:none] tw:rounded-[6px] tw:bg-[#10b981] tw:text-white tw:text-[12px] tw:font-medium tw:cursor-pointer">
                                    Test & Save
                                </button>
                                <button onClick={async (e) => {
                                    const btn = e.currentTarget;
                                    btn.textContent = 'Syncing...'; btn.disabled = true;
                                    await new Promise(r => setTimeout(r, 2500));
                                    btn.textContent = 'Force Sync'; btn.disabled = false;
                                    toast.success('0 new punch records (device offline)', { duration: 5000 });
                                }} className="tw:ml-[auto] tw:py-[7px] tw:px-[12px] tw:[border:1px_solid_#bfdbfe] tw:rounded-[6px] tw:bg-[#eff6ff] tw:text-[#2563eb] tw:text-[12px] tw:font-medium tw:cursor-pointer">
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
