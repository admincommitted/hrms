// Building blocks shared by the newer HR modules, on top of the shared ui components (components/ui).
import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { Empty as UiEmpty, Field as UiField, IconButton, Panel as UiPanel } from '@/components/ui';
import { cn } from '@/lib/utils';
import { Avatar } from './shared';
import { useHRModule } from './context';
import { Input } from './tabs/parts/suiteUi';
import './suite.css';

/** Employee lookup by emp_id → { name, role, dept, … } from the HR employee list. */
export function useEmployeeIndex() {
    const ctx = useHRModule();
    const employees = ctx?.employees || [];
    return useMemo(() => {
        const m = new Map();
        employees.forEach((e) => m.set(Number(e.empId ?? e.emp_id), e));
        const get = (id) => m.get(Number(id)) || null;
        const name = (id) => get(id)?.name || (id ? `Employee #${id}` : '—');
        return { employees, get, name };
    }, [employees]);
}

/** Avatar + name + one line under it. className: extra classes for the outer row (e.g. tw:flex-1). */
export function Who({ emp, empId, name, sub, size = 32, className }) {
    const idx = useEmployeeIndex();
    const e = emp || (empId != null ? idx.get(empId) : null);
    const n = name || e?.name || (empId ? `Employee #${empId}` : '—');
    const s = sub !== undefined ? sub : [e?.role, e?.dept].filter((x) => x && x !== '-').join(' · ');
    return (
        <span data-slot="who" className={cn('tw:flex tw:items-center tw:gap-[10px] tw:min-w-0', className)}>
            <Avatar name={n} src={e?.photo} empKey={e?.empId} size={size} />
            <span className="tw:flex tw:flex-col tw:min-w-0">
                <b className="tw:text-[13px] tw:font-medium tw:text-ink tw:leading-[1.3] tw:overflow-hidden tw:text-ellipsis tw:whitespace-nowrap">{n}</b>
                {s ? <small className="tw:text-[12px] tw:text-mute tw:leading-[1.3] tw:overflow-hidden tw:text-ellipsis tw:whitespace-nowrap">{s}</small> : null}
            </span>
        </span>
    );
}

/** Side panel (variant="side") or centred dialog (variant="center"). Esc and backdrop close it. */
export function Panel({ title, sub, icon, onClose, footer, children, variant = 'side', wide = false, labelledBy }) {
    // the close button keeps the 8 px corners of the old .su-pop .su-icon-btn
    return (
        <UiPanel title={title} sub={sub} icon={icon} onClose={onClose} footer={footer} variant={variant} wide={wide} labelledBy={labelledBy} className="tw:[&>header>button]:rounded-[8px]">
            {children}
        </UiPanel>
    );
}

