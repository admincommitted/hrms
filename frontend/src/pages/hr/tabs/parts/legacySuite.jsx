// The old su-* markup of the suite helpers, for the tabs not yet moved to Tailwind (Learning, Performance,
// Timesheets, Rules): their page CSS still targets .su-who / .su-bar / .su-field / .su-panel-foot. Remove this file
// once those tabs use pages/hr/suite.jsx and components/ui.
import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { Avatar } from '../../shared';
import { useEmployeeIndex } from '../../suite';
import '../../suite.css';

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

export const Field = ({ label, hint, children, style }) => (
    <label className="su-field" style={style}>
        <span>{label}</span>
        {children}
        {hint ? <em>{hint}</em> : null}
    </label>
);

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
