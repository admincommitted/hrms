// Small building blocks of the HR dashboard (was pages/dashboard.css, hd-* classes).
import { cn } from '@/lib/utils';
import { Card } from '@/components/ui';
import { usePhoto } from '../../photos';

// Every dashboard button inherits the dashboard's font (old `.hd button { font: inherit }`) and shows the brand focus ring.
// Corner radius: the page-body rule of shell.css (button { border-radius: var(--r-ctl) }) beat the old ones, so it is left to it.
export const HD_FOCUS = 'tw:focus-visible:[outline:2px_solid_var(--fl-brand)] tw:focus-visible:outline-offset-2';
export const HD_FONT = 'tw:[font:inherit]';
// a button with its own size / weight: the rest of the inherited font
export const HD_FONT_REST = 'tw:leading-[inherit] tw:tabular-nums';

// Icon tiles (.hd-ico + colour)
const ICO_TONE = {
    purple: 'tw:[color:var(--ac-purple)] tw:[background-color:var(--ac-purple-bg)]',
    blue: 'tw:text-ac-blue tw:bg-ac-blue-bg',
    green: 'tw:text-ac-green tw:bg-ac-green-bg',
    orange: 'tw:text-ac-orange tw:bg-ac-orange-bg',
    pink: 'tw:text-ac-pink tw:bg-ac-pink-bg',
    teal: 'tw:text-ac-teal tw:bg-ac-teal-bg',
    gray: 'tw:text-mute tw:bg-line2',
};
const ICO_SIZE = {
    lg: 'tw:w-[44px] tw:h-[44px] tw:rounded-[12px]',
    sm: 'tw:w-[32px] tw:h-[32px] tw:rounded-[9px]',
    qa: 'tw:w-[40px] tw:h-[40px] tw:rounded-[12px] tw:mb-[8px]',
    kpi: 'tw:[grid-area:ico] tw:w-[40px] tw:h-[40px] tw:rounded-[11px]',
};
export function IconTile({ tone, size = 'lg', className, children, ...props }) {
    return <span className={cn('tw:inline-grid tw:place-items-center tw:shrink-0', ICO_SIZE[size], ICO_TONE[tone], className)} {...props}>{children}</span>;
}

// Initials (or photo) in a coloured circle; size md / sm overlap in a stack
const AVATAR_TONES = [
    ['#3b82f6', '#eff6ff'], ['#1570ef', '#eff8ff'], ['#039855', '#ecfdf3'], ['#dc6803', '#fffaeb'],
    ['#dd2590', '#fdf2fa'], ['#0e9384', '#f0fdf9'], ['#3b82f6', '#eff6ff'], ['#c4320a', '#fff6ed'],
];
export const initials = (name = '') => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';
const toneFor = (name = '') => AVATAR_TONES[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_TONES.length];
const AVATAR_SIZE = {
    lg: 'tw:w-[40px] tw:h-[40px] tw:text-[14px]',
    md: 'tw:w-[36px] tw:h-[36px] tw:text-[13px] tw:[border:2px_solid_#fff] tw:ml-[-8px] tw:first:ml-0',
    sm: 'tw:w-[28px] tw:h-[28px] tw:text-[11px] tw:[border:2px_solid_#fffaeb] tw:ml-[-7px] tw:first:ml-0',
};
const AVATAR_BASE = 'tw:rounded-[50%] tw:shrink-0 tw:grid tw:place-items-center tw:font-medium tw:relative tw:overflow-hidden';
export const Avatar = ({ name, size, src }) => {
    const photo = usePhoto(name, src);
    const [fg, bg] = toneFor(name);
    return (
        <span className={cn(AVATAR_BASE, AVATAR_SIZE[size || 'lg'])} style={{ color: fg, background: bg }} aria-hidden="true">
            {photo ? <img className="tw:absolute tw:inset-0 tw:w-full tw:h-full tw:object-cover tw:[border-radius:inherit] tw:bg-[#f2f4f7]" src={photo} alt="" loading="lazy" onError={(e) => { e.currentTarget.remove(); }} /> : null}
            {initials(name)}
        </span>
    );
};
/** The "+3" circle at the end of an avatar stack. */
export const MoreAvatar = ({ size, children }) => (
    <span className={cn(AVATAR_BASE, AVATAR_SIZE[size], size === 'sm' ? 'tw:bg-[#fef0c7] tw:text-[#b54708]' : 'tw:bg-line2 tw:text-ink2')}>{children}</span>
);

