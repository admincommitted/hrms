import { cn } from '@/lib/utils';

// White rounded cards (.su-card / .ep-card). look="profile" is the roomier employee-profile card.

/** <Card><CardHeader title="Leaves" sub="This year" actions={<Button/>} /><CardBody>…</CardBody></Card> */
function Card({ className, as: Tag = 'div', ...props }) {
  return <Tag data-slot="card" className={cn('tw:bg-white tw:border tw:border-solid tw:border-line tw:rounded-card tw:[box-shadow:var(--fl-shadow2)] tw:min-w-0', className)} {...props} />;
}

const HEAD_LOOK = {
  su: {
    head: 'tw:flex tw:items-center tw:gap-[10px] tw:py-[12px] tw:px-[16px] tw:[border-bottom:1px_solid_var(--fl-line2)]',
    title: 'tw:m-0 tw:text-[14px] tw:font-semibold tw:text-ink',
    sub: 'tw:m-0 tw:text-[12px] tw:text-mute',
  },
  profile: {
    head: 'tw:flex tw:items-center tw:justify-between tw:gap-[12px] tw:flex-wrap tw:pt-[20px] tw:px-[24px] tw:pb-[12px]',
    title: 'tw:m-0 tw:text-[17px] tw:font-medium tw:text-ink',
    sub: 'tw:mt-[4px] tw:mx-0 tw:mb-0 tw:text-[14px] tw:text-mute',
  },
};

/** The head line of a card: an optional icon, the title (h3) and a line under it, then the actions at the right. */
function CardHeader({ title, sub, icon, actions, look = 'su', className, children, ...props }) {
  const l = HEAD_LOOK[look];
  return (
    <div data-slot="card-header" className={cn(l.head, className)} {...props}>
      {icon}
      {look === 'su' ? (
        <>
          {title !== undefined && <h3 className={l.title}>{title}</h3>}
          {sub ? <p className={l.sub}>{sub}</p> : null}
          {actions ? <span className="tw:flex-1" /> : null}
        </>
      ) : (
        <div>
          {title !== undefined && <h3 className={l.title}>{title}</h3>}
          {sub ? <p className={l.sub}>{sub}</p> : null}
        </div>
      )}
      {actions}
      {children}
    </div>
  );
}

function CardBody({ look = 'su', className, ...props }) {
  return <div data-slot="card-body" className={cn(look === 'su' ? 'tw:py-[14px] tw:px-[16px]' : 'tw:pt-[4px] tw:px-[24px] tw:pb-[20px]', className)} {...props} />;
}

export { Card, CardHeader, CardBody };
