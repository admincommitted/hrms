// "performance" tab of EmployeePortal.
// Split out of EmployeePortal.jsx so no single file grows too large. Behaviour is unchanged.
import { TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';
import { useEmployeePortal } from '../context';

export default function PerformanceTab() {
    const {
    } = useEmployeePortal();

    return (
        <div className="tw:grid tw:grid-cols-[1fr] tw:gap-[20px] tw:[animation:fadeIn_0.3s_ease]">
            <div className="tw:p-[16px] tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:[background:linear-gradient(135deg,#f8fafc_0%,#eff6ff_100%)] tw:border tw:border-solid tw:border-[#bfdbfe]">
                <div className="tw:flex tw:justify-between tw:items-center">
                    <div>
                        <h3 className="tw:mx-0 tw:mt-0 tw:mb-[8px] tw:text-[18px] tw:font-medium tw:text-[#1e40af] tw:flex tw:items-center tw:gap-[8px]"><TrendingUp size={20}/> FY 2026-2027 Mid-Year Appraisal</h3>
                        <div className="tw:text-[12px] tw:text-[#475569] tw:font-medium">Cycle closes on 31st Oct 2026. Please complete your self-rating form.</div>
                    </div>
                    <div>
                        <span className="tw:py-[6px] tw:px-[12px] tw:bg-[#fef08a] tw:text-[#a16207] tw:rounded-[20px] tw:text-[11px] tw:font-medium">Action Required</span>
                    </div>
                </div>
            </div>

            <div className="tw:p-[16px] tw:bg-white tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:border tw:border-solid tw:border-[#e2e8f0]">
                <h3 className="tw:mx-0 tw:mt-0 tw:mb-[24px] tw:text-[13px] tw:font-medium tw:text-[#1e293b] tw:tracking-[0.5px]">Self Assessment Form</h3>

                <div className="tw:flex tw:flex-col tw:gap-[24px]">
                    {/* KRA 1 */}
                    <div>
                        <div className="tw:mb-[8px] tw:flex tw:justify-between">
                            <div className="tw:text-[13px] tw:font-medium tw:text-[#334155]">1. Core Deliverables & Targets</div>
                            <div className="tw:text-[12px] tw:text-[#db2777] tw:font-medium">Weightage: 40%</div>
                        </div>
                        <div className="tw:mb-[12px] tw:text-[11px] tw:text-[#64748b]">Did you meet your quarterly sales/project targets as defined in your KRAs?</div>
                        <textarea className="tw:py-[8px] tw:px-[12px] tw:w-full tw:rounded-[4px] tw:text-[12px] tw:text-[#334155] tw:box-border tw:[outline:none] tw:min-h-[60px] tw:border tw:border-solid tw:border-[#cbd5e1] tw:focus:[border-color:var(--primary-color-start,#3b82f6)]" placeholder="Detail your achievements here..."></textarea>
                        <div className="tw:mt-[12px] tw:flex tw:items-center tw:gap-[12px]">
                            <label>Self Rating (Out of 5):</label>
                            <input type="number" min="1" max="5" step="0.5" className="tw:mb-0 tw:py-[6px] tw:px-[10px] tw:rounded-[4px] tw:text-[12px] tw:text-[#334155] tw:box-border tw:[outline:none] tw:w-[80px] tw:border tw:border-solid tw:border-[#cbd5e1] tw:focus:[border-color:var(--primary-color-start,#3b82f6)]" />
                        </div>
                    </div>

                    <hr className="tw:[border-top:1px_dashed_#e2e8f0] tw:[border-right:none] tw:[border-bottom:none] tw:[border-left:none]" />

                    {/* KRA 2 */}
                    <div>
                        <div className="tw:mb-[8px] tw:flex tw:justify-between">
                            <div className="tw:text-[13px] tw:font-medium tw:text-[#334155]">2. Teamwork & Collaboration</div>
                            <div className="tw:text-[12px] tw:text-[#db2777] tw:font-medium">Weightage: 30%</div>
                        </div>
                        <div className="tw:mb-[12px] tw:text-[11px] tw:text-[#64748b]">How well did you collaborate with cross-functional teams?</div>
                        <textarea className="tw:py-[8px] tw:px-[12px] tw:w-full tw:rounded-[4px] tw:text-[12px] tw:text-[#334155] tw:box-border tw:[outline:none] tw:min-h-[60px] tw:border tw:border-solid tw:border-[#cbd5e1] tw:focus:[border-color:var(--primary-color-start,#3b82f6)]" placeholder="Provide examples of collaboration..."></textarea>
                        <div className="tw:mt-[12px] tw:flex tw:items-center tw:gap-[12px]">
                            <label>Self Rating (Out of 5):</label>
                            <input type="number" min="1" max="5" step="0.5" className="tw:mb-0 tw:py-[6px] tw:px-[10px] tw:rounded-[4px] tw:text-[12px] tw:text-[#334155] tw:box-border tw:[outline:none] tw:w-[80px] tw:border tw:border-solid tw:border-[#cbd5e1] tw:focus:[border-color:var(--primary-color-start,#3b82f6)]" />
                        </div>
                    </div>

                    <div className="tw:mt-[16px] tw:flex tw:justify-end tw:gap-[12px]">
                        <button onClick={() => toast.success('Draft saved successfully!')} className="tw:py-[8px] tw:px-[16px] tw:rounded-[4px] tw:text-[12px] tw:font-medium tw:cursor-pointer tw:flex tw:items-center tw:gap-[6px] tw:bg-white tw:border tw:border-solid tw:border-[#e2e8f0]">Save Draft</button>
                        <button onClick={() => toast.success('Self-appraisal submitted to Manager!')} className="tw:py-[8px] tw:px-[16px] tw:bg-[#db2777] tw:text-white tw:rounded-[4px] tw:text-[12px] tw:font-medium tw:cursor-pointer tw:flex tw:items-center tw:gap-[6px] tw:[border:none]">Submit to Manager</button>
                    </div>
                </div>
            </div>
        </div>
    );
}
