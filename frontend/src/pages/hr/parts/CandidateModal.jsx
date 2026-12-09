// CandidateModal of HRModule (shown while "candidateModal" is set).
// Split out of HRModule.jsx so no single file grows too large. Behaviour is unchanged.
import { X } from 'lucide-react';
import toast from 'react-hot-toast';
import { T } from '../shared';
import { useHRModule } from '../context';
import { cn } from '@/lib/utils';

export default function CandidateModal() {
    const {
        candidateModal,
        setCandidateModal,
    } = useHRModule();

    return (
        <div className="tw:fixed tw:top-0 tw:left-0 tw:right-0 tw:bottom-0 tw:bg-[rgba(15,23,42,0.6)] tw:[backdrop-filter:blur(4px)] tw:z-[9999] tw:flex tw:items-center tw:justify-center tw:[animation:fadeIn_0.2s_ease]">
            <div className="tw:bg-[#fff] tw:rounded-[16px] tw:w-[500px] tw:max-w-[90%] tw:[box-shadow:0_25px_50px_-12px_rgba(0,0,0,0.25)] tw:overflow-hidden">
                <div className="tw:py-[20px] tw:px-[24px] tw:[border-bottom:1px_solid_#e2e8f0] tw:flex tw:justify-between tw:items-center">
                    <h3 className="tw:m-0 tw:text-[18px] tw:font-medium tw:text-[#0f172a]">{candidateModal.action} - {candidateModal.name}</h3>
                    <button onClick={() => setCandidateModal(null)} className="tw:[background:none] tw:[border:none] tw:cursor-pointer tw:text-[#64748b]"><X size={20}/></button>
                </div>
                <div className="tw:p-[24px] tw:flex tw:flex-col tw:gap-[16px]">
                    <div className="tw:flex tw:items-center tw:gap-[16px] tw:p-[16px] tw:bg-[#f8fafc] tw:rounded-[12px] tw:[border:1px_solid_#e2e8f0]">
                        <div className="tw:w-[48px] tw:h-[48px] tw:rounded-[50%] tw:bg-[#eff6ff] tw:text-[#2563eb] tw:flex tw:items-center tw:justify-center tw:text-[20px] tw:font-medium">
                            {candidateModal.name.charAt(0)}
                        </div>
                        <div>
                            <div className="tw:text-[16px] tw:font-medium tw:text-[#0f172a]">{candidateModal.name}</div>
                            <div className="tw:text-[12px] tw:text-[#64748b]">Current Stage: <strong>{candidateModal.stage}</strong></div>
                        </div>
                    </div>

                    {candidateModal.action === 'Onboard' ? (
                        <div className="tw:p-[12px] tw:bg-[#ecfdf5] tw:[border:1px_solid_#a7f3d0] tw:rounded-[8px] tw:text-[#065f46] tw:text-[13px] tw:font-medium">
                            Candidate has accepted the offer. Initiating onboarding will create an Employee Master record and send a welcome email.
                        </div>
                    ) : (
                        <div>
                            <label className="tw:block">Feedback / Notes</label>
                            <textarea rows="4" placeholder="Enter interview notes or feedback..." className="tw:w-full tw:py-[10px] tw:px-[14px] tw:rounded-[8px] tw:text-[14px] tw:[outline:none]" style={{ border: '1px solid #cbd5e1' }}></textarea>
                        </div>
                    )}
                </div>
                <div className="tw:py-[16px] tw:px-[24px] tw:bg-[#f8fafc] tw:[border-top:1px_solid_#e2e8f0] tw:flex tw:justify-end tw:gap-[12px]">
                    <button onClick={() => setCandidateModal(null)} className="tw:py-[8px] tw:px-[16px] tw:bg-[#fff] tw:[border:1px_solid_#cbd5e1] tw:rounded-[8px] tw:font-medium tw:text-[#475569] tw:cursor-pointer">Cancel</button>
                    <button onClick={() => { 
                        toast.success(candidateModal.action === 'Onboard' ? 'Employee Onboarded!' : 'Feedback Saved!');
                        setCandidateModal(null);
                    }} className={cn('tw:py-[8px] tw:px-[24px] tw:[border:none] tw:rounded-[8px] tw:font-medium tw:text-[#fff] tw:cursor-pointer', candidateModal.action === 'Onboard' ? 'tw:bg-[#16a34a]' : 'tw:bg-[#2563eb]')}>
                        {candidateModal.action === 'Onboard' ? 'Confirm Onboarding' : 'Save & Continue'}
                    </button>
                </div>
            </div>
        </div>
    );
}
