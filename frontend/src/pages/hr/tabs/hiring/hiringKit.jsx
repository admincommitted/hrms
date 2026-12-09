// Shared bits of Hiring: stages, tones, money and date formats, the stage dot and stars.
import { TONE } from '@/components/ui';
import { cn } from '@/lib/utils';

export const STAGES = [
    ['APPLIED', 'Applied', 'gray'], ['SCREENING', 'Screening', 'blue'], ['INTERVIEW', 'Interview', 'violet'],
    ['OFFER', 'Offer', 'orange'], ['HIRED', 'Hired', 'green'], ['REJECTED', 'Rejected', 'red'],
];
export const STAGE = Object.fromEntries(STAGES.map(([k, l, t]) => [k, { label: l, tone: t }]));
export const SOURCES = ['Referral', 'Naukri', 'LinkedIn', 'Company website', 'Walk-in', 'Agency', 'Other'];
export const REC = { STRONG_YES: ['Strong yes', 'green'], YES: ['Yes', 'teal'], NO: ['No', 'orange'], STRONG_NO: ['Strong no', 'red'] };
export const JOB_STATUS = { OPEN: ['Open', 'green'], ON_HOLD: ['On hold', 'orange'], CLOSED: ['Closed', 'gray'], FILLED: ['Filled', 'blue'] };
export const lakh = (n) => (n == null || n === '' ? '—' : `₹${(Number(n) / 1e5).toLocaleString('en-IN', { maximumFractionDigits: 2 })} L`);
export const when = (iso) => new Date(iso).toLocaleString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

/** The small round stage dot (.hi-dot): the tone's colour, filled. */
export const StageDot = ({ tone }) => <span className={cn('tw:size-[8px] tw:rounded-full tw:inline-block tw:shrink-0', TONE[tone], 'tw:bg-current')} />;

/** ★★★☆☆ of a rating (.hi-stars). */
export const StarText = ({ n, ...props }) => (
    <span className="tw:text-[#f79009] tw:tracking-[1px] tw:text-[12px]" {...props}>{'★'.repeat(n)}<i className="tw:text-[#e4e7ec] tw:not-italic">{'★'.repeat(5 - n)}</i></span>
);