// A white dashboard panel with its head line. hd-panel stays as a marker: shell.css turns off the hover shadow of
// the buttons inside it.
export function Panel({ title, icon: Icon, tone = 'purple', count, action, children }) {
    return (
        <Card as="section" className="hd-panel tw:flex-1 tw:flex tw:flex-col">
            <header className="tw:flex tw:items-center tw:justify-between tw:gap-[10px] tw:pt-[18px] tw:px-[20px] tw:pb-[10px]">
                <h3 className="tw:flex tw:items-center tw:gap-[10px] tw:m-0 tw:text-[16px] tw:font-medium tw:text-ink">
                    {Icon && <IconTile tone={tone} size="sm" aria-hidden="true"><Icon size={16} /></IconTile>}
                    {title}{count ? <span className="tw:min-w-[24px] tw:h-[22px] tw:py-0 tw:px-[8px] tw:rounded-[999px] tw:bg-brand-bg tw:text-brand tw:text-[12px] tw:font-medium tw:inline-grid tw:place-items-center">{count}</span> : null}
                </h3>
                {action}
            </header>
            <div className="tw:flex-1 tw:flex tw:flex-col tw:pb-[12px]">{children}</div>
        </Card>
    );
}

/** "Open attendance ›" style text button. */
export function LinkButton({ className, children, ...props }) {
    return (
        <button type="button" className={cn('tw:inline-flex tw:items-center tw:gap-[2px] tw:py-[4px] tw:px-[6px] tw:mr-[-6px] tw:[border:0] tw:[background:none] tw:text-brand tw:text-[14px] tw:font-medium tw:cursor-pointer tw:hover:bg-brand-bg', HD_FONT_REST, HD_FOCUS, className)} {...props}>
            {children}
        </button>
    );
}

const EMPTY = 'tw:flex-1 tw:flex tw:flex-col tw:items-center tw:justify-center tw:gap-[10px] tw:py-[28px] tw:px-[24px] tw:text-center tw:text-mute tw:text-[14px] tw:leading-[1.5]';
export const Empty = ({ icon: Icon, text }) => (
    <div className={EMPTY}><IconTile tone="gray" aria-hidden="true"><Icon size={18} /></IconTile><span>{text}</span></div>
);
/** The dashed "everything is hidden" box. */
export const EmptyBig = ({ children }) => (
    <div className={cn(EMPTY, 'tw:flex-row tw:[border:1px_dashed_#d0d5dd] tw:rounded-card tw:bg-[#fff] tw:p-[40px]')}>{children}</div>
);

// shimmering placeholder (keyframes hd-sk: pages/dashboard.css)
export const SHIMMER = 'tw:bg-[linear-gradient(90deg,#f2f4f7_0%,#f9fafb_50%,#f2f4f7_100%)] tw:bg-size-[200%_100%] tw:[animation:hd-sk_1.2s_linear_infinite] tw:motion-reduce:[animation:none]';

// list of rows (people, holidays …); compact lists have no row hover
export const listClass = 'tw:list-none tw:m-0 tw:py-0 tw:px-[10px]';
export const rowClass = (compact, click) => cn('tw:flex tw:items-center tw:gap-[12px] tw:p-[10px] tw:min-h-[60px] tw:rounded-[12px]',
    !compact && 'tw:hover:bg-[#f9fafb]', click && 'tw:cursor-pointer tw:rounded-[10px] tw:hover:bg-[#f9fafb]');

export const Skeleton = ({ rows = 3 }) => (
    <ul className={listClass} aria-hidden="true">
        {Array.from({ length: rows }).map((_, i) => (
            <li key={i} className={rowClass(false)}>
                <span className={cn('tw:block tw:w-[40px] tw:h-[40px] tw:rounded-[50%] tw:shrink-0', SHIMMER)} />
                <span className={cn('tw:block tw:rounded-[8px] tw:flex-1 tw:h-[12px] tw:max-w-[70%]', SHIMMER)} />
            </li>
        ))}
    </ul>
);

/** Name + one grey line of a row. */
export const RowMain = ({ name, children, warn }) => (
    <div className="tw:flex-1 tw:min-w-0 tw:flex tw:flex-col tw:gap-[2px]">
        <strong className="tw:text-[14px] tw:font-medium tw:text-ink tw:whitespace-nowrap tw:overflow-hidden tw:text-ellipsis">{name}</strong>
        <span className={cn('tw:text-[13px] tw:text-mute tw:whitespace-nowrap tw:overflow-hidden tw:text-ellipsis', warn && 'tw:text-[#b54708] tw:font-medium')}>{children}</span>
    </div>
);

const PILL = {
    '': 'tw:bg-line2 tw:text-ink2',
    today: 'tw:bg-ac-pink-bg tw:text-ac-pink',
    leave: 'tw:bg-ac-orange-bg tw:text-[#b54708]',
};
export const Pill = ({ tone = '', children }) => (
    <span className={cn('tw:shrink-0 tw:py-[3px] tw:px-[10px] tw:rounded-[999px] tw:text-[12px] tw:font-medium', PILL[tone])}>{children}</span>
);
