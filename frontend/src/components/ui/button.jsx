import { cva } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import { cn } from '@/lib/utils';

// The HRMS buttons, as the old .su-btn / .ep-btn / .su-icon-btn rules drew them (same sizes, colours, borders).
//   size: sm (30 px, tables / cards), md (36 px, page actions = .su-btn), pop (38 px, inside a panel / dialog),
//         lg (40 px, employee profile = .ep-btn)
// index.css gives every enabled button a shadow on hover; the old .su-btn / .ep-btn / .su-icon-btn rules lost to it
// (ghost, subtle and the profile's primary kept their own), and shell.css turns it off in the sidebar, panels and
// dashboard panels.
const HOVER_SHADOW = 'tw:[&:hover:not(:disabled):not(:is(.hs,.hp,.hd-cmdbar,.hd-panel)_*)]:[box-shadow:0_4px_6px_-1px_var(--primary-shadow,rgba(0,0,0,0.1)),0_2px_4px_-1px_var(--primary-shadow,rgba(0,0,0,0.06))]';
const NO_HOVER_SHADOW = 'tw:[&:hover:not(:disabled):not(:is(.hs,.hp,.hd-cmdbar,.hd-panel)_*)]:[box-shadow:none]';

const buttonVariants = cva(
  [
    'tw:inline-flex tw:items-center tw:whitespace-nowrap tw:cursor-pointer tw:no-underline',
    'tw:border tw:border-solid tw:border-control-line tw:rounded-ctl tw:bg-white tw:text-ink2 tw:[box-shadow:var(--fl-shadow2)]',
    // font: inherit of the old rule (the family comes from index.css for every element); line-height is set per size,
    // after the font size, because tailwind-merge drops a leading-* that comes before a text-* size
    'tw:font-medium',
    HOVER_SHADOW,
    'tw:[&_svg]:shrink-0 tw:[&_svg]:text-mute',
    'tw:enabled:hover:bg-[#f9fafb] tw:disabled:opacity-50 tw:disabled:cursor-not-allowed',
  ].join(' '),
  {
    variants: {
      variant: {
        default: '',
        primary: 'tw:bg-brand tw:border-brand tw:text-white tw:[&_svg]:text-white tw:enabled:hover:bg-brand-hover',
        danger: 'tw:text-bad tw:[&_svg]:text-bad tw:enabled:hover:bg-bad-bg tw:enabled:hover:border-bad-line',
        ghost: `tw:border-transparent tw:bg-transparent tw:[box-shadow:none] ${NO_HOVER_SHADOW} tw:enabled:hover:bg-line2`,
        // a text button in the brand colour (.ep-btn.subtle)
        subtle: `tw:bg-transparent tw:border-transparent tw:[box-shadow:none] ${NO_HOVER_SHADOW} tw:text-brand tw:[&_svg]:text-brand tw:enabled:hover:bg-brand-bg`,
      },
      size: {
        sm: 'tw:justify-center tw:gap-[6px] tw:h-[30px] tw:px-[10px] tw:text-[12.5px] tw:leading-[inherit]',
        md: 'tw:justify-center tw:gap-[6px] tw:h-[36px] tw:px-[14px] tw:text-[13px] tw:leading-[inherit]',
        pop: 'tw:justify-center tw:gap-[6px] tw:h-[38px] tw:px-[16px] tw:text-[13.5px] tw:rounded-[10px] tw:leading-[inherit]',
        lg: 'tw:gap-[8px] tw:h-[40px] tw:px-[16px] tw:text-[14px] tw:disabled:cursor-default tw:leading-[inherit]',
      },
    },
    compoundVariants: [
      // the profile's primary button has a soft blue glow and a darker hover border
      { variant: 'primary', size: 'lg', class: `tw:[box-shadow:0_1px_2px_rgba(16,24,40,.05),0_4px_12px_rgba(37,99,235,.25)] ${NO_HOVER_SHADOW} tw:enabled:hover:border-brand-hover` },
    ],
    defaultVariants: { variant: 'default', size: 'md' },
  },
);

/** <Button variant="primary" size="sm">Save</Button>; asChild renders the child (e.g. a link) with the button look. */
function Button({ className, variant, size, asChild = false, type = 'button', ...props }) {
  const Comp = asChild ? Slot.Root : 'button';
  return <Comp data-slot="button" type={asChild ? undefined : type} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

// A square icon-only button (.su-icon-btn): 30 px on a page, 32 px in a panel; boxed adds the light border.
const iconButtonVariants = cva(
  [
    'tw:inline-grid tw:place-items-center tw:p-0 tw:shrink-0 tw:cursor-pointer',
    'tw:border tw:border-solid tw:border-transparent tw:bg-transparent tw:[box-shadow:none] tw:text-mute',
    'tw:hover:bg-line2 tw:hover:text-ink',
    HOVER_SHADOW,
  ].join(' '),
  {
    variants: {
      size: { page: 'tw:size-[30px]', pop: 'tw:size-[32px]' },
      tone: { default: '', danger: 'tw:hover:bg-bad-bg tw:hover:text-bad' },
      boxed: { true: 'tw:border-line', false: '' },
    },
    defaultVariants: { size: 'page', tone: 'default', boxed: false },
  },
);

/** <IconButton aria-label="Delete" tone="danger"><Trash2 size={15} /></IconButton> */
function IconButton({ className, size, tone, boxed, type = 'button', ...props }) {
  return <button data-slot="icon-button" type={type} className={cn(iconButtonVariants({ size, tone, boxed }), className)} {...props} />;
}

export { Button, IconButton, buttonVariants, iconButtonVariants };
