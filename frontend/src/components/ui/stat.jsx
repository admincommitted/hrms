import { cn } from '@/lib/utils';
import { TONE } from './badge';

// The strip of number cards at the top of a module (.su-stats / .su-stat).

/** A row of Stat cards that wraps (each at least 170 px wide). */
function StatStrip({ className, ...props }) {
  return <div data-slot="stat-strip" className={cn('tw:grid tw:grid-cols-[repeat(auto-fit,minmax(170px,1fr))] tw:gap-[12px]', className)} {...props} />;
}

/** <Stat icon={<Users size={18} />} tone="blue" label="Employees" value={12} unit="active" /> */
function Stat({ icon, tone = 'blue', label, value, unit, className, ...props }) {
  return (
    <div
      data-slot="stat"
      className={cn(
        'tw:grid tw:grid-cols-[auto_1fr] tw:gap-x-[12px] tw:items-center tw:py-[12px] tw:px-[14px]',
        'tw:bg-white tw:border tw:border-solid tw:border-line tw:rounded-[14px] tw:[box-shadow:var(--fl-shadow2)]',
        className,
      )}
      {...props}
    >
      {icon !== undefined && (
        <i className={cn('tw:row-[1/3] tw:size-[36px] tw:rounded-[10px] tw:grid tw:place-items-center tw:not-italic', TONE[tone])}>{icon}</i>
      )}
      <span className="tw:text-[12px] tw:text-mute tw:leading-[1.25]">{label}</span>
      <b className="tw:text-[20px] tw:font-semibold tw:text-ink tw:leading-[1.2] tw:tabular-nums">
        {value}
        {unit !== undefined && <small className="tw:text-[12px] tw:font-normal tw:text-mute tw:ml-[4px]">{unit}</small>}
      </b>
    </div>
  );
}

export { StatStrip, Stat };
