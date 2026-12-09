// HolidayModal of PayrollSettings (shown while "isHolidayModalOpen" is set).
// Split out of PayrollSettings.jsx so no single file grows too large. Behaviour is unchanged.
import { usePayrollSettings } from '../context';
import SlideOver from './SlideOver';
import { FIELD_INPUT } from './styles';

export default function HolidayModal() {
    const {
        handleSaveHoliday,
        holidayForm,
        holidaySaving,
        setHolidayForm,
        setIsHolidayModalOpen,
    } = usePayrollSettings();

    return (
        <SlideOver width="tw:w-[400px]" title="Add Company Holiday" onClose={() => setIsHolidayModalOpen(false)} panelClassName="tw:overflow-hidden" headClassName="tw:py-[20px] tw:px-[24px]" scroll={false}
            footer={<>
                <button onClick={() => setIsHolidayModalOpen(false)} className="tw:py-[8px] tw:px-[16px] tw:[border:1px_solid_#cbd5e1] tw:rounded-[8px] tw:bg-white tw:text-[#475569] tw:text-[12px] tw:font-medium tw:cursor-pointer">Cancel</button>
                <button onClick={handleSaveHoliday} disabled={holidaySaving} className="tw:py-[8px] tw:px-[16px] tw:[border:none] tw:rounded-[8px] tw:bg-[#3b82f6] tw:text-white tw:text-[12px] tw:font-medium tw:cursor-pointer">{holidaySaving ? 'Saving...' : 'Save Holiday'}</button>
            </>}>
            <div>
                <label className="tw:block">Holiday Name</label>
                <input type="text" value={holidayForm.holiday_name} onChange={e => setHolidayForm({...holidayForm, holiday_name: e.target.value})} placeholder="e.g. New Year's Day" className={FIELD_INPUT} />
            </div>
            <div>
                <label className="tw:block">Date</label>
                <input type="date" value={holidayForm.holiday_date} onChange={e => setHolidayForm({...holidayForm, holiday_date: e.target.value})} className={FIELD_INPUT} />
            </div>
            <div>
                <label className="tw:block">Holiday Type</label>
                <select value={holidayForm.holiday_type} onChange={e => setHolidayForm({...holidayForm, holiday_type: e.target.value})} className={FIELD_INPUT}>
                    <option value="National">National Holiday</option>
                    <option value="Festival">Festival Holiday</option>
                    <option value="Optional">Optional Holiday</option>
                </select>
            </div>
        </SlideOver>
    );
}
