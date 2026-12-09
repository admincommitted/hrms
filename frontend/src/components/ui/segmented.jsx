import { cn } from '@/lib/utils';

// The grey pill switch with white "on" button (.su-seg), e.g. All | Open | Closed.

/**
 * <Segmented value={view} onChange={setView} options={[{ value: 'all', label: 'All', count: 12 }, …]} />
 * count: the small number pill after a label.
 */
function Segmented({ value, onChange, options, className, label, ...props }) {
  return (
    <div data-slot="segmented" role="tablist" aria-label={label} {...props} className={cn('tw:inline-flex tw:p-[3px] tw:gap-[2px] tw:rounded-[10px] tw:bg-[#eef0f3]', className)}>
      {options.map((option) => {
        const on = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(option.value)}
            className={cn(
              'tw:h-[32px] tw:px-[14px] tw:[border:0] tw:rounded-[8px] tw:bg-transparent tw:[box-shadow:none] tw:cursor-pointer',
              'tw:leading-[inherit] tw:text-[13px] tw:font-medium tw:text-mute tw:inline-flex tw:items-center tw:gap-[6px] tw:hover:text-ink',
              on && 'tw:bg-white tw:text-ink tw:[box-shadow:0_1px_2px_rgba(16,24,40,.1)]',
            )}
          >
            {option.icon}
            {option.label}
            {option.count !== undefined && (
              <span className={cn('tw:text-[11px] tw:px-[6px] tw:rounded-[999px] tw:bg-[#e4e7ec] tw:text-ink2 tw:leading-[18px]', on && 'tw:bg-brand-bg tw:text-brand')}>
                {option.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export { Segmented };
