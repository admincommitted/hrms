import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ChevronUp, ChevronDown, GripVertical, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';

// The panel sits on <body>, outside the HR shell, so only the global rules of index.css meet it: they style the
// <label> (size / colour / weight), the focused <select> and the hover look of the buttons - the classes below leave
// those properties to them.
const FOCUS = (offset) => cn('tw:focus-visible:[outline:2px_solid_var(--fl-brand,#2563eb)]', offset);
const ORDER_BTN = cn('tw:w-[26px] tw:h-[16px] tw:[border:0] tw:bg-transparent tw:text-[#64748b] tw:cursor-pointer tw:grid tw:place-items-center tw:rounded-[4px]',
  'tw:enabled:hover:bg-[#e2e8f0] tw:enabled:hover:text-[#0f172a] tw:disabled:opacity-[0.3] tw:disabled:cursor-default', FOCUS('tw:focus-visible:outline-offset-1'));
const FOOT_BTN = cn('tw:inline-flex tw:items-center tw:gap-[7px] tw:h-[40px] tw:py-0 tw:px-[16px] tw:rounded-[10px] tw:text-[13px] tw:font-medium tw:cursor-pointer', FOCUS('tw:focus-visible:outline-offset-2'));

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
    <li className="tw:flex tw:items-center tw:gap-[8px] tw:pt-[8px] tw:pr-[8px] tw:pb-[8px] tw:pl-[6px] tw:bg-[#fff] tw:[border-bottom:1px_solid_#eef2f7] tw:last:[border-bottom:0] tw:hover:bg-[#f8fafc]" {...dragProps}>
      <span className="tw:text-[#a3b1c4] tw:cursor-grab tw:inline-flex" aria-hidden="true"><GripVertical size={15} /></span>
      <label className="tw:flex-1 tw:flex tw:items-center tw:gap-[9px] tw:cursor-pointer tw:min-w-0">
        <input type="checkbox" className={cn('tw:w-[16px] tw:h-[16px] tw:accent-[var(--fl-brand,#2563eb)] tw:m-0 tw:shrink-0', FOCUS('tw:focus-visible:outline-offset-1'))} checked={item.on} onChange={onToggle} />
        <span className={cn('tw:text-[13.5px] tw:font-medium tw:whitespace-nowrap tw:overflow-hidden tw:text-ellipsis', !item.on && 'tw:text-[#94a3b8]')}>{label}</span>
        {hint && <span className="tw:hidden">{hint}</span>}
      </label>
      {children}
      <span className="tw:inline-flex tw:flex-col">
        <button type="button" className={ORDER_BTN} onClick={() => onMove(index - 1)} disabled={index === 0} aria-label={`Move ${label} up`}><ChevronUp size={15} /></button>
        <button type="button" className={ORDER_BTN} onClick={() => onMove(index + 1)} disabled={index === count - 1} aria-label={`Move ${label} down`}><ChevronDown size={15} /></button>
      </span>
    </li>
  );
}

function SortableList({ items, labels, hints, onChange, renderExtra }) {
  const [dragFrom, setDragFrom] = useState(null);
  return (
    <ul className="tw:list-none tw:m-0 tw:p-0 tw:[border:1px_solid_#e5eaf1] tw:rounded-[12px] tw:overflow-hidden">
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

const SECTION = 'tw:mt-[16px]';
const H3 = 'tw:flex tw:justify-between tw:items-baseline tw:mt-0 tw:mx-0 tw:mb-[8px] tw:text-[13px] tw:font-semibold tw:text-[#1e293b]';
const H3_NOTE = 'tw:text-[12px] tw:font-medium tw:text-[#64748b]';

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
    <div className="tw:fixed tw:inset-0 tw:z-[3000] tw:bg-[rgba(15,23,42,0.32)] tw:flex tw:justify-end" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <aside className="tw:w-[min(420px,100vw)] tw:h-full tw:bg-[#fff] tw:text-[#1e293b] tw:flex tw:flex-col tw:[box-shadow:-12px_0_32px_rgba(15,23,42,0.18)] tw:[animation:dc-in_180ms_ease-out] tw:motion-reduce:[animation:none]" role="dialog" aria-modal="true" aria-labelledby="dc-title" ref={panelRef}>
        <header className="tw:flex tw:gap-[12px] tw:items-start tw:justify-between tw:pt-[20px] tw:px-[22px] tw:pb-[16px] tw:[border-bottom:1px_solid_#e5eaf1]">
          <div>
            <h2 id="dc-title" className="tw:mt-0 tw:mx-0 tw:mb-[4px] tw:text-[17px] tw:font-semibold">Customize dashboard</h2>
            <p className="tw:m-0 tw:text-[12.5px] tw:leading-[1.5] tw:text-[#64748b]">Choose what you see and in which order. Changes show right away and are saved for you.</p>
          </div>
          <button type="button" className="tw:shrink-0 tw:w-[34px] tw:h-[34px] tw:[border:0] tw:rounded-[8px] tw:bg-transparent tw:text-[#64748b] tw:cursor-pointer tw:grid tw:place-items-center tw:hover:bg-[#f1f5f9] tw:hover:text-[#1e293b]" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </header>

        <div className="tw:flex-1 tw:overflow-y-auto tw:pt-[8px] tw:px-[22px] tw:pb-[20px]">
          <section className={SECTION}>
            <h3 className={H3}>Key figures <span className={H3_NOTE}>{shownKpis} of {layout.kpis.length} shown</span></h3>
            <SortableList items={layout.kpis} labels={kpiLabels} onChange={(kpis) => onChange({ ...layout, kpis })} />
          </section>

          <section className={SECTION}>
            <h3 className={H3}>Panels <span className={H3_NOTE}>{shownWidgets} of {layout.widgets.length} shown</span></h3>
            <SortableList
              items={layout.widgets}
              labels={widgetLabels}
              hints={widgetHints}
              onChange={(widgets) => onChange({ ...layout, widgets })}
              renderExtra={(w) => (
                <select
                  className="tw:h-[30px] tw:py-0 tw:px-[6px] tw:[border:1px_solid_#d5dde8] tw:focus:[border-color:var(--primary-color-start,#3b82f6)] tw:rounded-[6px] tw:bg-[#fff] tw:text-[12.5px] tw:text-[#1e293b] tw:cursor-pointer tw:disabled:opacity-[0.45] tw:disabled:cursor-default tw:focus-visible:[outline:2px_solid_var(--fl-brand,#2563eb)] tw:focus-visible:outline-offset-1"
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

        <footer className="tw:flex tw:justify-between tw:gap-[10px] tw:py-[14px] tw:px-[22px] tw:[border-top:1px_solid_#e5eaf1] tw:bg-[#fbfcfe]">
          <button type="button" className={cn(FOOT_BTN, 'tw:[border:1px_solid_#d5dde8] tw:bg-[#fff] tw:text-[#334155] tw:hover:border-[#94a3b8]')} onClick={() => onChange(DEFAULT_DASH_LAYOUT)}>
            <RotateCcw size={14} /> Reset to default
          </button>
          <button type="button" className={cn(FOOT_BTN, 'tw:[border:0] tw:bg-[var(--fl-brand,#2563eb)] tw:text-[#fff] tw:hover:bg-[var(--fl-brand-hover,#1d4ed8)]')} onClick={onClose}>Done</button>
        </footer>
      </aside>
    </div>,
    document.body
  );
}
