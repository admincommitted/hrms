// Approvals › View history: the side drawer with the approve / reject actions of this session.
import { Clock, MessageSquare, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function ActionHistoryDrawer({ open, onClose, actionLogs }) {
    return (
        <>
            <div className={cn('tw:fixed tw:top-[70px] tw:right-0 tw:bottom-0 tw:w-full tw:max-w-[380px] tw:bg-[#fff] tw:[box-shadow:-4px_0_30px_rgba(0,0,0,0.1)] tw:[transition:transform_0.3s_cubic-bezier(0.4,_0,_0.2,_1)] tw:z-[99999] tw:flex tw:flex-col', open ? 'tw:[transform:translateX(0)]' : 'tw:[transform:translateX(100%)]')}>
                <div className="tw:py-[20px] tw:px-[24px] tw:[border-bottom:1px_solid_#f1f5f9] tw:flex tw:justify-between tw:items-center tw:shrink-0">
                    <div className="tw:flex tw:items-center tw:gap-[10px]">
                        <Clock size={20} color="#2563eb" />
                        <span className="tw:text-[16px] tw:font-medium tw:text-[#0f172a] tw:tracking-[0.5px]">Action History</span>
                    </div>
                    <button onClick={onClose} className="tw:[border:none] tw:cursor-pointer tw:text-[#64748b] tw:flex tw:items-center tw:justify-center tw:p-[6px] tw:rounded-[50%] tw:bg-[#f1f5f9] tw:hover:bg-[#e2e8f0]">
                        <X size={18} />
                    </button>
                </div>

                <div className="tw:flex-1 tw:overflow-y-auto tw:p-[24px]">
                    {actionLogs.length === 0 && <div className="tw:text-[12px] tw:text-[#64748b] tw:font-medium">No recent actions.</div>}
                    <div className="tw:flex tw:flex-col tw:gap-[20px]">
                        {actionLogs.map((log, idx) => (
                            <div key={log.id} className="tw:flex tw:gap-[14px] tw:relative">
                                {/* Timeline line */}
                                {idx !== actionLogs.length - 1 && (
                                    <div className="tw:absolute tw:left-[15.5px] tw:top-[34px] tw:bottom-[-20px] tw:w-[2px] tw:bg-[#e2e8f0]" />
                                )}
                                <img src={log.avatar} className="tw:w-[34px] tw:h-[34px] tw:rounded-[50%] tw:[border:2px_solid_#fff] tw:[box-shadow:0_0_0_1px_#cbd5e1] tw:shrink-0 tw:z-[1] tw:bg-[#fff] tw:object-cover" />
                                <div className="tw:pt-[2px]">
                                    <div className="tw:text-[13px] tw:text-[#475569] tw:leading-[1.5]">
                                        <span className="tw:font-medium tw:text-[#0f172a]">{log.emp}</span>'s {log.type.toLowerCase()} request was <span className={cn('tw:font-medium', log.action === 'Approved' ? 'tw:text-[#16a34a]' : 'tw:text-[#dc2626]')}>{log.action.toLowerCase()}</span>.
                                    </div>
                                    {log.remark && (
                                        <div className="tw:mt-[8px] tw:py-[8px] tw:px-[12px] tw:bg-[#f8fafc] tw:rounded-[6px] tw:[border-left:3px_solid_#cbd5e1] tw:text-[12px] tw:text-[#475569] tw:flex tw:gap-[8px]">
                                            <MessageSquare size={14} className="tw:shrink-0 tw:mt-[2px]" />
                                            <span className="tw:italic">{log.remark}</span>
                                        </div>
                                    )}
                                    <div className="tw:text-[10px] tw:text-[#94a3b8] tw:font-medium tw:mt-[6px] tw:tracking-[0.5px]">{log.date}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="tw:py-[16px] tw:px-[24px] tw:[border-top:1px_solid_#f1f5f9] tw:bg-[#fff] tw:shrink-0">
                    <button onClick={onClose} className="tw:w-full tw:p-[12px] tw:text-[#475569] tw:[border:none] tw:rounded-[8px] tw:font-medium tw:tracking-[0.5px] tw:cursor-pointer tw:flex tw:justify-center tw:items-center tw:gap-[8px] tw:bg-[#f1f5f9] tw:hover:bg-[#e2e8f0]">
                        <X size={16} /> Close History
                    </button>
                </div>
            </div>

            {/* History Drawer Overlay */}
            {open && (
                <div onClick={onClose} className="tw:fixed tw:top-[70px] tw:left-0 tw:right-0 tw:bottom-0 tw:bg-[rgba(15,23,42,0.3)] tw:[backdrop-filter:blur(2px)] tw:z-[9998] tw:[transition:opacity_0.3s]" />
            )}
        </>
    );
}
