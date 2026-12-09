// AppraisalModal of HRModule (shown while "appraisalModal" is set).
// Split out of HRModule.jsx so no single file grows too large. Behaviour is unchanged.
import { CheckCircle, Star, TrendingUp, X } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useHRModule } from '../context';

export default function AppraisalModal() {
    const {
        appraisalModal,
        avgPerf,
        bottomPerf,
        employees,
        fetchAppraisals,
        setAppraisalModal,
        topPerf,
    } = useHRModule();

    return (
        <div className="tw:fixed tw:top-0 tw:left-0 tw:w-[100vw] tw:h-[100vh] tw:bg-[rgba(15,23,42,0.6)] tw:z-[99999] tw:flex tw:items-stretch tw:justify-end tw:p-0">

            {/* BELL CURVE MODAL */}
            {appraisalModal.type === 'bellCurve' && (
                <div className="tw:w-[500px] tw:bg-[#fff] tw:rounded-none tw:flex tw:flex-col tw:overflow-hidden tw:[box-shadow:0_25px_50px_-12px_rgba(0,0,0,0.5)] tw:[animation:slideInRight_0.3s_forwards]">
                    <div className="tw:py-[20px] tw:px-[24px] tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0] tw:flex tw:justify-between tw:items-center">
                        <h2 className="tw:m-0 tw:text-[16px] tw:font-medium tw:text-[#0f172a] tw:flex tw:items-center tw:gap-[8px]"><TrendingUp size={18} color="#2563eb"/> Generate Bell Curve</h2>
                        <button onClick={() => setAppraisalModal(null)} className="tw:bg-transparent tw:[border:none] tw:cursor-pointer tw:text-[#64748b]"><X size={20} /></button>
                    </div>
                    <div className="tw:p-[24px] tw:flex-1 tw:overflow-y-auto">
                        <div className="tw:text-[13px] tw:text-[#475569] tw:mb-[20px] tw:leading-[1.5]">The system will analyze current ratings (Self & Manager) across all departments and automatically suggest forced rankings based on the standard 20-70-10 distribution model.</div>

                        <div className="tw:flex tw:gap-[16px] tw:mb-[24px]">
                            <div className="tw:flex-1 tw:p-[16px] tw:bg-[#f0fdf4] tw:[border:1px_solid_#bbf7d0] tw:rounded-[8px] tw:text-center">
                                <div className="tw:text-[12px] tw:font-medium tw:text-[#166534] tw:mb-[4px]">Top Performers (20%)</div>
                                <div className="tw:text-[24px] tw:font-medium tw:text-[#15803d]">{topPerf} <span className="tw:text-[12px] tw:font-medium">Emp</span></div>
                            </div>
                            <div className="tw:flex-1 tw:p-[16px] tw:bg-[#fffbeb] tw:[border:1px_solid_#fde68a] tw:rounded-[8px] tw:text-center">
                                <div className="tw:text-[12px] tw:font-medium tw:text-[#b45309] tw:mb-[4px]">Average (70%)</div>
                                <div className="tw:text-[24px] tw:font-medium tw:text-[#92400e]">{avgPerf} <span className="tw:text-[12px] tw:font-medium">Emp</span></div>
                            </div>
                            <div className="tw:flex-1 tw:p-[16px] tw:bg-[#fef2f2] tw:[border:1px_solid_#fecaca] tw:rounded-[8px] tw:text-center">
                                <div className="tw:text-[12px] tw:font-medium tw:text-[#991b1b] tw:mb-[4px]">Bottom (10%)</div>
                                <div className="tw:text-[24px] tw:font-medium tw:text-[#7f1d1d]">{bottomPerf} <span className="tw:text-[12px] tw:font-medium">Emp</span></div>
                            </div>
                        </div>
                        <label className="tw:flex tw:items-center tw:gap-[10px]">
                            <input type="checkbox" defaultChecked className="tw:w-[16px] tw:h-[16px]" /> Auto-adjust increments based on this curve
                        </label>
                    </div>
                    <div className="tw:py-[16px] tw:px-[24px] tw:bg-[#f8fafc] tw:[border-top:1px_solid_#e2e8f0] tw:flex tw:justify-end tw:gap-[12px]">
                        <button onClick={() => setAppraisalModal(null)} className="tw:py-[8px] tw:px-[16px] tw:bg-[#fff] tw:[border:1px_solid_#cbd5e1] tw:rounded-[8px] tw:font-medium tw:text-[#475569] tw:cursor-pointer">Cancel</button>
                        <button onClick={() => { 
                            const tid = toast.loading('Calculating Curve Distribution...');
                            setTimeout(() => { toast.success('Bell Curve Generated Successfully!', { id: tid }); setAppraisalModal(null); }, 2000);
                        }} className="tw:py-[8px] tw:px-[24px] tw:bg-[#2563eb] tw:text-[#fff] tw:[border:none] tw:rounded-[8px] tw:font-medium tw:cursor-pointer">Generate Curve</button>
                    </div>
                </div>
            )}

            {/* PUBLISH LETTERS MODAL */}
            {appraisalModal.type === 'publish' && (
                <div className="tw:w-[500px] tw:bg-[#fff] tw:rounded-none tw:flex tw:flex-col tw:overflow-hidden tw:[box-shadow:0_25px_50px_-12px_rgba(0,0,0,0.5)] tw:[animation:slideInRight_0.3s_forwards]">
                    <div className="tw:py-[20px] tw:px-[24px] tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0] tw:flex tw:justify-between tw:items-center">
                        <h2 className="tw:m-0 tw:text-[16px] tw:font-medium tw:text-[#0f172a] tw:flex tw:items-center tw:gap-[8px]"><CheckCircle size={18} color="#16a34a"/> Publish Appraisal Letters</h2>
                        <button onClick={() => setAppraisalModal(null)} className="tw:bg-transparent tw:[border:none] tw:cursor-pointer tw:text-[#64748b]"><X size={20} /></button>
                    </div>
                    <div className="tw:p-[24px] tw:flex-1 tw:overflow-y-auto">
                        <div className="tw:p-[16px] tw:bg-[#eff6ff] tw:rounded-[8px] tw:[border:1px_solid_#bfdbfe] tw:mb-[20px] tw:text-[#2563eb] tw:text-[13px] tw:font-medium">
                            You are about to publish Increment & Promotion letters for <strong>{employees.filter(e => e.status === 'Active').length} employees</strong> who have completed the appraisal workflow.
                        </div>
                        <div className="tw:flex tw:flex-col tw:gap-[12px]">
                            <label className="tw:flex tw:items-center tw:gap-[10px]">
                                <input type="checkbox" defaultChecked className="tw:w-[16px] tw:h-[16px]" /> Send email notifications to employees
                            </label>
                            <label className="tw:flex tw:items-center tw:gap-[10px]">
                                <input type="checkbox" defaultChecked className="tw:w-[16px] tw:h-[16px]" /> Update Salary Components in Payroll automatically
                            </label>
                            <label className="tw:flex tw:items-center tw:gap-[10px]">
                                <input type="checkbox" className="tw:w-[16px] tw:h-[16px]" /> CC Reporting Managers
                            </label>
                        </div>
                    </div>
                    <div className="tw:py-[16px] tw:px-[24px] tw:bg-[#f8fafc] tw:[border-top:1px_solid_#e2e8f0] tw:flex tw:justify-end tw:gap-[12px]">
                        <button onClick={() => setAppraisalModal(null)} className="tw:py-[8px] tw:px-[16px] tw:bg-[#fff] tw:[border:1px_solid_#cbd5e1] tw:rounded-[8px] tw:font-medium tw:text-[#475569] tw:cursor-pointer">Cancel</button>
                        <button onClick={() => { 
                            const tid = toast.loading('Publishing letters & updating salaries in database...');
        fetch('/api/hr/appraisals/publish', {
        method: 'POST',
        headers: { 'Authorization': 'Bearer '+localStorage.getItem('token') }
        })
        .then(res => res.json())
        .then(data => {
        toast.success(data.msg || 'Letters published and salaries updated successfully!', { id: tid });
        setAppraisalModal(null);
        fetchAppraisals(); // refresh list
        })
        .catch(err => {
        toast.error('Failed to publish appraisals', { id: tid });
        });
                        }} className="tw:py-[8px] tw:px-[24px] tw:bg-[#16a34a] tw:text-[#fff] tw:[border:none] tw:rounded-[8px] tw:font-medium tw:cursor-pointer tw:flex tw:items-center tw:gap-[6px]"><CheckCircle size={16}/> Confirm Publish</button>
                    </div>
                </div>
            )}

            {/* VIEW FORM MODAL */}
            {appraisalModal?.type === 'view' && appraisalModal.data && (
                <div className="tw:w-[600px] tw:h-full tw:bg-[#fff] tw:flex tw:flex-col tw:overflow-hidden tw:[box-shadow:-5px_0_25px_rgba(0,0,0,0.2)] tw:[animation:slideInRight_0.3s_forwards]">
                    <div className="tw:py-[20px] tw:px-[24px] tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0] tw:flex tw:justify-between tw:items-center">
                        <div>
                            <h2 className="tw:m-0 tw:text-[18px] tw:font-medium tw:text-[#0f172a]">{appraisalModal.data.emp} - Appraisal Form</h2>
                            <div className="tw:text-[13px] tw:text-[#64748b] tw:font-medium tw:mt-[4px]">{appraisalModal.data.dept} | FY 2026-2027 Mid-Year</div>
                        </div>
                        <div className="tw:flex tw:items-center tw:gap-[16px]">
                            <span className="tw:text-[11px] tw:font-medium tw:py-[4px] tw:px-[10px] tw:rounded-[12px]" style={{ border: `1px solid ${appraisalModal.data.statusColor}40`, color: appraisalModal.data.statusColor }}>{appraisalModal.data.status}</span>
                            <button onClick={() => setAppraisalModal(null)} className="tw:[background:none] tw:[border:none] tw:cursor-pointer tw:text-[#64748b] tw:flex"><X size={20} /></button>
                        </div>
                    </div>
                    <div className="tw:p-[24px] tw:flex-1 tw:overflow-y-auto">
                        <div className="tw:flex tw:gap-[24px] tw:mb-[24px]">
                            <div className="tw:flex-1 tw:p-[16px] tw:bg-[#fefce8] tw:[border:1px_solid_#fef08a] tw:rounded-[8px]">
                                <div className="tw:text-[12px] tw:font-medium tw:text-[#a16207] tw:mb-[8px]">Self Rating</div>
                                <div className="tw:text-[32px] tw:font-medium tw:text-[#854d0e] tw:flex tw:items-center tw:gap-[8px]">
                                    {appraisalModal.data.self} <Star size={24} fill="#eab308" color="#eab308"/>
                                </div>
                            </div>
                            <div className="tw:flex-1 tw:p-[16px] tw:bg-[#f0fdf4] tw:[border:1px_solid_#bbf7d0] tw:rounded-[8px]">
                                <div className="tw:text-[12px] tw:font-medium tw:text-[#166534] tw:mb-[8px]">Manager Rating</div>
                                <div className="tw:text-[32px] tw:font-medium tw:text-[#15803d] tw:flex tw:items-center tw:gap-[8px]">
                                    {appraisalModal.data.mgr} {appraisalModal.data.mgr !== '-' && <Star size={24} fill="#22c55e" color="#22c55e"/>}
                                </div>
                            </div>
                        </div>

                        <div className="tw:mb-[24px]">
                            <h3 className="tw:text-[14px] tw:font-medium tw:text-[#0f172a] tw:mb-[12px] tw:[border-bottom:1px_solid_#e2e8f0] tw:pb-[8px]">Self Appraisal Comments</h3>
                            <div className="tw:text-[13px] tw:text-[#475569] tw:leading-[1.6] tw:bg-[#f8fafc] tw:p-[16px] tw:rounded-[8px] tw:[border:1px_solid_#e2e8f0]">
                                Completed all assigned Q1 and Q2 targets successfully. Led the migration project which resulted in 20% faster loading times. Looking forward to taking on more architectural responsibilities in the upcoming cycle.
                            </div>
                        </div>

                        <div className="tw:mb-[24px]">
                            <h3 className="tw:text-[14px] tw:font-medium tw:text-[#0f172a] tw:mb-[12px] tw:[border-bottom:1px_solid_#e2e8f0] tw:pb-[8px]">Manager Comments & Recommendation</h3>
                            <div className="tw:text-[13px] tw:text-[#475569] tw:leading-[1.6] tw:bg-[#f8fafc] tw:p-[16px] tw:rounded-[8px] tw:[border:1px_solid_#e2e8f0]">
                                {appraisalModal.data.mgr !== '-' ? `Excellent performance throughout the half-year. Solid technical skills and good team collaboration. Recommended increment: ${appraisalModal.data.inc}.` : 'Manager review is pending.'}
                            </div>
                        </div>
                    </div>
                    <div className="tw:py-[16px] tw:px-[24px] tw:bg-[#f8fafc] tw:[border-top:1px_solid_#e2e8f0] tw:flex tw:justify-end tw:gap-[12px]">
                        <button onClick={() => setAppraisalModal(null)} className="tw:py-[8px] tw:px-[24px] tw:bg-[#fff] tw:[border:1px_solid_#cbd5e1] tw:rounded-[8px] tw:font-medium tw:text-[#475569] tw:cursor-pointer">Close</button>
                        {appraisalModal.data.status !== 'HR APPROVED' && appraisalModal.data.status !== 'PUBLISHED' && (
                            <button onClick={() => { 
                                axios.put('/api/hr/appraisals/' + appraisalModal.data.appraisal_id, { status: 'HR APPROVED' }, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
                                    .then(() => {
                                        toast.success('Appraisal Approved!');
                                        fetchAppraisals();
                                        setAppraisalModal(null);
                                    })
                                    .catch(e => toast.error('Error approving appraisal'));
                            }} className="tw:py-[8px] tw:px-[24px] tw:bg-[#2563eb] tw:text-[#fff] tw:[border:none] tw:rounded-[8px] tw:font-medium tw:cursor-pointer">Approve as HR</button>
                        )}
                    </div>
                </div>
            )}

        </div>
    );
}
