// ShiftModal of PayrollSettings (shown while "isShiftModalOpen" is set).
// Split out of PayrollSettings.jsx so no single file grows too large. Behaviour is unchanged.
import toast from 'react-hot-toast';
import { usePayrollSettings } from '../context';
import SlideOver from './SlideOver';
import { CHECK_LABEL, FIELD_INPUT, FIELD_LABEL } from './styles';

export default function ShiftModal() {
    const {
        setIsShiftModalOpen,
        shiftEditingItem,
    } = usePayrollSettings();

    return (
        <SlideOver width="tw:w-[450px]" title={shiftEditingItem ? `Edit Shift: ${shiftEditingItem.name}` : 'Create New Shift'} onClose={() => setIsShiftModalOpen(false)}
            footer={<>
                <button onClick={() => setIsShiftModalOpen(false)} className="tw:py-[8px] tw:px-[16px] tw:[border:1px_solid_#cbd5e1] tw:rounded-[8px] tw:bg-white tw:text-[#475569] tw:text-[12px] tw:font-medium tw:cursor-pointer">Cancel</button>
                <button onClick={() => { setIsShiftModalOpen(false); toast.success(shiftEditingItem ? 'Shift Updated!' : 'New Shift Created!'); }} className="tw:py-[8px] tw:px-[16px] tw:[border:none] tw:rounded-[8px] tw:bg-[#3b82f6] tw:text-white tw:text-[12px] tw:font-medium tw:cursor-pointer">{shiftEditingItem ? 'Update Shift' : 'Create Shift'}</button>
            </>}>
            <div>
                <label className={FIELD_LABEL}>Shift Name</label>
                <input type="text" defaultValue={shiftEditingItem ? shiftEditingItem.name : ''} placeholder="e.g. Night Shift" className={FIELD_INPUT} />
            </div>
            <div className="tw:grid tw:gap-[16px] tw:grid-cols-[1fr_1fr]">
                <div>
                    <label className={FIELD_LABEL}>In Time</label>
                    <input type="time" defaultValue={shiftEditingItem ? "09:30" : ''} className={FIELD_INPUT} />
                </div>
                <div>
                    <label className={FIELD_LABEL}>Out Time</label>
                    <input type="time" defaultValue={shiftEditingItem ? "18:30" : ''} className={FIELD_INPUT} />
                </div>
            </div>
            <div className="tw:flex tw:p-[16px] tw:[border:1px_solid_#e2e8f0] tw:rounded-card tw:bg-[#f8fafc] tw:flex-col tw:gap-[12px]">
                <label className={CHECK_LABEL}>
                    <input type="checkbox" defaultChecked={shiftEditingItem ? shiftEditingItem.isDefault : false} className="tw:w-[16px] tw:h-[16px] tw:accent-[#3b82f6]" />
                    Make this the Default Shift for all new employees
                </label>
            </div>
            <div>
                <label className={FIELD_LABEL}>Working Days (Comma separated)</label>
                <input type="text" defaultValue={shiftEditingItem ? shiftEditingItem.workingDays : 'MON, TUE, WED, THU, FRI, SAT'} className={FIELD_INPUT} />
            </div>
        </SlideOver>
    );
}
