// Side window listing every pending request with Approve / Reject (rendered on <body>, outside the HR shell).
// A few old colours pointed at --hd-* variables that do not exist on <body>; the browser then fell back to the
// inherited colour / no border, and that is what is drawn here.
import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { CalendarClock, Check, ChevronRight, Inbox, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Avatar, IconTile } from './parts';

const REQ_BTN = 'tw:flex-1 tw:inline-flex tw:items-center tw:justify-center tw:gap-[6px] tw:h-[34px] tw:rounded-[8px] tw:cursor-pointer tw:text-[13px] tw:font-medium';

export default function RequestWindow({ requests, onClose, onDecide, onOpenAll, fmtDay, inr, plural, reqKind }) {
    useEffect(() => {
        const esc = (e) => { if (e.key === 'Escape') onClose(); };
        document.addEventListener('keydown', esc);
        return () => document.removeEventListener('keydown', esc);
    }, [onClose]);
    return createPortal(
        <div className="tw:fixed tw:inset-0 tw:z-[1500] tw:flex tw:justify-end" role="dialog" aria-modal="true" aria-labelledby="hd-rw-title">
            <div className="tw:absolute tw:inset-0 tw:bg-[rgba(16,24,40,.35)] tw:[backdrop-filter:blur(2px)]" onClick={onClose} />
            <aside className="tw:relative tw:w-[480px] tw:max-w-[100vw] tw:h-full tw:flex tw:flex-col tw:bg-[#f9fafb] tw:[box-shadow:-16px_0_40px_-12px_rgba(16,24,40,.3)] tw:[animation:hdRwIn_.25s_cubic-bezier(.16,1,.3,1)]">
                <header className="tw:flex tw:items-center tw:gap-[10px] tw:py-[18px] tw:px-[20px] tw:bg-[#fff] tw:[border-bottom:1px_solid_var(--fl-line)]">
                    <IconTile tone="orange" size="sm" aria-hidden="true"><Inbox size={16} /></IconTile>
                    <h2 id="hd-rw-title" className="tw:m-0 tw:text-[17px] tw:font-semibold tw:text-ink">Pending requests</h2>
                    <span className="tw:min-w-[22px] tw:h-[22px] tw:py-0 tw:px-[7px] tw:rounded-[999px] tw:inline-grid tw:place-items-center tw:bg-[#fef3f2] tw:text-[#d92d20] tw:text-[12px] tw:font-semibold tw:box-border">{requests.length}</span>
                    <button type="button" className="tw:ml-auto tw:w-[34px] tw:h-[34px] tw:grid tw:place-items-center tw:[border:1px_solid_var(--fl-line)] tw:rounded-[9px] tw:bg-[#fff] tw:text-mute tw:cursor-pointer tw:hover:text-ink tw:hover:bg-[#f9fafb]" onClick={onClose} aria-label="Close"><X size={18} /></button>
                </header>
                <div className="tw:flex-1 tw:overflow-y-auto tw:py-[16px] tw:px-[20px] tw:flex tw:flex-col tw:gap-[12px]">
                    {requests.length === 0 ? (
                        <p className="tw:flex tw:items-center tw:gap-[8px] tw:m-0 tw:text-[13px] tw:[&_svg]:text-[#039855]"><Check size={15} /> All done — no requests left.</p>
                    ) : requests.map((r, i) => {
                        const name = r.emp || r.full_name || 'Employee';
                        const from = r.from || fmtDay(r.from_date);
                        const to = r.to || fmtDay(r.to_date);
                        const days = Number(r.days || r.total_days || 1);
                        return (
                            <article key={r.id || i} className="tw:flex tw:flex-col tw:gap-[8px] tw:min-w-0 tw:py-[12px] tw:px-[14px] tw:rounded-[12px] tw:bg-[#fff]">
                                <div className="tw:flex tw:items-center tw:gap-[10px] tw:min-w-0">
                                    <Avatar name={name} />
                                    <p className="tw:m-0 tw:text-[13px] tw:leading-[1.35] tw:min-w-0"><b className="tw:font-semibold">{name}</b> applied for <b className="tw:font-semibold">{reqKind(r)}</b>{r.role ? <span className="tw:text-mute tw:font-normal"> · {r.role}</span> : null}</p>
                                </div>
                                <div className="tw:flex tw:flex-wrap tw:gap-y-[4px] tw:gap-x-[12px] tw:text-[12px] tw:[&_svg]:text-subtle">
                                    <span className={META}><CalendarClock size={13} /> {from ? `${from}${to && to !== from ? ` – ${to}` : ''}` : '—'}</span>
                                    <span className={META}>{r.amount ? inr(r.amount) : plural(days, 'day')}</span>
                                    {r.appliedAt && <span className={META}>Applied {r.appliedAt}</span>}
                                </div>
                                {r.reason && <p className="tw:m-0 tw:text-[12.5px] tw:italic tw:whitespace-normal tw:overflow-hidden tw:text-ellipsis">“{r.reason}”</p>}
                                <div className="tw:flex tw:gap-[8px] tw:mt-auto tw:pt-[2px]">
                                    <button type="button" className={cn(REQ_BTN, 'tw:[border:1px_solid_#abefc6] tw:bg-[#ecfdf3] tw:text-[#067647] tw:hover:bg-[#dcfae6] tw:hover:border-[#75e0a7]')} onClick={() => onDecide(r, 'Approved')}><Check size={14} /> Approve</button>
                                    <button type="button" className={cn(REQ_BTN, 'tw:[border:1px_solid_var(--fl-line)] tw:bg-[#fff] tw:text-[#b42318] tw:hover:bg-[#fef3f2] tw:hover:border-[#fecdca]')} onClick={() => onDecide(r, 'Rejected')}><X size={14} /> Reject</button>
                                </div>
                            </article>
                        );
                    })}
                </div>
                <footer className="tw:py-[14px] tw:px-[20px] tw:bg-[#fff] tw:[border-top:1px_solid_var(--fl-line)] tw:flex tw:justify-end">
                    <button type="button" className="tw:inline-flex tw:items-center tw:gap-[6px] tw:h-[38px] tw:py-0 tw:px-[14px] tw:[border:1px_solid_#d0d5dd] tw:rounded-[10px] tw:bg-[#fff] tw:cursor-pointer tw:text-[13px] tw:font-medium tw:text-ink2 tw:hover:bg-[#f9fafb]" onClick={onOpenAll}>Open Approvals page <ChevronRight size={15} /></button>
                </footer>
            </aside>
        </div>,
        document.body
    );
}

// one item of the meta line; items after the first get a "·" in front
const META = "tw:inline-flex tw:items-center tw:gap-[4px] tw:whitespace-nowrap tw:[&+&]:before:content-['·'] tw:[&+&]:before:mr-[8px] tw:[&+&]:before:text-subtle";
