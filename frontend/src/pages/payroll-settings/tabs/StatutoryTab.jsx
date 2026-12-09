// "statutory" tab of PayrollSettings.
// Split out of PayrollSettings.jsx so no single file grows too large. Behaviour is unchanged.
import toast from 'react-hot-toast';
import { usePayrollSettings } from '../context';
import PageHeader from '../parts/PageHeader';
import { CARD, CARD_TITLE, CHECK_BOX, CHECK_LABEL, FADE_IN, FIELD_INPUT, FIELD_LABEL } from '../parts/styles';

export default function StatutoryTab() {
    const {
        appSettings,
        updateSetting,
    } = usePayrollSettings();

    return (
        <div className={FADE_IN}>
            <PageHeader title="Statutory Configuration" sub="Manage EPF rules, ESI ceilings, LWF cycles, and Tax details.">
                <button onClick={() => {
                    updateSetting('STAT_PF_NO', document.getElementById('stat_pf_no').value);
                    updateSetting('STAT_ESI_NO', document.getElementById('stat_esi_no').value);
                    updateSetting('STAT_TAN', document.getElementById('stat_tan').value);
                    updateSetting('STAT_PAN', document.getElementById('stat_pan').value);
                    toast.success('Statutory configuration saved!');
                }} className="tw:py-[10px] tw:px-[20px] tw:[border:none] tw:rounded-[8px] tw:bg-[#2563eb] tw:text-white tw:text-[13px] tw:font-medium tw:[box-shadow:0_4px_12px_rgba(37,99,235,0.2)] tw:cursor-pointer">
                    Save Statutory Info
                </button>
            </PageHeader>

            <div className="tw:grid tw:gap-[20px] tw:grid-cols-[1fr_1fr]">
                <div className={CARD}>
        <h3 className={CARD_TITLE}>Advanced Provident Fund (EPF) Rules</h3>

        <div className="tw:grid tw:mb-[16px] tw:gap-[16px] tw:grid-cols-[1fr_1fr]">
        <div>
        <label className={FIELD_LABEL}>PF Registration Number</label>
        <input id="stat_pf_no" type="text" defaultValue={appSettings['STAT_PF_NO'] || ''} placeholder="DL/CPM/1234567/000" className={FIELD_INPUT} />
        </div>
        <div>
        <label className={FIELD_LABEL}>Standard EPF Rate</label>
        <select className={FIELD_INPUT}>
        <option>12% (Standard for most Companies)</option>
        <option>10% (Specific Entities / Sick units)</option>
        </select>
        </div>
        </div>

        <div className="tw:grid tw:mb-[16px] tw:gap-[16px] tw:grid-cols-[1fr_1fr_1fr]">
        <div>
        <label className={FIELD_LABEL}>Statutory Wage Ceiling</label>
        <input type="number" defaultValue="15000" className={FIELD_INPUT} />
        </div>
        <div>
        <label className={FIELD_LABEL}>Employee PF Deduction</label>
        <select className={FIELD_INPUT}>
        <option>Restrict to Wage Ceiling (?1,800)</option>
        <option>Calculate on actual Basic Pay</option>
        </select>
        </div>
        <div>
        <label className={FIELD_LABEL}>Employer PF Contribution</label>
        <select className={FIELD_INPUT}>
        <option>Restrict to Wage Ceiling (?1,800)</option>
        <option>Match Employee PF Amount</option>
        </select>
        </div>
        </div>

        <div className="tw:flex tw:p-[12px] tw:[border:1px_solid_#e2e8f0] tw:rounded-card tw:bg-[#f8fafc] tw:flex-col tw:gap-[10px]">
        <label className={CHECK_LABEL}>
        <input type="checkbox" defaultChecked className={CHECK_BOX} />
        Allow Voluntary Provident Fund (VPF) for Employees
        </label>
        <div className="tw:h-[1px] tw:mt-[4px] tw:mb-[4px] tw:bg-[#e2e8f0]"></div>
        <label className={CHECK_LABEL}>
        <input type="checkbox" defaultChecked className={CHECK_BOX} />
        Include Employer's PF Contribution in CTC
        </label>
        <label className={CHECK_LABEL}>
        <input type="checkbox" defaultChecked className={CHECK_BOX} />
        Include EDLI (0.5%) & Admin Charges (0.5%) in CTC
        </label>
        </div>
        </div><div className={CARD}>
                    <h3 className={CARD_TITLE}>ESI & Labour Welfare Fund (LWF)</h3>
                    <div className="tw:grid tw:mb-[16px] tw:gap-[16px] tw:grid-cols-[1fr_1fr]">
                        <div>
                            <label className={FIELD_LABEL}>ESI Registration Number</label>
                            <input id="stat_esi_no" type="text" defaultValue={appSettings['STAT_ESI_NO'] || ''} placeholder="e.g. 11000123450001001" className={FIELD_INPUT} />
                        </div>
                        <div>
                            <label className={FIELD_LABEL}>LWF Deduction Cycle</label>
                            <select className={FIELD_INPUT}>
                                <option>Half-Yearly (June & Dec)</option>
                                <option>Monthly</option>
                                <option>Not Applicable</option>
                            </select>
                        </div>
                    </div>
                    <div className="tw:p-[12px] tw:[border:1px_solid_#e2e8f0] tw:rounded-card tw:bg-[#f8fafc]">
                        <label className={CHECK_LABEL}><input type="checkbox" defaultChecked className={CHECK_BOX} />Include Employer's ESI (3.25%) in CTC</label><label className={CHECK_LABEL}><input type="checkbox" defaultChecked className={CHECK_BOX} />Apply ESIC Cycle Rule (Check limit in April & October only)</label>
                    </div>
                </div>

                <div className="tw:p-[24px] tw:border tw:border-solid tw:border-line tw:rounded-card tw:bg-white tw:[box-shadow:0_4px_6px_-1px_rgba(0,0,0,0.05)] tw:col-[1/-1]">
                    <h3 className={CARD_TITLE}>Tax Registration & Authorized Signatory</h3>
                    <div className="tw:grid tw:gap-[16px] tw:grid-cols-[repeat(4,1fr)]">
                        <div>
                            <label className={FIELD_LABEL}>PAN Number</label>
                            <input id="stat_pan" type="text" defaultValue={appSettings['STAT_PAN'] || ''} placeholder="ABCDE1234F" className={FIELD_INPUT} />
                        </div>
                        <div>
                            <label className={FIELD_LABEL}>TAN Number</label>
                            <input id="stat_tan" type="text" defaultValue={appSettings['STAT_TAN'] || ''} placeholder="DELC12345F" className={FIELD_INPUT} />
                        </div>
                        <div>
                            <label className={FIELD_LABEL}>Authorized Signatory Name</label>
                            <input type="text" placeholder="e.g. Ramesh Kumar" className={FIELD_INPUT} />
                        </div>
                        <div>
                            <label className={FIELD_LABEL}>Signatory Designation</label>
                            <input type="text" placeholder="e.g. Director" className={FIELD_INPUT} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
