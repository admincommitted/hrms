import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ChevronUp, ChevronDown, GripVertical, RotateCcw } from 'lucide-react';

/*
 * HR dashboard layout: which key figures and panels are shown, their order and panel width.
 * Saved per user in this browser (it is a personal view preference, not shared data).
 */
export const DEFAULT_DASH_LAYOUT = {
  kpis: ['employees', 'present', 'leave', 'payroll', 'vacancies', 'appraisals', 'loans', 'notice'].map((id, i) => ({ id, on: i < 4 })),
  widgets: [
    { id: 'week', on: true, size: 2 },
    { id: 'quick', on: true, size: 1 },
    { id: 'approvals', on: true, size: 2 },
    { id: 'offtoday', on: true, size: 1 },
    { id: 'notices', on: true, size: 1 },
    { id: 'birthdays', on: true, size: 1 },
    { id: 'confirmations', on: true, size: 1 },
    { id: 'holidays', on: true, size: 1 },
    { id: 'anniversaries', on: true, size: 1 },
    { id: 'joiners', on: true, size: 1 },
  ],
};

const storageKey = () => {
  try { return 'hrmsDashLayout.v3:' + ((JSON.parse(localStorage.getItem('user') || '{}') || {}).username || 'default'); }
  catch { return 'hrmsDashLayout.v3:default'; }
};

// Merge a saved layout with the defaults so new widgets appear and removed ones disappear.
const merge = (saved, defaults) => {
  const known = new Map(defaults.map((d) => [d.id, d]));
  const out = (saved || []).filter((s) => s && known.has(s.id)).map((s) => ({ ...known.get(s.id), ...s }));
  defaults.forEach((d, i) => { if (!out.some((o) => o.id === d.id)) out.splice(Math.min(i, out.length), 0, { ...d }); });
  return out;
};

export const loadDashLayout = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey()) || 'null');
    if (!saved) return DEFAULT_DASH_LAYOUT;
    return { kpis: merge(saved.kpis, DEFAULT_DASH_LAYOUT.kpis), widgets: merge(saved.widgets, DEFAULT_DASH_LAYOUT.widgets) };
  } catch { return DEFAULT_DASH_LAYOUT; }
};

export const saveDashLayout = (layout) => {
  try { localStorage.setItem(storageKey(), JSON.stringify(layout)); } catch { /* storage unavailable: layout lasts for this visit */ }
};

const SIZES = [
  { value: 1, label: 'Small' },
  { value: 2, label: 'Wide' },
  { value: 3, label: 'Full' },
];

const move = (list, from, to) => {
  if (to < 0 || to >= list.length || from === to) return list;
  const next = list.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
};

function Row({ item, index, count, label, hint, onToggle, onMove, dragProps, children }) {
  return (
    <li className={`dc-row${item.on ? '' : ' is-off'}`} {...dragProps}>
      <span className="dc-grip" aria-hidden="true"><GripVertical size={15} /></span>
      <label className="dc-check">
        <input type="checkbox" checked={item.on} onChange={onToggle} />
        <span className="dc-name">{label}</span>
        {hint && <span className="dc-hint">{hint}</span>}
      </label>
      {children}
      <span className="dc-order">
        <button type="button" onClick={() => onMove(index - 1)} disabled={index === 0} aria-label={`Move ${label} up`}><ChevronUp size={15} /></button>
        <button type="button" onClick={() => onMove(index + 1)} disabled={index === count - 1} aria-label={`Move ${label} down`}><ChevronDown size={15} /></button>
      </span>
    </li>
  );
}

function SortableList({ items, labels, hints, onChange, renderExtra }) {
  const [dragFrom, setDragFrom] = useState(null);
  return (
    <ul className="dc-list">
      {items.map((item, i) => (
        <Row
          key={item.id}
          item={item}
          index={i}
          count={items.length}
          label={labels[item.id] || item.id}
          hint={hints && hints[item.id]}
          onToggle={() => onChange(items.map((x) => (x.id === item.id ? { ...x, on: !x.on } : x)))}
          onMove={(to) => onChange(move(items, i, to))}
          dragProps={{
            draggable: true,
            onDragStart: (e) => { setDragFrom(i); e.dataTransfer.effectAllowed = 'move'; },
            onDragOver: (e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; },
            onDrop: (e) => { e.preventDefault(); if (dragFrom !== null) onChange(move(items, dragFrom, i)); setDragFrom(null); },
            onDragEnd: () => setDragFrom(null),
          }}
        >
          {renderExtra && renderExtra(item)}
        </Row>
      ))}
    </ul>
  );
}

export default function DashboardCustomizer({ open, layout, onChange, onClose, kpiLabels, widgetLabels, widgetHints }) {
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const first = panelRef.current && panelRef.current.querySelector('input, button');
    if (first) first.focus();
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const shownKpis = layout.kpis.filter((k) => k.on).length;
  const shownWidgets = layout.widgets.filter((w) => w.on).length;

  return createPortal(
    <div className="dc-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <aside className="dc-panel" role="dialog" aria-modal="true" aria-labelledby="dc-title" ref={panelRef}>
        <header className="dc-head">
          <div>
            <h2 id="dc-title">Customize dashboard</h2>
            <p>Choose what you see and in which order. Changes show right away and are saved for you.</p>
          </div>
          <button type="button" className="dc-icon" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </header>

        <div className="dc-body">
          <section>
            <h3>Key figures <span>{shownKpis} of {layout.kpis.length} shown</span></h3>
            <SortableList items={layout.kpis} labels={kpiLabels} onChange={(kpis) => onChange({ ...layout, kpis })} />
          </section>

          <section>
            <h3>Panels <span>{shownWidgets} of {layout.widgets.length} shown</span></h3>
            <SortableList
              items={layout.widgets}
              labels={widgetLabels}
              hints={widgetHints}
              onChange={(widgets) => onChange({ ...layout, widgets })}
              renderExtra={(w) => (
                <select
                  className="dc-size"
                  value={w.size}
                  disabled={!w.on}
                  aria-label={`Width of ${widgetLabels[w.id]}`}
                  onChange={(e) => onChange({ ...layout, widgets: layout.widgets.map((x) => (x.id === w.id ? { ...x, size: Number(e.target.value) } : x)) })}
                >
                  {SIZES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              )}
            />
          </section>
        </div>

        <footer className="dc-foot">
          <button type="button" className="dc-btn dc-btn-ghost" onClick={() => onChange(DEFAULT_DASH_LAYOUT)}>
            <RotateCcw size={14} /> Reset to default
          </button>
          <button type="button" className="dc-btn dc-btn-primary" onClick={onClose}>Done</button>
        </footer>
      </aside>
    </div>,
    document.body
  );
}
