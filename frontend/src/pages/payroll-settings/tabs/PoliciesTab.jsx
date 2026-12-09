// "policies" tab of PayrollSettings.
// Split out of PayrollSettings.jsx so no single file grows too large. Behaviour is unchanged.
import toast from 'react-hot-toast';
import { usePayrollSettings } from '../context';
import PageHeader from '../parts/PageHeader';
import { CARD, CARD_TITLE, CHECK_BOX, CHECK_LABEL, FADE_IN, FIELD_INPUT, FIELD_LABEL } from '../parts/styles';

export default function PoliciesTab() {
    const {
        appSettings,
    } = usePayrollSettings();

    return (
        <div className={FADE_IN}>
            <PageHeader title="Workflows & Policies" sub="Configure global probation, exit rules, and approval hierarchies.">
                <button onClick={() => {
                    toast.success('Workflow Policies saved successfully!');
                }} className="tw:py-[10px] tw:px-[20px] tw:[border:none] tw:rounded-[8px] tw:bg-[#2563eb] tw:text-white tw:text-[13px] tw:font-medium tw:[box-shadow:0_4px_12px_rgba(37,99,235,0.2)] tw:cursor-pointer">
                    Save Policies
                </button>
            </PageHeader>

            <div className="tw:grid tw:gap-[20px] tw:grid-cols-[1fr_1fr]">
                {/* Probation Rules */}
                <div className={CARD}>
                    <h3 className={CARD_TITLE}>Probation & Confirmation Rules</h3>
                    <div className="tw:mb-[16px]">
                        <label className={FIELD_LABEL}>Default Probation Period (Days)</label>
                        <input id="pol_probation_days" type="number" defaultValue={appSettings['POL_PROBATION_DAYS'] || '90'} className={FIELD_INPUT} />
                    </div>
                    <div className="tw:flex tw:p-[12px] tw:[border:1px_solid_#e2e8f0] tw:rounded-card tw:bg-[#f8fafc] tw:flex-col tw:gap-[10px]">
                        <label className={CHECK_LABEL}>
                            <input type="checkbox" defaultChecked className={CHECK_BOX} />
                            Require Manager Appraisal for Confirmation
                        </label>
                        <label className={CHECK_LABEL}>
                            <input type="checkbox" defaultChecked={false} className={CHECK_BOX} />
                            Auto-Confirm Employee after Probation Period ends
                        </label>
                    </div>
                </div>

                {/* Notice Period & Exit Rules */}
                <div className={CARD}>
                    <h3 className={CARD_TITLE}>Exit & Notice Period Policies</h3>
                    <div className="tw:grid tw:mb-[16px] tw:gap-[16px] tw:grid-cols-[1fr_1fr]">
                        <div>
                            <label className={FIELD_LABEL}>Notice Period (Confirmed)</label>
                            <input id="pol_notice_period" type="number" defaultValue={appSettings['POL_NOTICE_PERIOD'] || '30'} className={FIELD_INPUT} />
                        </div>
                        <div>
                            <label className={FIELD_LABEL}>Notice Period (Probation)</label>
                            <input type="number" defaultValue="15" className={FIELD_INPUT} />
                        </div>
                    </div>
                    <div className="tw:mb-[16px]">
                        <label className={FIELD_LABEL}>Notice Pay Recovery Formula</label>
                        <select className={FIELD_INPUT}>
                            <option>Recover on Basic Salary only</option>
                            <option>Recover on Gross Salary</option>
                        </select>
                    </div>
                    <label className={CHECK_LABEL}>
                        <input type="checkbox" defaultChecked={false} className={CHECK_BOX} />
                        Allow taking leaves during Notice Period?
                    </label>
                </div>

                {/* Approval Workflows */}
                <div className="tw:p-[24px] tw:border tw:border-solid tw:border-line tw:rounded-card tw:bg-white tw:[box-shadow:0_4px_6px_-1px_rgba(0,0,0,0.05)] tw:col-[1/-1]">
                    <h3 className={CARD_TITLE}>Approval Workflows</h3>
                    <div className="tw:grid tw:mb-[16px] tw:gap-[16px] tw:grid-cols-[1fr_1fr_1fr]">
                        <div>
                            <label className={FIELD_LABEL}>Leave Approvals</label>
                            <select id="pol_leave_app" defaultValue={appSettings['POL_LEAVE_APP'] || '1'} className={FIELD_INPUT}>
                                <option value="1">1-Level (Manager Only)</option>
                                <option value="2">2-Level (Manager + HR)</option>
                            </select>
                        </div>
                        <div>
                            <label className={FIELD_LABEL}>Attendance Regularizations</label>
                            <select className={FIELD_INPUT}>
                                <option>1-Level (Manager Only)</option>
                                <option>1-Level (HR Only)</option>
                            </select>
                        </div>
                        <div>
                            <label className={FIELD_LABEL}>Expense Claim Approvals</label>
                            <select className={FIELD_INPUT}>
                                <option>1-Level (Reporting Manager)</option>
                                <option>2-Level (Manager + Finance)</option>
                            </select>
                        </div>
                    </div>
                    <div className="tw:flex tw:p-[16px] tw:[border:1px_solid_#e2e8f0] tw:rounded-card tw:bg-[#f8fafc] tw:items-center tw:gap-[16px]">
                        <div className="tw:flex-1">
                            <label className={CHECK_LABEL}>
                                <input type="checkbox" defaultChecked className={CHECK_BOX} />
                                Auto-Approve leaves if Manager does not respond in:
                            </label>
                        </div>
                        <div className="tw:flex tw:items-center tw:gap-[8px]">
                            <input type="number" defaultValue="3" className="tw:w-[60px] tw:p-[8px] tw:text-[13px] tw:font-medium tw:text-center tw:outline-none" />
                            <span className="tw:text-[#475569] tw:text-[12px] tw:font-medium">Days</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
