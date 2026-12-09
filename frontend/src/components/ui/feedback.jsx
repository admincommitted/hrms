import { cn } from '@/lib/utils';

// Empty state, loading bar and error line of the HR modules (.su-empty / .su-skel / .su-err).

/** <Empty icon={<Inbox size={28} />} title="No requests">Nothing is waiting for you.</Empty> */
function Empty({ icon, title, className, children, ...props }) {
  return (
    <div data-slot="empty" {...props} className={cn('tw:py-[40px] tw:px-[20px] tw:text-center tw:text-mute tw:text-[13px] tw:[&_svg]:text-subtle tw:[&_svg]:mb-[8px]', className)}>
      {icon}
      {title !== undefined && <b className="tw:block tw:text-ink tw:font-medium tw:text-[14px] tw:mb-[4px]">{title}</b>}
      {children}
    </div>
  );
}

/** A grey shimmering placeholder line while data loads. */
function Skeleton({ className, style, ...props }) {
  return (
    <div
      data-slot="skeleton"
      {...props}
      style={style}
      className={cn(
        'tw:h-[14px] tw:rounded-[6px] tw:bg-[linear-gradient(90deg,#f2f4f7_25%,#e4e7ec_50%,#f2f4f7_75%)] tw:bg-size-[200%_100%] tw:animate-su-skel',
        className,
      )}
    />
  );
}

/** A red message box (form errors). */
function ErrorNote({ className, ...props }) {
  return <div data-slot="error-note" role="alert" className={cn('tw:py-[9px] tw:px-[12px] tw:rounded-[10px] tw:bg-bad-bg tw:text-bad-ink tw:text-[13px]', className)} {...props} />;
}

export { Empty, Skeleton, ErrorNote };
