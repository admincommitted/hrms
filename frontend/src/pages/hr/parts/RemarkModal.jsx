// RemarkModal of HRModule (shown while "remarkModal" is set).
// Split out of HRModule.jsx so no single file grows too large. Behaviour is unchanged.
import { CheckSquare, X, XCircle } from 'lucide-react';
import { useHRModule } from '../context';
import { cn } from '@/lib/utils';

export default function RemarkModal() {
    const {
        confirmLeaveAction,
        remarkModal,
        remarkText,
        setRemarkModal,
        setRemarkText,
    } = useHRModule();

    return (
        <div className="tw:fixed tw:top-[70px] tw:left-0 tw:right-0 tw:bottom-0 tw:bg-[rgba(15,23,42,0.6)] tw:flex tw:items-center tw:justify-center tw:z-[100000] tw:p-[24px] tw:[backdrop-filter:blur(4px)]">
            <div className="tw:bg-[#fff] tw:rounded-[16px] tw:w-full tw:max-w-[420px] tw:p-[32px] tw:[box-shadow:0_20px_60px_rgba(0,0,0,0.2)]">
                <div className="tw:flex tw:justify-between tw:items-center tw:mb-[24px]">
                    <div className="tw:text-[18px] tw:font-medium tw:text-[#0f172a]">
                        {remarkModal.action === 'Approved' ? 'Approve Request(s)' : 'Reject Request(s)'}
                    </div>
                    <button onClick={() => setRemarkModal(null)} className="tw:bg-transparent tw:[border:none] tw:cursor-pointer tw:text-[#94a3b8]">
                        <X size={20} />
                    </button>
                </div>

                <div className="tw:mb-[24px]">
                    <label className="tw:block tw:tracking-[0.5px]">Add Remark (Optional)</label>
                    <textarea 
                        value={remarkText}
                        onChange={e => setRemarkText(e.target.value)}
                        placeholder="Enter reason for this action..."
                        rows={4} className="tw:w-full tw:p-[12px] tw:rounded-[8px] tw:text-[14px] tw:[outline:none]" style={{ border: '1px solid #cbd5e1' }}
                    />
                </div>

                <div className="tw:flex tw:gap-[12px] tw:justify-end">
                    <button onClick={() => setRemarkModal(null)} className="tw:py-[10px] tw:px-[16px] tw:bg-[#f1f5f9] tw:text-[#475569] tw:[border:none] tw:rounded-[8px] tw:text-[13px] tw:font-medium tw:cursor-pointer">Cancel</button>
                    <button onClick={confirmLeaveAction} className={cn('tw:py-[10px] tw:px-[24px] tw:text-[#fff] tw:[border:none] tw:rounded-[8px] tw:text-[13px] tw:font-medium tw:cursor-pointer tw:flex tw:items-center tw:gap-[8px]', remarkModal.action === 'Approved' ? 'tw:bg-[#16a34a]' : 'tw:bg-[#dc2626]')}>
                        {remarkModal.action === 'Approved' ? <CheckSquare size={16} /> : <XCircle size={16} />}
                        Confirm {remarkModal.action}
                    </button>
                </div>
            </div>
        </div>
    );
}
