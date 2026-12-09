// "recruitment" tab of HRModule.
// Split out of HRModule.jsx so no single file grows too large. Behaviour is unchanged.
import { Calendar, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { Card, T } from '../shared';
import { useHRModule } from '../context';

export default function RecruitmentTab() {
    const {
        candidates,
        setCandidateModal,
        setShowJobPostModal,
    } = useHRModule();

    return (
        <div className="tw:flex tw:flex-col tw:gap-[20px] tw:[animation:fadeIn_0.3s_ease]">
            <div className="tw:flex tw:justify-between tw:items-center tw:bg-[#fff] tw:py-[16px] tw:px-[24px] tw:rounded-card tw:[box-shadow:0_1px_3px_rgba(0,0,0,0.05)] tw:[border:1px_solid_var(--fl-line)]">
                <div>
                    <h2 className="tw:m-0 tw:text-[18px] tw:font-medium tw:text-[#101828]">Active Requisitions</h2>
                    <div className="tw:text-[12px] tw:text-[#667085] tw:mt-[4px]">4 Open Positions • 32 Total Candidates</div>
                </div>
                <div className="tw:flex tw:gap-[12px]">
                    <button onClick={() => toast("Opening Archives...")} className="tw:py-[8px] tw:px-[16px] tw:bg-[#f1f5f9] tw:text-[#101828] tw:[border:none] tw:rounded-[8px] tw:text-[13px] tw:font-medium tw:cursor-pointer">View Archives</button>
                    <button onClick={() => setShowJobPostModal(true)} className="tw:py-[8px] tw:px-[16px] tw:bg-[#2563eb] tw:text-[#fff] tw:[border:none] tw:rounded-[8px] tw:text-[13px] tw:font-medium tw:cursor-pointer tw:flex tw:items-center tw:gap-[6px]"><Plus size={16}/> New Job Post</button>
                </div>
            </div>

            <div className="tw:grid tw:grid-cols-[repeat(4,_1fr)] tw:gap-[16px] tw:overflow-x-auto tw:pb-[12px]">
                {/* APPLIED COLUMN */}
                <div className="tw:bg-[#f8fafc] tw:rounded-card tw:p-[16px] tw:min-h-[500px] tw:[border:1px_solid_#e2e8f0]">
                    <div className="tw:flex tw:justify-between tw:items-center tw:mb-[16px]">
                        <div className="tw:text-[13px] tw:font-medium tw:text-[#475569] tw:tracking-normal">Applied</div>
                        <div className="tw:bg-[#e2e8f0] tw:text-[#475569] tw:text-[12px] tw:font-medium tw:py-[2px] tw:px-[8px] tw:rounded-card">12</div>
                    </div>
                    {[
                        { name: 'Karan Sharma', role: 'Frontend Dev', exp: '2 Yrs', src: 'LinkedIn' },
                        { name: 'Neha Gupta', role: 'Sales Exec', exp: 'Fresh', src: 'Website' }
                    ].map((cand, i) => (
                        <Card key={i} className="tw:bg-[#ffffff] tw:[border:1px_solid_var(--fl-line)] tw:rounded-[16px] tw:[box-shadow:0_1px_2px_rgba(0,0,0,0.02)] tw:overflow-hidden tw:p-[12px] tw:mb-[12px] tw:cursor-grab">
                            <div className="tw:text-[14px] tw:font-medium tw:text-[#101828] tw:mb-[4px]">{cand.name}</div>
                            <div className="tw:text-[12px] tw:text-[#344054] tw:mb-[12px]">{cand.role} • {cand.exp}</div>
                            <div className="tw:flex tw:justify-between tw:items-center tw:[border-top:1px_dashed_#cbd5e1] tw:pt-[8px]">
                                <span className="tw:text-[11px] tw:text-[#667085] tw:font-medium">Src: {cand.src}</span>
                                <button onClick={() => setCandidateModal({ name: 'Candidate', action: 'Review', stage: 'Applied' })} className="tw:text-[12px] tw:bg-[#f1f5f9] tw:[border:none] tw:py-[4px] tw:px-[8px] tw:rounded-[4px] tw:text-[#2563eb] tw:font-medium tw:cursor-pointer">Review</button>
                            </div>
                        </Card>
                    ))}
                </div>

                {/* SCREENING COLUMN */}
                <div className="tw:bg-[#fefce8] tw:rounded-card tw:p-[16px] tw:min-h-[500px] tw:[border:1px_solid_#fef08a]">
                    <div className="tw:flex tw:justify-between tw:items-center tw:mb-[16px]">
                        <div className="tw:text-[13px] tw:font-medium tw:text-[#a16207] tw:tracking-normal">Screening</div>
                        <div className="tw:bg-[#fef08a] tw:text-[#a16207] tw:text-[12px] tw:font-medium tw:py-[2px] tw:px-[8px] tw:rounded-card">{candidates.filter(c => c.stage === 'Screening').length}</div>
                    </div>
                    {candidates.filter(c => c.stage === 'Screening').length === 0 ? (
                        <div className="tw:p-[20px] tw:text-center tw:text-[#94a3b8] tw:text-[12px]">No candidates yet</div>
                    ) : candidates.filter(c => c.stage === 'Screening').map((cand, i) => (
                        <Card key={i} className="tw:bg-[#ffffff] tw:[border:1px_solid_var(--fl-line)] tw:rounded-[16px] tw:[box-shadow:0_1px_2px_rgba(0,0,0,0.02)] tw:overflow-hidden tw:p-[12px] tw:mb-[12px] tw:cursor-grab">
                            <div className="tw:text-[14px] tw:font-medium tw:text-[#101828] tw:mb-[4px]">{cand.name}</div>
                            <div className="tw:text-[12px] tw:text-[#344054] tw:mb-[12px]">{cand.role} • {cand.exp}</div>
                            <div className="tw:flex tw:justify-between tw:items-center tw:[border-top:1px_dashed_#fde047] tw:pt-[8px]">
                                <span className="tw:text-[11px] tw:text-[#ca8a04] tw:font-medium">Test Sent</span>
                                <button onClick={() => setCandidateModal({ name: cand.name, action: 'Details', stage: 'Screening' })} className="tw:text-[12px] tw:bg-[#fef08a] tw:[border:none] tw:py-[4px] tw:px-[8px] tw:rounded-[4px] tw:text-[#854d0e] tw:font-medium tw:cursor-pointer">Details</button>
                            </div>
                        </Card>
                    ))}
                </div>

                {/* INTERVIEWING COLUMN */}
                <div className="tw:bg-[#eff6ff] tw:rounded-card tw:p-[16px] tw:min-h-[500px] tw:[border:1px_solid_#bfdbfe]">
                    <div className="tw:flex tw:justify-between tw:items-center tw:mb-[16px]">
                        <div className="tw:text-[13px] tw:font-medium tw:text-[#1d4ed8] tw:tracking-normal">Interviewing</div>
                        <div className="tw:bg-[#bfdbfe] tw:text-[#1d4ed8] tw:text-[12px] tw:font-medium tw:py-[2px] tw:px-[8px] tw:rounded-card">{candidates.filter(c => c.stage === 'Interviewing').length}</div>
                    </div>
                    {candidates.filter(c => c.stage === 'Interviewing').length === 0 ? (
                        <div className="tw:p-[20px] tw:text-center tw:text-[#94a3b8] tw:text-[12px]">No candidates yet</div>
                    ) : candidates.filter(c => c.stage === 'Interviewing').map((cand, i) => (
                        <Card key={i} className="tw:bg-[#ffffff] tw:[border:1px_solid_var(--fl-line)] tw:rounded-[16px] tw:[box-shadow:0_1px_2px_rgba(0,0,0,0.02)] tw:overflow-hidden tw:p-[12px] tw:mb-[12px] tw:cursor-grab">
                            <div className="tw:text-[14px] tw:font-medium tw:text-[#101828] tw:mb-[4px]">{cand.name}</div>
                            <div className="tw:text-[12px] tw:text-[#344054] tw:mb-[12px]">{cand.role} • {cand.exp}</div>
                            <div className="tw:flex tw:justify-between tw:items-center tw:[border-top:1px_dashed_#93c5fd] tw:pt-[8px]">
                                <span className="tw:text-[11px] tw:text-[#2563eb] tw:font-medium tw:flex tw:items-center tw:gap-[4px]"><Calendar size={12}/> Today, 4 PM</span>
                                <button onClick={() => setCandidateModal({ name: cand.name, action: 'Interview', stage: 'Interviewing' })} className="tw:text-[12px] tw:bg-[#bfdbfe] tw:[border:none] tw:py-[4px] tw:px-[8px] tw:rounded-[4px] tw:text-[#1e40af] tw:font-medium tw:cursor-pointer">Join</button>
                            </div>
                        </Card>
                    ))}
                </div>

                {/* OFFERED / HIRED COLUMN */}
                <div className="tw:bg-[#f0fdf4] tw:rounded-card tw:p-[16px] tw:min-h-[500px] tw:[border:1px_solid_#bbf7d0]">
                    <div className="tw:flex tw:justify-between tw:items-center tw:mb-[16px]">
                        <div className="tw:text-[13px] tw:font-medium tw:text-[#15803d] tw:tracking-normal">Offered</div>
                        <div className="tw:bg-[#bbf7d0] tw:text-[#15803d] tw:text-[12px] tw:font-medium tw:py-[2px] tw:px-[8px] tw:rounded-card">{candidates.filter(c => c.stage === 'Offered').length}</div>
                    </div>
                    {candidates.filter(c => c.stage === 'Offered').length === 0 ? (
                        <div className="tw:p-[20px] tw:text-center tw:text-[#94a3b8] tw:text-[12px]">No candidates yet</div>
                    ) : candidates.filter(c => c.stage === 'Offered').map((cand, i) => (
                        <Card key={i} className="tw:bg-[#ffffff] tw:[border:1px_solid_var(--fl-line)] tw:rounded-[16px] tw:[box-shadow:0_1px_2px_rgba(0,0,0,0.02)] tw:overflow-hidden tw:p-[12px] tw:mb-[12px] tw:cursor-grab">
                            <div className="tw:text-[14px] tw:font-medium tw:text-[#101828] tw:mb-[4px]">{cand.name}</div>
                            <div className="tw:text-[12px] tw:text-[#344054] tw:mb-[12px]">{cand.role} • {cand.exp}</div>
                            <div className="tw:flex tw:justify-between tw:items-center tw:[border-top:1px_dashed_#86efac] tw:pt-[8px]">
                                <span className="tw:text-[11px] tw:text-[#16a34a] tw:font-medium">Accepted!</span>
                                <button onClick={() => setCandidateModal({ name: cand.name, action: 'Onboard', stage: 'Offered' })} className="tw:text-[12px] tw:bg-[#16a34a] tw:[border:none] tw:py-[4px] tw:px-[8px] tw:rounded-[4px] tw:text-[#fff] tw:font-medium tw:cursor-pointer">Onboard</button>
                            </div>
                        </Card>
                    ))}
                </div>
            </div>
        </div>
    );
}
