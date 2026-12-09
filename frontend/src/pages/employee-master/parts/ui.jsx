// Small building blocks of the employee profile sections (they draw what the old ep-* classes of profile.css drew).
// The boxes inside them are the shared Input / NativeSelect / Textarea (look="profile") of @/components/ui.
import { cn } from '@/lib/utils';
import { Button, NativeSelect, Textarea } from '@/components/ui';

/** The column of cards of a section, 20 px apart (.ep-body). */
export function EpBody({ className, ...props }) {
    return <div className={cn('tw:flex tw:flex-col tw:gap-[20px] tw:p-0', className)} {...props} />;
}

/** A row of buttons (.ep-actions). */
export function EpActions({ className, ...props }) {
    return <div className={cn('tw:flex tw:gap-[10px] tw:items-center tw:flex-wrap', className)} {...props} />;
}

const MSG = {
    info: 'tw:bg-brand-bg tw:border tw:border-solid tw:border-brand-line tw:text-ink2',
    error: 'tw:bg-bad-bg tw:border tw:border-solid tw:border-[#fecdca] tw:text-bad-ink',
    warn: 'tw:bg-warn-bg tw:border tw:border-solid tw:border-[#fedf89] tw:text-[#b54708]',
};
/** A message box (.ep-msg info | error | warn); a list inside gets its old indent. */
export function EpMsg({ tone = 'info', className, ...props }) {
    return (
        <div
            className={cn(
                'tw:flex tw:gap-[10px] tw:items-start tw:py-[12px] tw:px-[16px] tw:rounded-[12px] tw:text-[14px] tw:leading-[1.5]',
                'tw:[&_ul]:mt-[4px] tw:[&_ul]:mx-0 tw:[&_ul]:mb-0 tw:[&_ul]:pl-[18px]',
                MSG[tone],
                className,
            )}
            {...props}
        />
    );
}

/** The server's error message with its list of problems. */
export function ServerErrors({ error }) {
    if (!error) return null;
    return (
        <EpMsg tone="error" role="alert">
            <div>
                <b>{error.message}</b>
                {error.details && error.details.length > 1 && <ul>{error.details.slice(1).map((d) => <li key={d}>{d}</li>)}</ul>}
            </div>
        </EpMsg>
    );
}

/** The grey "nothing here" block (.ep-empty), an icon on top gets its rounded grey tile. */
export function EpEmpty({ className, ...props }) {
    return (
        <div
            className={cn(
                'tw:flex tw:flex-col tw:items-center tw:gap-[8px] tw:p-[32px] tw:text-center tw:text-mute tw:text-[14px]',
                'tw:[&_svg]:w-[40px] tw:[&_svg]:h-[40px] tw:[&_svg]:p-[10px] tw:[&_svg]:rounded-[12px] tw:[&_svg]:bg-line2 tw:[&_svg]:text-mute',
                className,
            )}
            {...props}
        />
    );
}

const BADGE = {
    '': 'tw:bg-line2 tw:text-ink2',
    good: 'tw:bg-good-bg tw:text-[#027a48]',
    warn: 'tw:bg-warn-bg tw:text-[#b54708]',
    bad: 'tw:bg-bad-bg tw:text-bad-ink',
    brand: 'tw:bg-brand-bg tw:text-brand',
};
/** A small round label (.ep-badge): tone '' | good | warn | bad | brand. */
export function EpBadge({ tone = '', className, ...props }) {
    return (
        <span
            className={cn('tw:inline-flex tw:items-center tw:gap-[4px] tw:py-[2px] tw:px-[10px] tw:rounded-[999px] tw:text-[12px] tw:font-medium tw:leading-[20px] tw:whitespace-nowrap', BADGE[tone], className)}
            {...props}
        />
    );
}

/** A label above its box, and a hint or an error under it (.ep-field). */
export function EpField({ label, htmlFor, hint, error, wide, className, labelClassName, children }) {
    return (
        <div className={cn('tw:flex tw:flex-col tw:gap-[6px] tw:min-w-0', INHERIT_NUMS, wide && 'tw:col-[1/-1]', className)}>
            {label !== undefined && <label htmlFor={htmlFor} className={cn(EP_LABEL, labelClassName)}>{label}</label>}
            {children}
            {error ? <EpErr>{error}</EpErr> : hint ? <EpHint>{hint}</EpHint> : null}
        </div>
    );
}
// the boxes of the profile took the font of their cell / field (font: inherit), figures included
const INHERIT_NUMS = 'tw:[&_:is(input,select,textarea)]:[font-variant-numeric:inherit]';
// in a grid the tick boxes kept their own font, and a switched-off box still looked like a normal one (shell.css)
const GRID_BOXES = 'tw:[&_:is(input:not([type=checkbox]),select)]:[font-variant-numeric:inherit] tw:[&_input:not([type=checkbox]):disabled]:bg-white tw:[&_input:not([type=checkbox]):disabled]:[box-shadow:var(--fl-shadow2)]';

