// HolidayModal of PayrollSettings (shown while "isHolidayModalOpen" is set).
// Split out of PayrollSettings.jsx so no single file grows too large. Behaviour is unchanged.
import { XCircle } from 'lucide-react';
import { usePayrollSettings } from '../context';

export default function HolidayModal() {
    const {
        handleSaveHoliday,
        holidayForm,
        holidaySaving,
        setHolidayForm,
        setIsHolidayModalOpen,
    } = usePayrollSettings();

    return (
        <div style={{ position: 'fixed', top: '70px', left: 0, width: '100%', height: 'calc(100vh - 70px)', background: 'rgba(15,23,42,0.4)', zIndex: 99999, display: 'flex', justifyContent: 'flex-end', animation: 'fadeIn 0.2s' }}>
            <div style={{ width: '400px', background: '#fff', height: '100%', display: 'flex', flexDirection: 'column', boxShadow: '-10px 0 25px rgba(0,0,0,0.1)', animation: 'slideIn 0.3s forwards', overflow: 'hidden' }}>
                <div style={{ padding: '20px 24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc' }}>
                    <h2 style={{ margin: 0, fontSize: '16px', fontWeight: '500', color: '#0f172a' }}>Add Company Holiday</h2>
                    <button onClick={() => setIsHolidayModalOpen(false)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}><XCircle size={20} /></button>
                </div>
                <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#475569', marginBottom: '8px' }}>Holiday Name</label>
                        <input type="text" value={holidayForm.holiday_name} onChange={e => setHolidayForm({...holidayForm, holiday_name: e.target.value})} placeholder="e.g. New Year's Day" style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', outline: 'none', fontWeight: '500' }} />
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#475569', marginBottom: '8px' }}>Date</label>
                        <input type="date" value={holidayForm.holiday_date} onChange={e => setHolidayForm({...holidayForm, holiday_date: e.target.value})} style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', outline: 'none', fontWeight: '500' }} />
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#475569', marginBottom: '8px' }}>Holiday Type</label>
                        <select value={holidayForm.holiday_type} onChange={e => setHolidayForm({...holidayForm, holiday_type: e.target.value})} style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', outline: 'none', background: '#fff', fontWeight: '500' }}>
                            <option value="National">National Holiday</option>
                            <option value="Festival">Festival Holiday</option>
                            <option value="Optional">Optional Holiday</option>
                        </select>
                    </div>
                </div>
                <div style={{ padding: '20px 24px', borderTop: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                    <button onClick={() => setIsHolidayModalOpen(false)} style={{ padding: '8px 16px', background: '#fff', color: '#475569', border: '1px solid #cbd5e1', borderRadius: '8px', fontWeight: '500', cursor: 'pointer', fontSize: '12px' }}>Cancel</button>
                    <button onClick={handleSaveHoliday} disabled={holidaySaving} style={{ padding: '8px 16px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer', fontSize: '12px' }}>{holidaySaving ? 'Saving...' : 'Save Holiday'}</button>
                </div>
            </div>
        </div>
    );
}
