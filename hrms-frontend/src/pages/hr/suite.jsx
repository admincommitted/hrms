// Building blocks shared by the newer HR modules (see suite.css).
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Search, X } from 'lucide-react';
import { Avatar } from './shared';
import { useHRModule } from './context';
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

/** Avatar + name + one line under it. */
export function Who({ emp, empId, name, sub, size = 32 }) {
    const idx = useEmployeeIndex();
    const e = emp || (empId != null ? idx.get(empId) : null);
    const n = name || e?.name || (empId ? `Employee #${empId}` : '—');
    const s = sub !== undefined ? sub : [e?.role, e?.dept].filter((x) => x && x !== '-').join(' · ');
    return (
        <span className="su-who">
            <Avatar name={n} src={e?.photo} empKey={e?.empId} size={size} />
            <span><b>{n}</b>{s ? <small>{s}</small> : null}</span>
        </span>
    );
}

/** Side panel (variant="side") or centred dialog (variant="center"). Esc and backdrop close it. */
export function Panel({ title, sub, icon, onClose, footer, children, variant = 'side', wide = false, labelledBy }) {
    useEffect(() => {
        const esc = (e) => { if (e.key === 'Escape') onClose?.(); };
        document.addEventListener('keydown', esc);
        return () => document.removeEventListener('keydown', esc);
    }, [onClose]);
    const id = labelledBy || 'su-panel-title';
    return createPortal(
        <div className={`su-pop ${variant}${wide ? ' wide' : ''}`} role="dialog" aria-modal="true" aria-labelledby={id}>
            <div className="su-pop-bg" onClick={onClose} />
            <section className="su-panel">
                <header className="su-panel-head">
                    {icon}
                    <div>
                        <h2 id={id}>{title}</h2>
                        {sub ? <p>{sub}</p> : null}
                    </div>
                    <button type="button" className="su-icon-btn boxed" onClick={onClose} aria-label="Close"><X size={17} /></button>
                </header>
                <div className="su-panel-body">{children}</div>
                {footer ? <footer className="su-panel-foot">{footer}</footer> : null}
            </section>
        </div>,
        document.body,
    );
}

/** Search-and-pick one employee. value = emp_id (number) or ''. */
export function EmployeePicker({ value, onChange, exclude = [], placeholder = 'Search by name or code', autoFocus, filter }) {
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
            <div className="su-pick-chosen">
                <Who emp={chosen} sub={[chosen.id, chosen.role].filter(Boolean).join(' · ')} size={28} />
                <button type="button" className="su-icon-btn" onClick={() => onChange('')} aria-label="Change employee"><X size={15} /></button>
            </div>
        );
    }
    const pick = (e) => { onChange(Number(e.empId)); setQ(''); setOpen(false); };
    return (
        <div className="su-pick" ref={box}>
            <div className="su-field" style={{ position: 'relative' }}>
                <input className="su-free" type="text" value={q} autoFocus={autoFocus} placeholder={placeholder} aria-label={placeholder}
                    style={{ paddingLeft: 34 }}
                    onFocus={() => setOpen(true)}
                    onChange={(e) => { setQ(e.target.value); setOpen(true); setHi(0); }}
                    onKeyDown={(e) => {
                        if (e.key === 'ArrowDown') { e.preventDefault(); setHi((h) => Math.min(h + 1, list.length - 1)); }
                        if (e.key === 'ArrowUp') { e.preventDefault(); setHi((h) => Math.max(h - 1, 0)); }
                        if (e.key === 'Enter' && list[hi]) { e.preventDefault(); pick(list[hi]); }
                    }} />
                <Search size={15} style={{ position: 'absolute', left: 11, top: 12, color: 'var(--fl-subtle)' }} aria-hidden="true" />
            </div>
            {open && (
                <div className="su-pick-list" role="listbox">
                    {list.length === 0 && <div className="su-empty" style={{ padding: 14 }}>No one matches “{q}”.</div>}
                    {list.map((e, i) => (
                        <button key={e.empId} type="button" role="option" aria-selected={i === hi} className={i === hi ? 'is-on' : ''}
                            onMouseEnter={() => setHi(i)} onClick={() => pick(e)}>
                            <Who emp={e} sub={[e.id, e.role, e.dept].filter((x) => x && x !== '-').join(' · ')} size={28} />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

/** Labelled form field. */
export const Field = ({ label, hint, children, style }) => (
    <label className="su-field" style={style}>
        <span>{label}</span>
        {children}
        {hint ? <em>{hint}</em> : null}
    </label>
);

/** Same as Field but not a <label> (for pickers that contain their own buttons). */
export const FieldBox = ({ label, hint, children, style }) => (
    <div className="su-field" style={style}>
        <span>{label}</span>
        {children}
        {hint ? <em>{hint}</em> : null}
    </div>
);

export const Empty = ({ icon, title, children }) => (
    <div className="su-empty">{icon}<b>{title}</b>{children}</div>
);

export const Progress = ({ value, total, tone }) => {
    const pct = total ? Math.round((value / total) * 100) : 0;
    return <div className={`su-bar ${tone || (pct === 100 ? 'good' : '')}`} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${pct}%` }} /></div>;
};
