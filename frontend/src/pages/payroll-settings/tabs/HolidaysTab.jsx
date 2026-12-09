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
        <div className="tw:border tw:border-solid tw:border-line tw:rounded-card tw:bg-white tw:overflow-hidden tw:[box-shadow:0_1px_4px_rgba(0,0,0,0.05)] tw:[animation:fadeIn_0.3s_ease]">
            <div className="tw:flex tw:py-[16px] tw:px-[20px] tw:[border-bottom:1px_solid_#f1f5f9] tw:bg-[#f8fafc] tw:items-center tw:justify-between">
                <div>
                    <h3 className="tw:text-[15px] tw:font-medium">Company Holiday Calendar ({holidayYear})</h3>
                    <div className="tw:mt-[2px] tw:text-[#64748b] tw:text-[12px] tw:font-medium">Manage organizational holidays & non-working days</div>
                </div>
                <div className="tw:flex tw:items-center tw:gap-[12px]">
                    <select 
                        value={holidayYear} 
                        onChange={(e) => setHolidayYear(e.target.value)} 
                        className="tw:py-[8px] tw:px-[12px] tw:text-[#0f172a] tw:font-medium tw:outline-none"
                    >
                        <option value={new Date().getFullYear() - 1}>{new Date().getFullYear() - 1}</option>
                        <option value={new Date().getFullYear()}>{new Date().getFullYear()}</option>
                        <option value={new Date().getFullYear() + 1}>{new Date().getFullYear() + 1}</option>
                    </select>
                    <button className="tw:flex tw:py-[8px] tw:px-[16px] tw:[border:none] tw:rounded-[6px] tw:bg-[#3b82f6] tw:text-white tw:text-[12px] tw:font-medium tw:[box-shadow:0_2px_4px_rgba(59,130,246,0.2)] tw:cursor-pointer tw:items-center tw:gap-[6px]" onClick={() => { setHolidayForm({ holiday_name: '', holiday_date: '', holiday_type: 'National' }); setIsHolidayModalOpen(true); }}>
                        <Plus size={16} /> Add holiday
                    </button>
                </div>
            </div>

            <div className="tw:p-[24px]">
                <div className="tw:grid tw:gap-[16px] tw:grid-cols-[repeat(auto-fill,minmax(280px,1fr))]">
                    {holidays.length === 0 && !settingsLoading && (
                        <div className="tw:p-[20px] tw:text-center tw:text-[#64748b] tw:col-[1/-1]">No holidays found for 2026</div>
                    )}
                    {settingsLoading && (
                        <div className="tw:p-[20px] tw:text-center tw:text-[#94a3b8] tw:col-[1/-1]">Loading holidays...</div>
                    )}
                    {holidays.map((h) => {
                        const d = new Date(h.holiday_date);
                        return (
                            <div key={h.holiday_id} className="tw:flex tw:flex-col tw:gap-[12px] tw:p-[16px] tw:bg-[#f8fafc] tw:[border:1px_solid_#e2e8f0] tw:rounded-card tw:[transition:all_0.2s] tw:cursor-pointer tw:hover:border-[#cbd5e1] tw:hover:[transform:translateY(-2px)] tw:hover:[box-shadow:0_4px_6px_-1px_rgba(0,0,0,0.1)]">
                                <div className="tw:flex tw:items-start tw:justify-between">
                                    <div>
                                        <div className="tw:text-[#0f172a] tw:text-[16px] tw:font-medium">{h.holiday_name}</div>
                                        <div className="tw:mt-[2px] tw:text-[#64748b] tw:text-[12px] tw:font-medium">{h.holiday_type === 'National' ? 'National Holiday' : 'Festival Holiday'}</div>
                                    </div>
                                    <div className="tw:flex tw:items-center tw:gap-[12px]">
                                        <label className="tw:flex tw:cursor-pointer tw:items-center tw:gap-[6px]" onClick={e => e.stopPropagation()}>
                                            <div className={`tw:relative tw:w-[36px] tw:h-[20px] tw:rounded-[20px] tw:[transition:background_0.3s] ${h.is_active ? 'tw:bg-[#10b981]' : 'tw:bg-[#cbd5e1]'}`}>
                                                <div className={`tw:absolute tw:top-[2px] tw:w-[16px] tw:h-[16px] tw:bg-white tw:rounded-[50%] tw:[transition:left_0.3s] tw:[box-shadow:0_1px_2px_rgba(0,0,0,0.2)] ${h.is_active ? 'tw:left-[18px]' : 'tw:left-[2px]'}`}></div>
                                            </div>
                                            <input type="checkbox" className="tw:hidden" checked={!!h.is_active} onChange={(e) => { e.stopPropagation(); toggleHolidayStatus(h.holiday_id, !!h.is_active); }} />
                                        </label>
                                        <div className="tw:p-[6px] tw:rounded-card tw:bg-[#eff6ff] tw:text-[#2563eb]">
                                            <MapPin size={18} />
                                        </div>
                                    </div>
                                </div>
                                <div className="tw:flex tw:pt-[12px] tw:pb-0 tw:px-0 tw:[border-top:1px_dashed_#cbd5e1] tw:items-center tw:justify-between">
                                    <div className="tw:text-[#334155] tw:font-medium">{d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
                                    <div className="tw:py-[4px] tw:px-[8px] tw:rounded-[4px] tw:bg-[#f1f5f9] tw:text-[#94a3b8] tw:text-[12px] tw:font-medium">{d.toLocaleDateString('en-IN', { weekday: 'long' })}</div>
                                </div>
                            </div>
                        );
                    })}

                </div>
            </div>
        </div>
    );
}
