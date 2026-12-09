import { cn } from '@/lib/utils';

// The list tables of the HR modules (.su-table): grey head line, light row lines, numbers on the right.

function Table({ className, wrapClassName, ...props }) {
  return (
    <div data-slot="table-wrap" className={cn('tw:overflow-x-auto', wrapClassName)}>
      {/* no border-collapse: the old .su-table one lost to the global table rule of index.css, which still decides it */}
      <table data-slot="table" className={cn('tw:w-full', className)} {...props} />
    </div>
  );
}

/** A head cell; num = right aligned figures. */
function Th({ num, className, ...props }) {
  return (
    <th
      className={cn(
        'tw:py-[8px] tw:px-[14px] tw:text-left tw:whitespace-nowrap tw:bg-[#f9fafb] tw:text-[12px] tw:font-medium tw:text-mute',
        'tw:[border-bottom:1px_solid_var(--fl-line)]',
        num && 'tw:text-right tw:tabular-nums',
        className,
      )}
      {...props}
    />
  );
}

/** A body cell; num = right aligned figures, nowrap = one line. */
function Td({ num, nowrap, className, ...props }) {
  return (
    <td
      className={cn(
        'tw:py-[9px] tw:px-[14px] tw:text-[13px] tw:text-ink2 tw:align-middle tw:[border-bottom:1px_solid_var(--fl-line2)]',
        'tw:[tr:last-child>&]:[border-bottom:0]',
        num && 'tw:text-right tw:tabular-nums',
        nowrap && 'tw:whitespace-nowrap',
        className,
      )}
      {...props}
    />
  );
}

/** A body row; onClick makes it clickable with the light blue hover. */
function Tr({ className, onClick, ...props }) {
  return <tr className={cn(onClick && 'tw:cursor-pointer tw:[&:hover>td]:bg-[#f8fbff]', className)} onClick={onClick} {...props} />;
}

export { Table, Th, Td, Tr };
