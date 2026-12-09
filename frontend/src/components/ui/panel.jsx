import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { IconButton } from './button';

// The side panel (variant="side") and the centred dialog (variant="center") of the HR modules (.su-pop / .su-panel):
// rendered on <body>, Esc and a click on the dimmed backdrop close it. (The DOM is the old one on purpose: Radix's
// Dialog locks the page scroll by changing the body padding, which would move the screen behind.)

const POP = {
  side: 'tw:justify-end',
  center: 'tw:items-center tw:justify-center tw:p-[20px]',
};
const PANEL = {
  side: 'tw:w-[min(560px,100vw)] tw:h-full tw:animate-su-in',
  sideWide: 'tw:w-[min(760px,100vw)]',
  center: 'tw:w-[min(560px,100%)] tw:max-h-[calc(100vh-40px)] tw:rounded-[16px] tw:animate-su-pop tw:[box-shadow:var(--fl-shadow16)]',
  centerWide: 'tw:w-[min(820px,100%)]',
};

/**
 * <Panel title="New job" sub="…" icon={…} onClose={close} footer={<Button size="pop" variant="primary">Save</Button>}>
 *   …form…
 * </Panel>
 */
function Panel({ title, sub, icon, onClose, footer, children, variant = 'side', wide = false, labelledBy, className, bodyClassName }) {
  useEffect(() => {
    const esc = (e) => { if (e.key === 'Escape') onClose?.(); };
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [onClose]);
  const id = labelledBy || 'su-panel-title';
  return createPortal(
    // su-pop stays as a marker: the old su-pop rules still style the controls inside panels not yet moved over
    <div className={cn('su-pop tw:fixed tw:inset-0 tw:z-[100000] tw:flex tw:text-ink', POP[variant])} role="dialog" aria-modal="true" aria-labelledby={id}>
      <div className="tw:absolute tw:inset-0 tw:bg-[rgba(16,24,40,.4)] tw:backdrop-blur-[2px] tw:animate-su-fade" onClick={onClose} />
      <section
        className={cn(
          'tw:relative tw:flex tw:flex-col tw:bg-white tw:[box-shadow:-16px_0_40px_-12px_rgba(16,24,40,.3)]',
          PANEL[variant],
          wide && PANEL[variant === 'side' ? 'sideWide' : 'centerWide'],
          className,
        )}
      >
        <header className="tw:flex tw:items-center tw:gap-[12px] tw:py-[16px] tw:px-[20px] tw:[border-bottom:1px_solid_var(--fl-line2)]">
          {icon}
          <div className="tw:flex-1 tw:min-w-0">
            <h2 id={id} className="tw:m-0 tw:text-[17px] tw:font-semibold tw:text-ink">{title}</h2>
            {sub ? <p className="tw:mt-[2px] tw:mx-0 tw:mb-0 tw:text-[13px] tw:text-mute">{sub}</p> : null}
          </div>
          <IconButton size="pop" boxed onClick={onClose} aria-label="Close"><X size={17} /></IconButton>
        </header>
        <div className={cn('tw:flex-1 tw:overflow-y-auto tw:py-[18px] tw:px-[20px]', bodyClassName)}>{children}</div>
        {footer ? (
          <footer className="tw:flex tw:gap-[10px] tw:justify-end tw:py-[14px] tw:px-[20px] tw:[border-top:1px_solid_var(--fl-line)]">{footer}</footer>
        ) : null}
      </section>
    </div>,
    document.body,
  );
}

export { Panel };
