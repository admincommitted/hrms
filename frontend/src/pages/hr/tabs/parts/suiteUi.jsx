// Small shared pieces of the HR suite screens (Journeys, Engage, Hiring, Learning, Performance, Timesheets, Rules).
import { forwardRef } from 'react';
import { cn } from '@/lib/utils';
import { Button, CheckField, IconButton, Input as UiInput } from '@/components/ui';

/** The small grey line under a value (.jr-sub); bad = red. */
export const SUB = 'tw:block tw:text-[12px] tw:text-mute tw:leading-[1.35]';
export const Sub = ({ as: Tag = 'span', bad, className, ...props }) => <Tag className={cn(SUB, bad && 'tw:text-bad', className)} {...props} />;

/** Head row of a module (.su-head): switches left, actions right. */
export const Head = ({ className, ...props }) => <div className={cn('tw:flex tw:items-center tw:gap-[10px] tw:flex-wrap', className)} {...props} />;
export const Spacer = ({ className, ...props }) => <span className={cn('tw:flex-1', className)} {...props} />;

/** Page column of a module (.su). */
export const Page = ({ className, ...props }) => <div className={cn('tw:flex tw:flex-col tw:gap-[14px] tw:min-w-0', className)} {...props} />;

// Inside a panel (.su-pop) the old .su-btn icons kept the text colour, and .su-icon-btn had 8 px corners.
/** A button inside a panel / dialog: size pop (38 px) or sm (30 px); icons keep the text colour as before. */
export const PopButton = ({ size = 'pop', className, ...props }) => <Button size={size} className={cn('tw:[&_svg]:text-current', className)} {...props} />;
/** A square icon button inside a panel (32 px, 8 px corners). */
export const PopIconButton = ({ className, ...props }) => <IconButton size="pop" className={cn('tw:rounded-[8px]', className)} {...props} />;

/** font: inherit of the old rules (the family itself comes from index.css for every element). */
export const FONT_INHERIT = 'tw:leading-[inherit] tw:[font-weight:inherit] tw:[font-style:inherit] tw:[font-variant-numeric:inherit]';
/** The same without the weight, for controls that set their own weight (an arbitrary font-weight would fight it). */
export const FONT_INHERIT_NW = 'tw:leading-[inherit] tw:[font-style:inherit] tw:[font-variant-numeric:inherit]';

// What the old .su-field input rules did on top of the ui Input: digits as the parent (font: inherit beat the global
// tabular-nums of number boxes), and inside a panel the grey border stayed on focus (the border rule outranked the focus one).
export const INPUT_FIX = 'tw:[font-variant-numeric:inherit] tw:[.su-pop_&]:focus:border-control-line';
/** The ui Input with INPUT_FIX: use it for every box inside a Field of the suite screens. */
export const Input = forwardRef(function Input({ className, ...props }, ref) {
    return <UiInput ref={ref} className={cn(INPUT_FIX, className)} {...props} />;
});

/** Focus look of a plain box inside a panel: the global input:focus rule of index.css decided it. */
export const POP_FOCUS = 'tw:focus:border-[#3b82f6] tw:focus:[box-shadow:0_0_0_3px_rgba(59,130,246,0.2)] tw:focus:outline-none';

/** Quick-pick pill buttons inside a panel (.hi-quick). */
export const QUICK = 'tw:flex tw:flex-wrap tw:gap-[6px]';
export const QuickButton = ({ on, className, ...props }) => (
    <button type="button" className={cn(
        'tw:h-[30px] tw:px-[12px] tw:border tw:border-solid tw:border-line tw:rounded-[999px] tw:bg-white tw:leading-[inherit] tw:[font-weight:inherit] tw:[font-style:inherit] tw:text-[12.5px] tw:text-ink2 tw:cursor-pointer tw:hover:border-brand-line',
        on && 'tw:border-brand tw:bg-brand-bg tw:text-brand tw:hover:border-brand',
        className,
    )} {...props} />
);

/** A round filter pill (.eg-filters button): grey text, dark when on. */
export const Pill = ({ on, className, ...props }) => (
    <button type="button" className={cn(
        'tw:h-[30px] tw:py-0 tw:px-[12px] tw:cursor-pointer tw:border tw:border-solid tw:border-transparent tw:rounded-[999px] tw:bg-transparent tw:[box-shadow:none]',
        'tw:leading-[inherit] tw:[font-style:inherit] tw:[font-variant-numeric:inherit] tw:text-[12.5px] tw:font-medium tw:text-mute tw:hover:text-ink tw:hover:bg-[#eef0f3]',
        on && 'tw:bg-ink tw:text-white tw:hover:bg-ink tw:hover:text-white',
        className,
    )} {...props} />
);

/** The ui CheckField; inside a panel its text is 11 px as before (the global label rule of index.css beat .su-check there). */
export const Check = ({ className, ...props }) => <CheckField className={cn('tw:[.su-pop_&]:text-[11px]', className)} {...props} />;

/** Three / four fields side by side (.pf-row3 / .pf-row4). */
export const ROW3 = 'tw:grid tw:grid-cols-3 tw:gap-[12px]';
export const ROW4 = 'tw:grid tw:grid-cols-4 tw:gap-[12px] tw:items-end tw:max-[700px]:grid-cols-2';

/** A titled block inside a panel (.pf-sec): h3 with its icon / actions in one line. */
export const Sec = ({ title, className, children }) => (
    <section className={cn('tw:mb-[20px]', className)}>
        {title !== undefined && <h3 className="tw:flex tw:items-center tw:gap-[8px] tw:mt-0 tw:mx-0 tw:mb-[10px] tw:text-[14px] tw:font-semibold tw:text-ink">{title}</h3>}
        {children}
    </section>
);

/** Star rating buttons inside a panel (.pf-stars). */
export const STARS = 'tw:inline-flex tw:gap-[2px]';
export const starClass = (on) => cn(
    'tw:size-[28px] tw:p-0 tw:grid tw:place-items-center tw:[border:0] tw:rounded-[6px] tw:bg-transparent tw:text-control-line tw:cursor-pointer tw:enabled:hover:bg-[#fffaeb]',
    on && 'tw:text-[#f79009] tw:[&_svg]:fill-[#fdb022]',
);

/** On the page a box that drops its shadow still shows the focus ring of shell.css. */
export const PAGE_FOCUS_RING = 'tw:focus:[box-shadow:0_0_0_4px_rgba(37,99,235,.12)]';

/** The filter line at the top of a card (.pf-toolbar). */
export const TOOLBAR = 'tw:flex tw:items-center tw:gap-[10px] tw:flex-wrap tw:py-[12px] tw:px-[14px] tw:[border-bottom:1px_solid_var(--fl-line2)]';
/** Three cards per row, two on a tablet, one on a phone (.su-grid3). */
export const GRID3 = 'tw:grid tw:grid-cols-3 tw:gap-[14px] tw:max-[1100px]:grid-cols-2 tw:max-[760px]:grid-cols-1';
/** The scrolling list of people with tick boxes inside a panel (.pf-people / .pf-person). */
export const PEOPLE = 'tw:flex tw:flex-col tw:gap-[2px] tw:max-h-[280px] tw:overflow-y-auto tw:p-[8px] tw:border tw:border-solid tw:border-line tw:rounded-[12px]';
export const PERSON = 'tw:py-[4px] tw:px-[6px] tw:rounded-[8px] tw:hover:bg-[#f9fafb]';
