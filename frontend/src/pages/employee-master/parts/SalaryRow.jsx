// One line of the salary breakup: the name, the monthly amount (a box when it can be edited) and the annual amount.
import { cn } from '@/lib/utils';

export default function SalaryRow({ label, value, setter, isSubtotal = false, highlightColor = null, borderColor = '#e2e8f0' }) {
    return (
        <div
            className={cn(
                'tw:py-[12px] tw:px-[24px] tw:flex tw:items-center tw:[transition:all_0.2s] tw:print:py-[1px] tw:print:px-[8px] tw:print:[border-bottom:1px_solid_#f1f5f9]',
                isSubtotal ? 'tw:bg-[#f8fafc]' : 'tw:bg-transparent',
            )}
            style={{ borderBottom: `1px solid ${borderColor}` }}
        >
            <div className={cn('tw:flex-1', isSubtotal ? 'tw:font-medium tw:text-[13px]' : 'tw:font-medium tw:text-[12px]')} style={{ color: highlightColor || '#1e293b' }}>{label}</div>

            {/* Monthly Column */}
            <div className="tw:w-[180px] tw:flex tw:justify-end">
                {setter ?
                    <div className="tw:relative tw:w-[130px]">
                        <span className="tw:absolute tw:left-[10px] tw:top-[50%] tw:[transform:translateY(-50%)] tw:text-[#94a3b8] tw:text-[13px] tw:font-medium">{'₹'}</span>
                        {/* the focus look is set by the handlers, so the box keeps its inline style */}
                        <input type="number" value={value || ''} onChange={e => setter(Number(e.target.value))} style={{ width: '100%', textAlign: 'right', padding: '6px 10px 6px 24px', border: '1px solid #e2e8f0', borderRadius: '6px', outline: 'none', fontSize: '13px', background: '#fff', fontWeight: '500', color: '#1e293b', transition: 'all 0.2s', boxSizing: 'border-box' }} onFocus={(e) => { e.target.style.borderColor = '#2563eb'; e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.1)'; }} onBlur={(e) => { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none'; }} />
                    </div>
                    : <span className="tw:font-medium tw:text-[14px]" style={{ color: highlightColor || '#1e293b' }}>{'₹'} {value.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                }
            </div>

            {/* Annual Column */}
            <div className="tw:w-[150px] tw:text-right tw:font-medium tw:text-[14px] tw:flex tw:justify-end" style={{ color: highlightColor || '#1e293b' }}>
                {'₹'} {(value * 12).toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}
            </div>
        </div>
    );
}
