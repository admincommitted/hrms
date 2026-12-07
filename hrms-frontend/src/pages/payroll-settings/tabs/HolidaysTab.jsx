// "holidays" tab of PayrollSettings.
// Split out of PayrollSettings.jsx so no single file grows too large. Behaviour is unchanged.
import { MapPin, Plus } from 'lucide-react';
import { usePayrollSettings } from '../context';

export default function HolidaysTab() {
    const {
        holidayYear,
        holidays,
        setHolidayForm,
        setHolidayYear,
        setIsHolidayModalOpen,
        settingsLoading,
        toggleHolidayStatus,
    } = usePayrollSettings();

    return (
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)', overflow: 'hidden', animation: 'fadeIn 0.3s ease' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc' }}>
                <div>
                    <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 500, color: '#0f172a' }}>Company Holiday Calendar ({holidayYear})</h3>
                    <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 500, marginTop: '2px' }}>Manage organizational holidays & non-working days</div>
                </div>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <select 
                        value={holidayYear} 
                        onChange={(e) => setHolidayYear(e.target.value)} 
                        style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontWeight: 500, color: '#0f172a' }}
                    >
                        <option value={new Date().getFullYear() - 1}>{new Date().getFullYear() - 1}</option>
                        <option value={new Date().getFullYear()}>{new Date().getFullYear()}</option>
                        <option value={new Date().getFullYear() + 1}>{new Date().getFullYear() + 1}</option>
                    </select>
                    <button style={{ padding: '8px 16px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', boxShadow: '0 2px 4px rgba(59, 130, 246, 0.2)' }} onClick={() => { setHolidayForm({ holiday_name: '', holiday_date: '', holiday_type: 'National' }); setIsHolidayModalOpen(true); }}>
                        <Plus size={16} /> Add holiday
                    </button>
                </div>
            </div>

            <div style={{ padding: '24px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
                    {holidays.length === 0 && !settingsLoading && (
                        <div style={{ padding: '20px', textAlign: 'center', color: '#64748b', gridColumn: '1 / -1' }}>No holidays found for 2026</div>
                    )}
                    {settingsLoading && (
                        <div style={{ padding: '20px', textAlign: 'center', color: '#94a3b8', gridColumn: '1 / -1' }}>Loading holidays...</div>
                    )}
                    {holidays.map((h) => {
                        const d = new Date(h.holiday_date);
                        return (
                            <div key={h.holiday_id} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px', transition: 'all 0.2s', cursor: 'pointer' }} onMouseEnter={e => { e.currentTarget.style.borderColor = '#cbd5e1'; e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)'; }} onMouseLeave={e => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <div>
                                        <div style={{ fontSize: '16px', fontWeight: 500, color: '#0f172a' }}>{h.holiday_name}</div>
                                        <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 500, marginTop: '2px' }}>{h.holiday_type === 'National' ? 'National Holiday' : 'Festival Holiday'}</div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                        <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', gap: '6px' }} onClick={e => e.stopPropagation()}>
                                            <div style={{ position: 'relative', width: '36px', height: '20px', background: h.is_active ? '#10b981' : '#cbd5e1', borderRadius: '20px', transition: 'background 0.3s' }}>
                                                <div style={{ position: 'absolute', top: '2px', left: h.is_active ? '18px' : '2px', width: '16px', height: '16px', background: '#fff', borderRadius: '50%', transition: 'left 0.3s', boxShadow: '0 1px 2px rgba(0,0,0,0.2)' }}></div>
                                            </div>
                                            <input type="checkbox" style={{ display: 'none' }} checked={!!h.is_active} onChange={(e) => { e.stopPropagation(); toggleHolidayStatus(h.holiday_id, !!h.is_active); }} />
                                        </label>
                                        <div style={{ background: '#eff6ff', color: '#2563eb', padding: '6px', borderRadius: '8px' }}>
                                            <MapPin size={18} />
                                        </div>
                                    </div>
                                </div>
                                <div style={{ borderTop: '1px dashed #cbd5e1', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div style={{ fontSize: '13px', fontWeight: 500, color: '#334155' }}>{d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
                                    <div style={{ fontSize: '11px', fontWeight: 500, color: '#94a3b8', textTransform: 'uppercase', background: '#f1f5f9', padding: '4px 8px', borderRadius: '4px' }}>{d.toLocaleDateString('en-IN', { weekday: 'long' })}</div>
                                </div>
                            </div>
                        );
                    })}

                </div>
            </div>
        </div>
    );
}
