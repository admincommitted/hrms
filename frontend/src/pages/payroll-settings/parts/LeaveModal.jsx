// LeaveModal of PayrollSettings (shown while "isLeaveModalOpen" is set).
// Split out of PayrollSettings.jsx so no single file grows too large. Behaviour is unchanged.
import toast from 'react-hot-toast';
import { usePayrollSettings } from '../context';
import SlideOver from './SlideOver';
import { CHECK_LABEL, FIELD_INPUT, FIELD_LABEL } from './styles';

const GREEN_BOX = 'tw:w-[16px] tw:h-[16px] tw:accent-[#10b981]';
const OPTION_GROUP = 'tw:[border:1px_solid_#e2e8f0] tw:rounded-card tw:bg-[#f8fafc] tw:p-[16px]';

export default function LeaveModal() {
    const {
        leaveEditingItem,
        setIsLeaveModalOpen,
    } = usePayrollSettings();

    return (
        <SlideOver width="tw:w-[480px]" title={leaveEditingItem ? `Edit Leave Policy: ${leaveEditingItem.name}` : 'Create Leave Policy'} onClose={() => setIsLeaveModalOpen(false)}
            footer={<>
                <button onClick={() => setIsLeaveModalOpen(false)} className="tw:py-[8px] tw:px-[16px] tw:[border:1px_solid_#cbd5e1] tw:rounded-[8px] tw:bg-white tw:text-[#475569] tw:text-[12px] tw:font-medium tw:cursor-pointer">Cancel</button>
                <button onClick={() => { setIsLeaveModalOpen(false); toast.success('Leave Policy Saved!'); }} className="tw:py-[8px] tw:px-[16px] tw:[border:none] tw:rounded-[8px] tw:bg-[#10b981] tw:text-white tw:text-[12px] tw:font-medium tw:cursor-pointer">{leaveEditingItem ? 'Update Policy' : 'Save Policy'}</button>
            </>}>
            <div className="tw:grid tw:gap-[16px] tw:grid-cols-[1fr_1fr]">
                <div>
                    <label className={FIELD_LABEL}>Leave Name</label>
                    <input type="text" defaultValue={leaveEditingItem ? leaveEditingItem.leave_name : ''} placeholder="e.g., Sick Leave" className={FIELD_INPUT} />
                </div>
                <div>
                    <label className={FIELD_LABEL}>Short Code</label>
                    <input type="text" defaultValue={leaveEditingItem ? leaveEditingItem.leave_code : ''} placeholder="e.g., SL" className={FIELD_INPUT} />
                </div>
            </div>
            <div className="tw:grid tw:gap-[16px] tw:grid-cols-[1fr_1fr]">
                <div>
                    <label className={FIELD_LABEL}>Annual Quota (Days)</label>
                    <input type="number" defaultValue={leaveEditingItem ? leaveEditingItem.max_annual_days : '12'} className={FIELD_INPUT} />
                </div>
                <div>
                    <label className={FIELD_LABEL}>Accrual Type</label>
                    <select className={FIELD_INPUT}><option>Yearly Upfront</option><option>Monthly Accrual (Pro-rata)</option></select>
                </div>
            </div>
            <div className="tw:grid tw:gap-[16px] tw:grid-cols-[1fr_1fr]">
                <div>
                    <label className={FIELD_LABEL}>Applicable Gender</label>
                    <select defaultValue={leaveEditingItem ? leaveEditingItem.applicable_to : 'All'} className={FIELD_INPUT}>
                        <option value="All">All Employees</option>
                        <option value="Male">Male Only (e.g., Paternity)</option>
                        <option value="Female">Female Only (e.g., Maternity)</option>
                    </select>
                </div>
                <div>
                    <label className={FIELD_LABEL}>Applicable Marital Status</label>
                    <select defaultValue="All" className={FIELD_INPUT}>
                        <option value="All">All</option>
                        <option value="Married">Married Only</option>
                        <option value="Single">Single Only</option>
                    </select>
                </div>
            </div>
            <div className={`tw:flex tw:flex-col tw:gap-[12px] ${OPTION_GROUP}`}>
                <label className={CHECK_LABEL}><input type="checkbox" defaultChecked={leaveEditingItem ? leaveEditingItem.is_paid : true} className={GREEN_BOX} />Is this a Paid Leave?</label>
                <label className={CHECK_LABEL}><input type="checkbox" defaultChecked={leaveEditingItem ? leaveEditingItem.allow_half_day : true} className={GREEN_BOX} />Allow Half-Day Applications?</label>
                <label className={CHECK_LABEL}><input type="checkbox" defaultChecked={false} className={GREEN_BOX} />Apply Sandwich Rule (Weekends count as leave)</label>
            </div>
            <div className={OPTION_GROUP}>
                <label className={CHECK_LABEL}><input type="checkbox" defaultChecked={leaveEditingItem ? leaveEditingItem.carry_forward : false} className={GREEN_BOX} />Allow Carry Forward to Next Year?</label>
                <div className="tw:flex tw:py-0 tw:pr-0 tw:pl-[26px] tw:gap-[16px]">
                    <div className="tw:flex-1">
                        <label className={FIELD_LABEL}>Max Carry Forward (Days)</label>
                        <input type="number" defaultValue={leaveEditingItem ? leaveEditingItem.max_carry_days : '0'} className={FIELD_INPUT} />
                    </div>
                    <div className="tw:flex-1 tw:self-end">
                        <label className="tw:flex tw:h-[39px] tw:cursor-pointer tw:items-center tw:gap-[8px]"><input type="checkbox" defaultChecked={false} className="tw:w-[14px] tw:h-[14px] tw:accent-[#10b981]" />Allow Leave Encashment</label>
                    </div>
                </div>
            </div>
        </SlideOver>
    );
}
