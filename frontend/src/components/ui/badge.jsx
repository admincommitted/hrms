import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

// Small round labels: chips with a tone (.su-chip + .t-blue …) and the employee status pill (.ep-status).

/** Colour pairs of the old .t-* classes (icon tiles, chips). */
export const TONE = {
  blue: 'tw:text-ac-blue tw:bg-ac-blue-bg',
  green: 'tw:text-ac-green tw:bg-ac-green-bg',
  orange: 'tw:text-ac-orange tw:bg-ac-orange-bg',
  red: 'tw:text-bad tw:bg-bad-bg',
  pink: 'tw:text-ac-pink tw:bg-ac-pink-bg',
  teal: 'tw:text-ac-teal tw:bg-ac-teal-bg',
  violet: 'tw:text-[#7a5af8] tw:bg-[#f4f3ff]',
  gray: 'tw:text-ink2 tw:bg-line2',
};

const chipVariants = cva(
  'tw:inline-flex tw:items-center tw:gap-[5px] tw:h-[22px] tw:px-[8px] tw:rounded-[999px] tw:text-[12px] tw:font-medium tw:whitespace-nowrap',
  {
    variants: {
      tone: TONE,
      // a coloured dot before the text (.su-dot)
      dot: { true: "tw:before:content-[''] tw:before:size-[6px] tw:before:rounded-full tw:before:bg-current", false: '' },
    },
    defaultVariants: { tone: 'gray', dot: false },
  },
);

/** <Chip tone="green" dot>Active</Chip> */
function Chip({ tone, dot, className, ...props }) {
  return <span data-slot="chip" className={cn(chipVariants({ tone, dot }), className)} {...props} />;
}

const STATUS = {
  active: 'tw:bg-good-bg tw:text-[#027a48]',
  'on-leave': 'tw:bg-warn-bg tw:text-[#b54708]',
  probation: 'tw:bg-ac-blue-bg tw:text-ac-blue',
  inactive: 'tw:bg-bad-bg tw:text-bad-ink',
  draft: 'tw:bg-line2 tw:text-ink2',
};

/** The employee status pill with its dot (.ep-status): kind = active | on-leave | probation | inactive | draft */
function StatusPill({ kind = 'active', className, ...props }) {
  return (
    <span
      data-slot="status-pill"
      className={cn(
        "tw:inline-flex tw:items-center tw:gap-[6px] tw:pt-[2px] tw:pr-[9px] tw:pb-[2px] tw:pl-[7px] tw:rounded-[999px] tw:text-[12px] tw:font-medium",
        "tw:before:content-[''] tw:before:size-[6px] tw:before:rounded-full tw:before:bg-current",
        STATUS[kind] || STATUS.active,
        className,
      )}
      {...props}
    />
  );
}

export { Chip, StatusPill, chipVariants };
