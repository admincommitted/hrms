// "leave_policies" tab of PayrollSettings.
// Split out of PayrollSettings.jsx so no single file grows too large. Behaviour is unchanged.
import { Edit3, Plus, ShieldCheck } from 'lucide-react';
import { usePayrollSettings } from '../context';
import PageHeader from '../parts/PageHeader';
import { FADE_IN } from '../parts/styles';

// colour of a rule value: allowed (green) or not (red)
const YES = 'tw:text-[#10b981]';
const NO = 'tw:text-[#ef4444]';

export default function LeavePoliciesTab() {
    const {
        leaveTypes,
        setIsLeaveModalOpen,
        setLeaveEditingItem,
        settingsLoading,
    } = usePayrollSettings();

    return (
        <div className={FADE_IN}>
            <PageHeader title="Leave Policies" sub="Configure leave quotas, carry forwards, and encashment rules.">
                <button onClick={() => { setLeaveEditingItem(null); setIsLeaveModalOpen(true); }} className="tw:flex tw:py-[10px] tw:px-[20px] tw:[border:none] tw:rounded-[8px] tw:bg-[#059669] tw:text-white tw:text-[13px] tw:font-medium tw:[box-shadow:0_4px_12px_rgba(5,150,105,0.2)] tw:cursor-pointer tw:items-center tw:gap-[8px]">
                    <Plus size={18} /> Add Leave Type
                </button>
            </PageHeader>

            <div className="tw:grid tw:gap-[20px] tw:grid-cols-[repeat(3,1fr)]">
                {leaveTypes.length === 0 && !settingsLoading && (
                    <div className="tw:p-[20px] tw:text-center tw:text-[#64748b] tw:col-[1/-1]">No leave types configured yet.</div>
                )}
                {settingsLoading && (
                    <div className="tw:p-[20px] tw:text-center tw:text-[#94a3b8] tw:col-[1/-1]">Loading leave types...</div>
                )}
                {leaveTypes.map((lt) => (
                    <div key={lt.leave_type_id} className="tw:p-[24px] tw:bg-white tw:border tw:border-solid tw:border-line tw:rounded-card tw:[box-shadow:0_4px_6px_-1px_rgba(0,0,0,0.05)] tw:[transition:transform_0.2s] tw:cursor-pointer tw:hover:[transform:translateY(-2px)]">
                        <div className="tw:flex tw:mb-[20px] tw:items-center tw:justify-between">
                            <div className="tw:p-[10px] tw:rounded-card tw:bg-[#eff6ff] tw:text-[#2563eb]"><ShieldCheck size={22}/></div>
                            <span className={`tw:py-[4px] tw:px-[10px] tw:rounded-[12px] tw:text-[12px] tw:font-medium ${lt.is_paid ? 'tw:bg-[#dcfce7] tw:text-[#16a34a]' : 'tw:bg-[#f1f5f9] tw:text-[#64748b]'}`}>
                                {lt.is_paid ? 'PAID' : 'UNPAID'}
                            </span>
                        </div>
                        <h3 className="tw:mb-[6px] tw:text-[18px] tw:font-medium">{lt.leave_name} ({lt.leave_code})</h3>
                        <div className="tw:mb-[20px] tw:text-[#64748b] tw:font-medium">{lt.max_annual_days} Days / Year</div>

                        <div className="tw:flex tw:pt-[20px] tw:pb-0 tw:px-0 tw:[border-top:1px_solid_#f1f5f9] tw:flex-col tw:gap-[12px]">
                            <div className="tw:flex tw:text-[12px] tw:font-medium tw:justify-between">
                                <span className="tw:text-[#64748b]">Carry forward</span>
                                <span className={lt.carry_forward ? YES : NO}>
                                    {lt.carry_forward ? `MAX ${lt.max_carry_days} DAYS` : 'NO'}
                                </span>
                            </div>
                            <div className="tw:flex tw:text-[12px] tw:font-medium tw:justify-between">
                                <span className="tw:text-[#64748b]">Half day</span>
                                <span className={lt.allow_half_day ? YES : NO}>{lt.allow_half_day ? 'ALLOWED' : 'NO'}</span>
                            </div>
                        </div>
                        <button onClick={() => { setLeaveEditingItem({ name: lt.leave_name, code: lt.leave_code, quota: String(lt.max_annual_days), carryForward: lt.carry_forward ? 'Yes' : 'No', encashable: 'No' }); setIsLeaveModalOpen(true); }} className="tw:flex tw:mt-[16px] tw:py-[6px] tw:px-[12px] tw:[border:none] tw:rounded-[6px] tw:bg-[#f1f5f9] tw:text-[#475569] tw:text-[12px] tw:font-medium tw:cursor-pointer tw:items-center tw:gap-[4px]"><Edit3 size={14}/> Edit</button>
                    </div>
                ))}
            </div>

        </div>
    );
}
