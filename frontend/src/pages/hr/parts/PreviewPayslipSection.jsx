// PreviewPayslipSection of HRModule (shown while "previewPayslip" is set).
// Split out of HRModule.jsx so no single file grows too large. Behaviour is unchanged.
import { Download, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { T } from '../shared';
import { useHRModule } from '../context';

export default function PreviewPayslipSection() {
    const {
        previewPayslip,
        setPreviewPayslip,
    } = useHRModule();

    return (
        <div className="tw:fixed tw:top-0 tw:left-0 tw:right-0 tw:bottom-0 tw:bg-[rgba(15,23,42,0.6)] tw:[backdrop-filter:blur(4px)] tw:z-[9999] tw:flex tw:items-center tw:justify-center tw:[animation:fadeIn_0.2s_ease]">
            <div className="tw:bg-[#fff] tw:rounded-[16px] tw:w-[600px] tw:max-w-[90%] tw:[box-shadow:0_25px_50px_-12px_rgba(0,0,0,0.25)] tw:overflow-hidden tw:flex tw:flex-col tw:max-h-[90vh]">
                <div className="tw:py-[20px] tw:px-[24px] tw:[border-bottom:1px_dashed_#cbd5e1] tw:flex tw:justify-between tw:items-center tw:bg-[#f8fafc]">
                    <div>
                        <h3 className="tw:m-0 tw:text-[20px] tw:font-medium tw:text-[#0f172a]">PAYSLIP</h3>
                        <div className="tw:text-[12px] tw:text-[#64748b] tw:mt-[4px]">September 2026</div>
                    </div>
                    <button onClick={() => setPreviewPayslip(null)} className="tw:[background:none] tw:[border:none] tw:cursor-pointer tw:text-[#64748b]"><X size={24}/></button>
                </div>
                <div className="tw:p-[24px] tw:overflow-y-auto">
                    <div className="tw:flex tw:justify-between tw:mb-[24px]">
                        <div>
                            <div className="tw:text-[16px] tw:font-medium">{previewPayslip.name}</div>
                            <div className="tw:text-[12px] tw:text-[#475569]">{previewPayslip.role} | {previewPayslip.dept}</div>
                            <div className="tw:text-[12px] tw:text-[#475569]">Emp ID: {previewPayslip.id}</div>
                        </div>
                        <div className="tw:text-right">
                            <div className="tw:text-[12px] tw:text-[#475569]">Paid Days: <strong>{previewPayslip.paid}</strong></div>
                            <div className="tw:text-[12px] tw:text-[#475569]">Leaves: <strong>{previewPayslip.leave}</strong></div>
                            <div className="tw:text-[12px] tw:text-[#475569]">LWP: <strong>{previewPayslip.abs}</strong></div>
                        </div>
                    </div>

                    <div className="tw:grid tw:grid-cols-[1fr_1fr] tw:gap-[24px] tw:mb-[24px]">
                        <div>
                            <div className="tw:text-[11px] tw:font-medium tw:text-[#64748b] tw:[border-bottom:1px_solid_#e2e8f0] tw:pb-[6px] tw:mb-[8px]">EARNINGS</div>
                            <div className="tw:flex tw:justify-between tw:text-[13px] tw:mb-[4px]"><span>Basic</span><span>₹{previewPayslip.basic}</span></div>
                            <div className="tw:flex tw:justify-between tw:text-[13px] tw:mb-[4px]"><span>HRA</span><span>₹{previewPayslip.hra}</span></div>
                            <div className="tw:flex tw:justify-between tw:text-[13px] tw:mb-[4px]"><span>Conveyance</span><span>₹{previewPayslip.conv}</span></div>
                            <div className="tw:flex tw:justify-between tw:text-[13px] tw:mb-[4px]"><span>Special Allowance</span><span>₹{previewPayslip.spl}</span></div>
                            <div className="tw:flex tw:justify-between tw:text-[14px] tw:font-medium tw:text-[#16a34a] tw:mt-[12px] tw:[border-top:1px_dashed_#e2e8f0] tw:pt-[8px]"><span>Gross Earnings</span><span>₹{previewPayslip.earn}</span></div>
                        </div>
                        <div>
                            <div className="tw:text-[11px] tw:font-medium tw:text-[#64748b] tw:[border-bottom:1px_solid_#e2e8f0] tw:pb-[6px] tw:mb-[8px]">DEDUCTIONS</div>
                            <div className="tw:flex tw:justify-between tw:text-[13px] tw:mb-[4px]"><span>PF</span><span>₹{previewPayslip.pf}</span></div>
                            <div className="tw:flex tw:justify-between tw:text-[13px] tw:mb-[4px]"><span>ESI</span><span>₹{previewPayslip.esi}</span></div>
                            <div className="tw:flex tw:justify-between tw:text-[13px] tw:mb-[4px]"><span>Prof. Tax</span><span>₹{previewPayslip.pt}</span></div>
                            <div className="tw:flex tw:justify-between tw:text-[13px] tw:mb-[4px]"><span>TDS</span><span>₹{previewPayslip.tds}</span></div>
                            <div className="tw:flex tw:justify-between tw:text-[14px] tw:font-medium tw:text-[#dc2626] tw:mt-[12px] tw:[border-top:1px_dashed_#e2e8f0] tw:pt-[8px]"><span>Total Deductions</span><span>₹{previewPayslip.ded}</span></div>
                        </div>
                    </div>

                    <div className="tw:bg-[#f0fdf4] tw:[border:1px_solid_#bbf7d0] tw:p-[16px] tw:rounded-[8px] tw:flex tw:justify-between tw:items-center">
                        <span className="tw:text-[16px] tw:font-medium tw:text-[#166534]">NET PAYABLE</span>
                        <span className="tw:text-[24px] tw:font-medium tw:text-[#166534]">₹{previewPayslip.net}</span>
                    </div>
                </div>
                <div className="tw:py-[16px] tw:px-[24px] tw:bg-[#f8fafc] tw:[border-top:1px_solid_#e2e8f0] tw:flex tw:justify-end tw:gap-[12px]">
                    <button onClick={() => setPreviewPayslip(null)} className="tw:py-[8px] tw:px-[16px] tw:bg-[#fff] tw:[border:1px_solid_#cbd5e1] tw:rounded-[8px] tw:font-medium tw:text-[#475569] tw:cursor-pointer">Close</button>
                    <button onClick={() => { toast.success('Payslip downloaded!'); setPreviewPayslip(null); }} className="tw:py-[8px] tw:px-[24px] tw:bg-[#2563eb] tw:[border:none] tw:rounded-[8px] tw:font-medium tw:text-[#fff] tw:cursor-pointer tw:flex tw:items-center tw:gap-[6px]">
                        <Download size={16}/> Download PDF
                    </button>
                </div>
            </div>
        </div>
    );
}
