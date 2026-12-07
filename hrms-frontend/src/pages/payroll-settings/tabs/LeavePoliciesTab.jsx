// "leave_policies" tab of PayrollSettings.
// Split out of PayrollSettings.jsx so no single file grows too large. Behaviour is unchanged.
import { Edit3, Plus, ShieldCheck } from 'lucide-react';
import { usePayrollSettings } from '../context';

export default function LeavePoliciesTab() {
    const {
        leaveTypes,
        setIsLeaveModalOpen,
        setLeaveEditingItem,
        settingsLoading,
    } = usePayrollSettings();

    return (
        <div style={{ animation: 'fadeIn 0.3s ease' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', background: '#fff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                <div>
                    <h1 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: '500', color: '#0f172a', letterSpacing: '-0.5px' }}>Leave Policies</h1>
                    <p style={{ margin: 0, color: '#64748b', fontSize: '13px', fontWeight: '500' }}>Configure leave quotas, carry forwards, and encashment rules.</p>
                </div>
                <button onClick={() => { setLeaveEditingItem(null); setIsLeaveModalOpen(true); }} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', background: '#059669', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '500', fontSize: '13px', cursor: 'pointer', boxShadow: '0 4px 12px rgba(5,150,105,0.2)' }}>
                    <Plus size={18} /> Add Leave Type
                </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
                {leaveTypes.length === 0 && !settingsLoading && (
                    <div style={{ padding: '20px', textAlign: 'center', color: '#64748b', gridColumn: '1 / -1' }}>No leave types configured yet.</div>
                )}
                {settingsLoading && (
                    <div style={{ padding: '20px', textAlign: 'center', color: '#94a3b8', gridColumn: '1 / -1' }}>Loading leave types...</div>
                )}
                {leaveTypes.map((lt) => (
                    <div key={lt.leave_type_id} style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '24px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', transition: 'transform 0.2s', cursor: 'pointer' }} onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'} onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <div style={{ background: '#eff6ff', color: '#2563eb', padding: '10px', borderRadius: '10px' }}><ShieldCheck size={22}/></div>
                            <span style={{ fontSize: '11px', background: lt.is_paid ? '#dcfce7' : '#f1f5f9', color: lt.is_paid ? '#16a34a' : '#64748b', padding: '4px 10px', borderRadius: '12px', fontWeight: '500', letterSpacing: '0.5px' }}>
                                {lt.is_paid ? 'PAID' : 'UNPAID'}
                            </span>
                        </div>
                        <h3 style={{ margin: '0 0 6px 0', fontSize: '18px', fontWeight: '500', color: '#0f172a' }}>{lt.leave_name} ({lt.leave_code})</h3>
                        <div style={{ fontSize: '13px', color: '#64748b', fontWeight: '500', marginBottom: '20px' }}>{lt.max_annual_days} Days / Year</div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', borderTop: '1px solid #f1f5f9', paddingTop: '20px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: '500' }}>
                                <span style={{ color: '#64748b', letterSpacing: '0.5px' }}>Carry forward</span>
                                <span style={{ color: lt.carry_forward ? '#10b981' : '#ef4444' }}>
                                    {lt.carry_forward ? `MAX ${lt.max_carry_days} DAYS` : 'NO'}
                                </span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: '500' }}>
                                <span style={{ color: '#64748b', letterSpacing: '0.5px' }}>Half day</span>
                                <span style={{ color: lt.allow_half_day ? '#10b981' : '#ef4444' }}>{lt.allow_half_day ? 'ALLOWED' : 'NO'}</span>
                            </div>
                        </div>
                        <button onClick={() => { setLeaveEditingItem({ name: lt.leave_name, code: lt.leave_code, quota: String(lt.max_annual_days), carryForward: lt.carry_forward ? 'Yes' : 'No', encashable: 'No' }); setIsLeaveModalOpen(true); }} style={{ marginTop: '16px', background: '#f1f5f9', border: 'none', cursor: 'pointer', color: '#475569', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '4px' }}><Edit3 size={14}/> Edit</button>
                    </div>
                ))}
            </div>

        </div>
    );
}