/** The label of a field (.ep-field > label). */
export const EP_LABEL = 'tw:text-[14px] tw:font-medium tw:text-ink2 tw:m-0';
export const EpHint = ({ className, ...props }) => <span className={cn('tw:text-[13px] tw:text-mute', className)} {...props} />;
export const EpErr = ({ className, ...props }) => <span className={cn('tw:text-[13px] tw:text-bad', className)} {...props} />;

/** The form grid of a card (.ep-form). */
export function EpForm({ className, ...props }) {
    return <div className={cn('tw:grid tw:grid-cols-[repeat(auto-fill,minmax(220px,1fr))] tw:gap-y-[16px] tw:gap-x-[20px]', className)} {...props} />;
}

/** The table of editable rows (.ep-grid-wrap + .ep-grid). */
export function EpGrid({ className, wrapClassName, ...props }) {
    return (
        <div className={cn('tw:overflow-x-auto tw:border tw:border-solid tw:border-line tw:rounded-[12px]', wrapClassName)}>
            <table className={cn('tw:w-full tw:border-separate tw:[border-spacing:0]', className)} {...props} />
        </div>
    );
}
/** Head / body cells of EpGrid; num = right aligned, muted = grey text. */
// (a figure column keeps its head text at the left, as before)
export const EpTh = ({ num, className, ...props }) => (
    <th className={cn('tw:py-[11px] tw:px-[10px] tw:text-left tw:bg-[#f9fafb] tw:[border-bottom:1px_solid_var(--fl-line)] tw:whitespace-nowrap tw:text-mute', className)} {...props} />
);
export const EpTd = ({ num, className, ...props }) => (
    <td className={cn('tw:py-[8px] tw:px-[10px] tw:[border-bottom:1px_solid_var(--fl-line2)] tw:align-middle tw:[tr:last-child>&]:[border-bottom:0]', GRID_BOXES, num && 'tw:text-right', className)} {...props} />
);

/** The tick box with its text inside a grid (.ep-check). */
export function EpCheck({ className, children, ...props }) {
    return (
        <label className={cn('tw:inline-flex tw:items-center tw:gap-[8px] tw:text-[14px] tw:font-normal tw:text-ink2 tw:m-0', className)}>
            <input type="checkbox" className="tw:w-[18px] tw:h-[18px] tw:accent-brand tw:m-0 tw:focus:[box-shadow:0_0_0_4px_rgba(37,99,235,.12)]" {...props} />
            {children}
        </label>
    );
}

/** The red-on-hover bin button of a row (.ep-icon-btn). */
export function EpIconButton({ className, ...props }) {
    return (
        <button
            type="button"
            className={cn(
                'tw:w-[34px] tw:h-[34px] tw:inline-grid tw:place-items-center tw:[border:0] tw:rounded-[10px] tw:bg-transparent tw:text-subtle tw:cursor-pointer',
                'tw:hover:bg-bad-bg tw:hover:text-bad',
                className,
            )}
            {...props}
        />
    );
}

/** A text button in the brand colour (.ep-link). */
export function EpLink({ className, ...props }) {
    return (
        <button
            type="button"
            className={cn('tw:p-0 tw:[border:0] tw:[background:none] tw:text-brand tw:leading-[inherit] tw:text-[14px] tw:font-medium tw:cursor-pointer tw:hover:underline', className)}
            {...props}
        />
    );
}

/** The profile's 40 px button (Button size lg, which keeps the line height of the old .ep-btn). */
export function EpButton({ className, ...props }) {
    // a plain one gets the app-wide hover shadow of buttons (index.css), as .ep-btn did
    const plain = !props.variant || props.variant === 'default';
    return <Button size="lg" className={cn('tw:leading-[inherit]', plain && 'tw:enabled:hover:[box-shadow:0_4px_6px_-1px_var(--primary-shadow,rgba(0,0,0,0.1)),0_2px_4px_-1px_var(--primary-shadow,rgba(0,0,0,0.06))]', className)} {...props} />;
}

// a drop-down / text area of the profile turns its border grey-blue under the mouse (the old .emp-form :hover rule)
export const EpSelect = ({ className, ...props }) => <NativeSelect look="profile" className={cn(!props.invalid && 'tw:hover:border-[#64748b]', className)} {...props} />;
export const EpTextarea = ({ className, ...props }) => <Textarea look="profile" className={cn('tw:hover:border-[#64748b]', className)} {...props} />;
