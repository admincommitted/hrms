import { forwardRef, useId } from 'react';
import { cn } from '@/lib/utils';

// Form building blocks with the old .su-form / .su-row / .su-field / .ep-field look, and the boxes inside them.
//   look="su"      : 38 px boxes of the HR modules and their panels (.su-field input)
//   look="profile" : 40 px boxes of the employee profile (.ep-field input)

const BOX = {
  su: [
    'tw:w-full tw:box-border tw:min-h-[38px] tw:py-[8px] tw:px-[11px] tw:text-[13.5px] tw:text-ink tw:leading-[inherit] tw:[font-weight:inherit] tw:[font-style:inherit]',
    'tw:border tw:border-solid tw:border-control-line tw:rounded-ctl tw:bg-white tw:[box-shadow:var(--fl-shadow2)] tw:[outline:0]',
    'tw:focus:border-focus-line tw:focus:[box-shadow:0_0_0_4px_rgba(37,99,235,.12)]',
  ].join(' '),
  profile: [
    'tw:w-full tw:min-w-0 tw:h-[40px] tw:px-[12px] tw:box-border tw:text-[14px] tw:text-ink tw:leading-[inherit] tw:[font-weight:inherit] tw:[font-style:inherit]',
    'tw:border tw:border-solid tw:border-control-line tw:rounded-ctl tw:bg-white tw:[box-shadow:var(--fl-shadow2)] tw:[outline:none]',
    'tw:focus:border-focus-line tw:focus:[box-shadow:0_0_0_4px_rgba(37,99,235,.12)]',
    'tw:disabled:bg-[#f9fafb] tw:disabled:text-subtle tw:disabled:[box-shadow:none]',
  ].join(' '),
};
const INVALID = 'tw:border-bad-line';
const TEXTAREA = {
  su: 'tw:min-h-[80px] tw:leading-[1.45]',
  profile: 'tw:h-[80px] tw:py-[10px] tw:px-[12px]',
};

/** A text / date / number box. look: su | profile; invalid draws the red border. */
const Input = forwardRef(function Input({ look = 'su', invalid, className, ...props }, ref) {
  return <input ref={ref} data-slot="input" className={cn(BOX[look], invalid && INVALID, className)} {...props} />;
});

const Textarea = forwardRef(function Textarea({ look = 'su', invalid, className, ...props }, ref) {
  return <textarea ref={ref} data-slot="textarea" className={cn(BOX[look], TEXTAREA[look], invalid && INVALID, className)} {...props} />;
});

/** The browser's own drop-down (<select>) with the box look - the screens keep their native drop-downs. */
const NativeSelect = forwardRef(function NativeSelect({ look = 'su', invalid, className, children, ...props }, ref) {
  return (
    <select ref={ref} data-slot="select" className={cn(BOX[look], invalid && INVALID, className)} {...props}>
      {children}
    </select>
  );
});

const FIELD = {
  su: {
    wrap: 'tw:flex tw:flex-col tw:gap-[6px] tw:min-w-0',
    label: 'tw:text-[13px] tw:font-medium tw:text-ink2 tw:normal-case tw:tracking-normal',
    hint: 'tw:not-italic tw:text-[12px] tw:text-subtle',
  },
  profile: {
    wrap: 'tw:flex tw:flex-col tw:gap-[6px] tw:min-w-0',
    label: '',
    hint: 'tw:not-italic tw:text-[12px] tw:text-subtle',
  },
};

/**
 * A label above its box (and an optional hint under it):
 *   <Field label="Title" hint="Shown to everyone"><Input value={..} /></Field>
 * wide: spans the whole row of a FormRow / grid.
 */
function Field({ label, hint, look = 'su', wide, className, labelClassName, children, as: Tag = 'label', ...props }) {
  const f = FIELD[look];
  return (
    <Tag data-slot="field" className={cn(f.wrap, wide && 'tw:col-[1/-1]', className)} {...props}>
      {label !== undefined && <span className={cn(f.label, labelClassName)}>{label}</span>}
      {children}
      {hint ? <em className={f.hint}>{hint}</em> : null}
    </Tag>
  );
}

/** A column of fields 14 px apart (.su-form). */
function Form({ className, as: Tag = 'div', ...props }) {
  return <Tag data-slot="form" className={cn('tw:flex tw:flex-col tw:gap-[14px]', className)} {...props} />;
}

/** Two fields side by side, one under the other on a phone (.su-row). */
function FormRow({ className, ...props }) {
  return <div data-slot="form-row" className={cn('tw:grid tw:grid-cols-2 tw:gap-[12px] tw:max-[640px]:grid-cols-1', className)} {...props} />;
}

/** A tick box with its text (.su-check). */
function CheckField({ label, className, id, labelProps, ...props }) {
  const ownId = useId();
  return (
    <label htmlFor={id || ownId} {...labelProps} className={cn('tw:inline-flex tw:items-center tw:gap-[8px] tw:text-[13px] tw:cursor-pointer', className)}>
      <input id={id || ownId} type="checkbox" className="tw:size-[16px] tw:m-0 tw:accent-brand" {...props} />
      {label}
    </label>
  );
}

export { Input, Textarea, NativeSelect, Field, Form, FormRow, CheckField };
