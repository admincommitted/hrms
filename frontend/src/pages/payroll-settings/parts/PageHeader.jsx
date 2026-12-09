// The white header card on top of a settings section: title, one line under it, and the section's main button.
import { cn } from '@/lib/utils';

export default function PageHeader({ title, sub, className, children }) {
    return (
        <div className={cn('tw:flex tw:mb-[32px] tw:p-[24px] tw:border tw:border-solid tw:border-line tw:rounded-card tw:bg-white tw:[box-shadow:0_1px_3px_rgba(0,0,0,0.05)] tw:items-center tw:justify-between', className)}>
            <div>
                <h1 className="tw:mb-[8px] tw:text-[18px] tw:font-medium tw:tracking-normal">{title}</h1>
                <p className="tw:text-[#64748b] tw:font-medium">{sub}</p>
            </div>
            {children}
        </div>
    );
}
