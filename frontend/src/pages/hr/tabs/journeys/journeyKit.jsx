// Shared bits of the Onboarding & exit checklists.
import { DoorOpen, UserPlus } from 'lucide-react';
import { TONE } from '@/components/ui';
import { cn } from '@/lib/utils';
import { daysBetween, ymd } from '../../../../services/suite.api';
import { FONT_INHERIT, POP_FOCUS } from '../parts/suiteUi';

export const OWNERS = ['HR', 'IT', 'ADMIN', 'MANAGER', 'EMPLOYEE', 'FINANCE'];
export const OWNER_LABEL = { HR: 'HR', IT: 'IT', ADMIN: 'Admin', MANAGER: 'Manager', EMPLOYEE: 'Employee', FINANCE: 'Finance' };
export const OWNER_TONE = { HR: 'blue', IT: 'violet', ADMIN: 'teal', MANAGER: 'orange', EMPLOYEE: 'green', FINANCE: 'pink' };
export const KIND_WORD = { ONBOARDING: 'onboarding', EXIT: 'exit' };

/** Which phase a task falls in, from its due date relative to the joining / last day. */
export function phaseOf(kind, start, due) {
    const n = due ? daysBetween(start, due) : 0;
    if (kind === 'EXIT') {
        if (n < -7) return [0, 'Notice period'];
        if (n < 0) return [1, 'Last week'];
        if (n === 0) return [2, 'Last day'];
        return [3, 'After exit'];
    }
    if (n < 0) return [0, 'Before day 1'];
    if (n === 0) return [1, 'Day 1'];
    if (n <= 7) return [2, 'First week'];
    if (n <= 30) return [3, 'First month'];
    return [4, 'Later'];
}

export const empYmd = (e) => {
    const d = e?.doj ? new Date(e.doj) : null;
    return d && !isNaN(d) ? ymd(d) : '';
};

/** The round icon tile of a checklist (onboarding blue, exit orange). */
export const KindIcon = ({ kind, size = 18 }) => (
    <span className={cn('tw:size-[38px] tw:rounded-[11px] tw:grid tw:place-items-center tw:shrink-0', TONE[kind === 'EXIT' ? 'orange' : 'blue'])}>
        {kind === 'EXIT' ? <DoorOpen size={size} /> : <UserPlus size={size} />}
    </span>
);

/** A plain box inside the checklist panels (add-task row, template rows); h = height class, r = corner class. */
export const boxClass = (h, r, px) => cn(
    'tw:py-0 tw:border tw:border-solid tw:border-control-line tw:text-[13px] tw:bg-white tw:outline-0 tw:min-w-0',
    FONT_INHERIT, h, r, px, POP_FOCUS,
);
