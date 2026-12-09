// "payslip" tab of PayrollSettings.
// Split out of PayrollSettings.jsx so no single file grows too large. Behaviour is unchanged.
import { LayoutTemplate, Palette, Save, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { usePayrollSettings } from '../context';
import PageHeader from '../parts/PageHeader';
import { CARD, FADE_IN } from '../parts/styles';

export default function PayslipTab() {
    const {
        appSettings,
        companyProfile,
        updateSetting,
    } = usePayrollSettings();

    return (
        <div className={FADE_IN}>
            <PageHeader title="Payslip Template" sub="Customize how the PDF payslips look for employees.">
                <button onClick={() => toast.success("Template Saved Successfully!")} className="tw:flex tw:py-[10px] tw:px-[20px] tw:[border:none] tw:rounded-[8px] tw:bg-[#2563eb] tw:text-white tw:text-[13px] tw:font-medium tw:[box-shadow:0_4px_12px_rgba(37,99,235,0.2)] tw:cursor-pointer tw:items-center tw:gap-[8px]">
                    <Save size={18} /> Save Changes
                </button>
            </PageHeader>

            <div className="tw:flex tw:gap-[24px]">
                <div className="tw:flex tw:w-[380px] tw:flex-col tw:gap-[24px]">
                    <div className={CARD}>
                        <h3 className="tw:flex tw:mb-[20px] tw:text-[15px] tw:font-medium tw:items-center tw:gap-[10px]"><LayoutTemplate size={18} color="#2563eb"/> Structure Options</h3>

                        <div className="tw:flex tw:flex-col tw:gap-[16px]">
                            <label className="tw:flex tw:cursor-pointer tw:items-center tw:gap-[12px]"><input type="checkbox" checked={appSettings['PS_SHOW_LOGO'] === '1'} onChange={e => updateSetting('PS_SHOW_LOGO', e.target.checked ? '1' : '0')} className="tw:w-[18px] tw:h-[18px] tw:cursor-pointer" /> Show Company Logo</label>
                            <label className="tw:flex tw:cursor-pointer tw:items-center tw:gap-[12px]"><input type="checkbox" checked={appSettings['PS_SHOW_LEAVE'] === '1'} onChange={e => updateSetting('PS_SHOW_LEAVE', e.target.checked ? '1' : '0')} className="tw:w-[18px] tw:h-[18px] tw:cursor-pointer" /> Show Leave Balance (CL/PL)</label>
                            <label className="tw:flex tw:cursor-pointer tw:items-center tw:gap-[12px]"><input type="checkbox" checked={appSettings['PS_SHOW_YTD'] === '1'} onChange={e => updateSetting('PS_SHOW_YTD', e.target.checked ? '1' : '0')} className="tw:w-[18px] tw:h-[18px] tw:cursor-pointer" /> Show YTD (Year To Date) Totals</label>
                            <label className="tw:flex tw:cursor-pointer tw:items-center tw:gap-[12px]"><input type="checkbox" checked={appSettings['PS_SHOW_PF_ER'] === '1'} onChange={e => updateSetting('PS_SHOW_PF_ER', e.target.checked ? '1' : '0')} checked={appSettings['PS_SHOW_PF_ER'] === '1'} onChange={e => updateSetting('PS_SHOW_PF_ER', e.target.checked ? '1' : '0')} className="tw:w-[18px] tw:h-[18px] tw:cursor-pointer" /> Include Employer PF Contribution</label>
                            <div className="tw:h-[1px] tw:mt-[4px] tw:mb-[4px] tw:bg-[#e2e8f0]"></div>
                            <label className="tw:flex tw:cursor-pointer tw:items-center tw:gap-[12px]"><input type="checkbox" checked={appSettings['PS_SHOW_PAN_UAN'] === '1'} onChange={e => updateSetting('PS_SHOW_PAN_UAN', e.target.checked ? '1' : '0')} className="tw:w-[18px] tw:h-[18px] tw:cursor-pointer" /> Show PAN & UAN Numbers</label>
                            <label className="tw:flex tw:cursor-pointer tw:items-center tw:gap-[12px]"><input type="checkbox" checked={appSettings['PS_SHOW_BANK'] === '1'} onChange={e => updateSetting('PS_SHOW_BANK', e.target.checked ? '1' : '0')} className="tw:w-[18px] tw:h-[18px] tw:cursor-pointer" /> Show Bank Account Details</label>
                            <label className="tw:flex tw:cursor-pointer tw:items-center tw:gap-[12px]"><input type="checkbox" checked={appSettings['PS_SHOW_DOJ'] === '1'} onChange={e => updateSetting('PS_SHOW_DOJ', e.target.checked ? '1' : '0')} className="tw:w-[18px] tw:h-[18px] tw:cursor-pointer" /> Display Date of Joining (DOJ)</label>
                            <div className="tw:h-[1px] tw:mt-[4px] tw:mb-[4px] tw:bg-[#e2e8f0]"></div>
                            <label className="tw:flex tw:cursor-pointer tw:items-center tw:gap-[12px]"><input type="checkbox" checked={appSettings['PS_SHOW_SIGN'] === '1'} onChange={e => updateSetting('PS_SHOW_SIGN', e.target.checked ? '1' : '0')} className="tw:w-[18px] tw:h-[18px] tw:cursor-pointer" /> Enable Authorized Signature</label>
                        </div>
                    </div>

                    <div className={CARD}>
                        <h3 className="tw:flex tw:mb-[20px] tw:text-[15px] tw:font-medium tw:items-center tw:gap-[10px]"><Palette size={18} color="#ec4899"/> Theme Colors</h3>
                        <div className="tw:flex tw:gap-[12px]">
                            {['#3b82f6', '#2563eb', '#8b5cf6', '#ec4899', '#f97316', '#10b981', '#0f172a'].map((c, i) => (
                                <div key={i} style={{ background: c }} className={`tw:w-[32px] tw:h-[32px] tw:rounded-[50%] tw:cursor-pointer tw:[outline-offset:-4px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.1)] ${i === 0 ? 'tw:[border:2px_solid_#000] tw:[outline:2px_solid_#fff]' : 'tw:[border:none] tw:[outline:none]'}`}></div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="tw:flex tw:min-h-[600px] tw:p-[32px] tw:rounded-card tw:bg-[#cbd5e1] tw:[background-image:radial-gradient(#94a3b8_1px,transparent_1px)] tw:[background-size:20px_20px] tw:flex-1 tw:justify-center">
                    <div className="tw:w-full tw:max-w-[600px] tw:p-[32px] tw:rounded-card tw:bg-white tw:[box-shadow:0_25px_50px_-12px_rgba(0,0,0,0.25)]">
                        <div className="tw:flex tw:mb-[24px] tw:pt-0 tw:pb-[24px] tw:px-0 tw:[border-bottom:3px_solid_#3b82f6] tw:justify-between">
                            <div>
                                <div className="tw:text-[#0f172a] tw:text-[20px] tw:font-medium">{companyProfile.name}</div>
                                <div className="tw:max-w-[350px] tw:mt-[6px] tw:text-[#64748b] tw:text-[12px] tw:font-medium">{companyProfile.address}</div>
                                <div className="tw:mt-[12px] tw:text-[#1e293b] tw:font-medium">PAYSLIP FOR SEPTEMBER 2026</div>
                            </div>
                            <div className="tw:flex tw:w-[80px] tw:h-[80px] tw:[border:2px_dashed_#cbd5e1] tw:rounded-card tw:bg-[#f8fafc] tw:text-[#94a3b8] tw:overflow-hidden tw:flex-col tw:items-center tw:justify-center tw:gap-[4px]">
                                {companyProfile.logo ? (
                                    <img src={companyProfile.logo} alt="Logo" className="tw:max-w-full tw:max-h-full tw:object-contain" />
                                ) : (
                                    <>
                                        <Upload size={20}/>
                                        <span className="tw:text-[11px] tw:font-medium">LOGO</span>
                                    </>
                                )}
                            </div>
                        </div>

                        <div className="tw:grid tw:mb-[24px] tw:p-[16px] tw:[border:1px_solid_#e2e8f0] tw:rounded-card tw:bg-[#f8fafc] tw:gap-[16px] tw:grid-cols-[1fr_1fr]">
                            <div>
                                <div className="tw:flex tw:mb-[6px] tw:text-[12px] tw:justify-between"><span className="tw:text-[#64748b] tw:font-medium">Employee Name:</span><span className="tw:text-[#0f172a] tw:font-medium">Amit Sharma</span></div>
                                <div className="tw:flex tw:mb-[6px] tw:text-[12px] tw:justify-between"><span className="tw:text-[#64748b] tw:font-medium">Employee ID:</span><span className="tw:text-[#0f172a] tw:font-medium">EMP-1024</span></div>
                                <div className="tw:flex tw:mb-[6px] tw:text-[12px] tw:justify-between"><span className="tw:text-[#64748b] tw:font-medium">Designation:</span><span className="tw:text-[#0f172a] tw:font-medium">Senior Developer</span></div>
                                <div className="tw:flex tw:mb-[6px] tw:text-[12px] tw:justify-between"><span className="tw:text-[#64748b] tw:font-medium">Date of Joining:</span><span className="tw:text-[#0f172a] tw:font-medium">01 Apr 2023</span></div>
                            </div>
                            <div>
                                <div className="tw:flex tw:mb-[6px] tw:text-[12px] tw:justify-between"><span className="tw:text-[#64748b] tw:font-medium">PAN Number:</span><span className="tw:text-[#0f172a] tw:font-medium">ABCD1234E</span></div>
                                <div className="tw:flex tw:mb-[6px] tw:text-[12px] tw:justify-between"><span className="tw:text-[#64748b] tw:font-medium">UAN Number:</span><span className="tw:text-[#0f172a] tw:font-medium">10092837465</span></div>
                                <div className="tw:flex tw:mb-[6px] tw:text-[12px] tw:justify-between"><span className="tw:text-[#64748b] tw:font-medium">Bank A/c:</span><span className="tw:text-[#0f172a] tw:font-medium">XXXX-XXXX-8991</span></div>
                                <div className="tw:flex tw:mb-[6px] tw:text-[12px] tw:justify-between"><span className="tw:text-[#64748b] tw:font-medium">Paid Days / LWP:</span><span className="tw:text-[#0f172a] tw:font-medium">30 / 0</span></div>
                            </div>
                        </div>

                        <div className="tw:flex tw:mb-[24px] tw:gap-[20px]">
                            <div className="tw:[border:1px_solid_#e2e8f0] tw:rounded-card tw:overflow-hidden tw:flex-1">
                                <div className="tw:py-[10px] tw:px-[16px] tw:[border-bottom:1px_solid_#e2e8f0] tw:bg-[#f1f5f9] tw:text-[#475569] tw:text-[12px] tw:font-medium">EARNINGS</div>
                                <div className="tw:flex tw:p-[16px] tw:flex-col tw:gap-[12px]">
                                    <div className="tw:flex tw:justify-between"><span className="tw:text-[#334155] tw:font-medium">Basic Salary</span><span className="tw:font-medium">₹45,000</span></div>
                                    <div className="tw:flex tw:justify-between"><span className="tw:text-[#334155] tw:font-medium">HRA</span><span className="tw:font-medium">₹22,500</span></div>
                                    <div className="tw:flex tw:justify-between"><span className="tw:text-[#334155] tw:font-medium">Special Allowance</span><span className="tw:font-medium">₹26,000</span></div>
                                </div>
                                <div className="tw:flex tw:mt-[40px] tw:py-[12px] tw:px-[16px] tw:[border-top:1px_solid_#e2e8f0] tw:bg-[#f8fafc] tw:text-[#16a34a] tw:font-medium tw:justify-between"><span>Gross Earnings</span><span>₹93,500</span></div>
                            </div>
                            <div className="tw:[border:1px_solid_#e2e8f0] tw:rounded-card tw:overflow-hidden tw:flex-1">
                                <div className="tw:py-[10px] tw:px-[16px] tw:[border-bottom:1px_solid_#e2e8f0] tw:bg-[#f1f5f9] tw:text-[#475569] tw:text-[12px] tw:font-medium">DEDUCTIONS</div>
                                <div className="tw:flex tw:p-[16px] tw:flex-col tw:gap-[12px]">
                                    <div className="tw:flex tw:justify-between"><span className="tw:text-[#334155] tw:font-medium">Provident Fund (PF)</span><span className="tw:font-medium">₹1,800</span></div>
                                    <div className="tw:flex tw:justify-between"><span className="tw:text-[#334155] tw:font-medium">Professional Tax</span><span className="tw:font-medium">₹200</span></div>
                                </div>
                                <div className="tw:flex tw:py-[12px] tw:px-[16px] tw:[border-top:1px_solid_#e2e8f0] tw:bg-[#f8fafc] tw:text-[#dc2626] tw:font-medium tw:justify-between"><span>Total Deductions</span><span>₹2,000</span></div>
                            </div>
                        </div>

                        <div className="tw:flex tw:mb-[24px] tw:p-[20px] tw:[border:1px_solid_#bbf7d0] tw:rounded-card tw:bg-[#f0fdf4] tw:items-center tw:justify-between">
                            <span className="tw:text-[#166534] tw:text-[16px] tw:font-medium">NET PAYABLE AMOUNT</span>
                            <span className="tw:text-[#166534] tw:text-[24px] tw:font-medium">₹91,500</span>
                        </div>

                        <div className="tw:flex tw:mt-[40px] tw:items-end tw:justify-between">
                            <div className="tw:text-[#64748b] tw:text-[12px] tw:italic">* This is a computer generated document and does not require a physical signature.</div>
                            <div className="tw:text-center">
                                <div className="tw:w-[120px] tw:h-[40px] tw:mb-[8px] tw:[border-bottom:1px_solid_#cbd5e1] tw:[background-image:url('data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20viewBox=%270%200%20100%2030%27%3E%3Cpath%20d=%27M10,25%20Q15,5%2025,15%20T40,20%20T50,10%20T65,25%20T80,10%20T90,20%27%20fill=%27none%27%20stroke=%27%230f172a%27%20stroke-width=%272%27/%3E%3C/svg%3E')] tw:[background-size:contain] tw:[background-position:50%_50%] tw:[background-repeat:no-repeat]"></div>
                                <div className="tw:text-[#0f172a] tw:text-[12px] tw:font-medium">Authorized Signatory</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
