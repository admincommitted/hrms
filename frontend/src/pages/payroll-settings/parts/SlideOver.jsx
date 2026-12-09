// The right-hand panel the settings sections open for add / edit (below the 70 px top bar, dimmed page behind).
// width: a tw: width class; scroll=false for a body that grows with its content (Holiday panel).
import { XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function SlideOver({ width, title, onClose, footer, children, panelClassName, headClassName, scroll = true }) {
    return (
        <div className="tw:flex tw:fixed tw:top-[70px] tw:left-0 tw:z-[99999] tw:w-full tw:h-[calc(100vh_-_70px)] tw:bg-[rgba(15,23,42,0.4)] tw:justify-end tw:[animation:fadeIn_0.2s]">
            <div className={cn('tw:flex tw:h-full tw:bg-white tw:[box-shadow:-10px_0_25px_rgba(0,0,0,0.1)] tw:flex-col tw:[animation:slideIn_0.3s_forwards]', width, panelClassName)}>
                <div className={cn('tw:flex tw:p-[24px] tw:[border-bottom:1px_solid_#e2e8f0] tw:bg-[#f8fafc] tw:items-center tw:justify-between', headClassName)}>
                    <h2 className="tw:text-[16px] tw:font-medium">{title}</h2>
                    <button onClick={onClose} className="tw:[border:none] tw:bg-transparent tw:text-[#64748b] tw:cursor-pointer"><XCircle size={20} /></button>
                </div>
                <div className={cn('tw:flex tw:p-[24px] tw:flex-col tw:gap-[20px]', scroll && 'tw:overflow-auto tw:flex-1')}>
                    {children}
                </div>
                <div className="tw:flex tw:py-[20px] tw:px-[24px] tw:[border-top:1px_solid_#e2e8f0] tw:bg-[#f8fafc] tw:justify-end tw:gap-[12px]">
                    {footer}
                </div>
            </div>
        </div>
    );
}