/** Search-and-pick one employee. value = emp_id (number) or ''. compact: 34 px high (summary strips). */
export function EmployeePicker({ value, onChange, exclude = [], placeholder = 'Search by name or code', autoFocus, filter, compact = false }) {
    const { employees, get } = useEmployeeIndex();
    const [q, setQ] = useState('');
    const [open, setOpen] = useState(false);
    const [hi, setHi] = useState(0);
    const box = useRef(null);
    const list = useMemo(() => {
        const s = q.trim().toLowerCase();
        return employees
            .filter((e) => !exclude.map(Number).includes(Number(e.empId)))
            .filter((e) => (filter ? filter(e) : true))
            .filter((e) => !s || [e.name, e.id, e.dept, e.role].some((x) => String(x || '').toLowerCase().includes(s)))
            .slice(0, 30);
    }, [employees, q, exclude, filter]);
    useEffect(() => {
        const out = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
        document.addEventListener('mousedown', out);
        return () => document.removeEventListener('mousedown', out);
    }, []);
    const chosen = value ? get(value) : null;
    if (chosen) {
        return (
            <div className={cn('tw:flex tw:items-center tw:gap-[10px] tw:min-h-[38px] tw:pt-[4px] tw:pr-[6px] tw:pb-[4px] tw:pl-[8px] tw:box-border tw:border tw:border-solid tw:border-control-line tw:rounded-[10px] tw:bg-white',
                compact && 'tw:min-h-[34px] tw:h-[34px]')}>
                <Who emp={chosen} sub={[chosen.id, chosen.role].filter(Boolean).join(' · ')} size={28} className="tw:flex-1" />
                <PickerX onClick={() => onChange('')} />
            </div>
        );
    }
    const pick = (e) => { onChange(Number(e.empId)); setQ(''); setOpen(false); };
    return (
        <div className="tw:relative" ref={box}>
            <div className="tw:flex tw:flex-col tw:gap-[6px] tw:min-w-0 tw:relative">
                <Input className={cn('su-free tw:pl-[34px]', compact && 'tw:min-h-[34px] tw:h-[34px]')} type="text" value={q} autoFocus={autoFocus} placeholder={placeholder} aria-label={placeholder}
                    onFocus={() => setOpen(true)}
                    onChange={(e) => { setQ(e.target.value); setOpen(true); setHi(0); }}
                    onKeyDown={(e) => {
                        if (e.key === 'ArrowDown') { e.preventDefault(); setHi((h) => Math.min(h + 1, list.length - 1)); }
                        if (e.key === 'ArrowUp') { e.preventDefault(); setHi((h) => Math.max(h - 1, 0)); }
                        if (e.key === 'Enter' && list[hi]) { e.preventDefault(); pick(list[hi]); }
                    }} />
                <Search size={15} className={cn('tw:absolute tw:left-[11px] tw:top-[12px] tw:text-subtle', compact && 'tw:top-[10px]')} aria-hidden="true" />
            </div>
            {open && (
                <div className="tw:absolute tw:z-[5] tw:left-0 tw:right-0 tw:top-[calc(100%+4px)] tw:max-h-[240px] tw:overflow-y-auto tw:p-[4px] tw:bg-white tw:border tw:border-solid tw:border-line tw:rounded-[12px] tw:[box-shadow:var(--fl-shadow16)]" role="listbox">
                    {list.length === 0 && <UiEmpty className="tw:p-[14px]">No one matches “{q}”.</UiEmpty>}
                    {list.map((e, i) => (
                        <button key={e.empId} type="button" role="option" aria-selected={i === hi}
                            className={cn(
                                'tw:flex tw:items-center tw:gap-[10px] tw:w-full tw:py-[6px] tw:px-[8px] tw:[border:0] tw:rounded-[8px] tw:[.hr-shell_.hr-page-body_&]:rounded-ctl tw:bg-transparent tw:cursor-pointer tw:text-left tw:leading-[inherit] tw:[font-weight:inherit] tw:[font-style:inherit] tw:hover:bg-brand-bg',
                                i === hi && 'tw:bg-brand-bg',
                            )}
                            onMouseEnter={() => setHi(i)} onClick={() => pick(e)}>
                            <Who emp={e} sub={[e.id, e.role, e.dept].filter((x) => x && x !== '-').join(' · ')} size={28} />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

/** The small "x" that clears the chosen employee. */
function PickerX({ onClick }) {
    return <IconButton className="tw:[.su-pop_&]:size-[32px] tw:[.su-pop_&]:rounded-[8px]" onClick={onClick} aria-label="Change employee"><X size={15} /></IconButton>;
}

/** Labelled form field. */
export const Field = ({ label, hint, children, style }) => (
    <UiField label={label} hint={hint} style={style}>{children}</UiField>
);

/** Same as Field but not a <label> (for pickers that contain their own buttons). */
export const FieldBox = ({ label, hint, children, style }) => (
    <UiField as="div" label={label} hint={hint} style={style}>{children}</UiField>
);

export const Empty = ({ icon, title, children }) => (
    <UiEmpty icon={icon} title={title ?? ''}>{children}</UiEmpty>
);

/** Thin progress bar; tone good | warn (default: brand, good at 100 %). className: extra classes (e.g. tw:flex-1). */
export const Progress = ({ value, total, tone, className }) => {
    const pct = total ? Math.round((value / total) * 100) : 0;
    const t = tone || (pct === 100 ? 'good' : '');
    return (
        <div className={cn('tw:relative tw:h-[6px] tw:rounded-[999px] tw:bg-line2 tw:overflow-hidden tw:min-w-[60px]', className)} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <i className={cn('tw:absolute tw:inset-y-0 tw:left-0 tw:rounded-[inherit] tw:bg-brand tw:[transition:width_.3s]', t === 'good' && 'tw:bg-good', t === 'warn' && 'tw:bg-[#f79009]')} style={{ width: `${pct}%` }} />
        </div>
    );
};
