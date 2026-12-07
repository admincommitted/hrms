// Job › Job history
// Career timeline: joining, confirmation, promotions, transfers, increments.
import React, { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Trash2 } from 'lucide-react';
import { profileApi, fmtDate, inr, todayYmd } from '../profileApi';
import '../profile.css';

const EVENTS = {
    JOINING:       { label: 'Joined',              badge: 'brand' },
    CONFIRMATION:  { label: 'Confirmed',           badge: 'good' },
    PROMOTION:     { label: 'Promotion',           badge: 'good' },
    TRANSFER:      { label: 'Transfer',            badge: '' },
    INCREMENT:     { label: 'Increment',           badge: 'good' },
    REDESIGNATION: { label: 'Designation change',  badge: '' },
    OTHER:         { label: 'Other',               badge: '' },
};
// Which "from → to" fields each event needs
const SHOWS = {
    JOINING:       ['to_department', 'to_designation', 'to_location', 'new_ctc'],
    CONFIRMATION:  [],
    PROMOTION:     ['from_designation', 'to_designation', 'old_ctc', 'new_ctc'],
    TRANSFER:      ['from_department', 'to_department', 'from_location', 'to_location'],
    INCREMENT:     ['old_ctc', 'new_ctc'],
    REDESIGNATION: ['from_designation', 'to_designation'],
    OTHER:         ['from_department', 'to_department', 'from_designation', 'to_designation', 'from_location', 'to_location', 'old_ctc', 'new_ctc'],
};
const LABELS = {
    from_department: 'From department', to_department: 'To department',
    from_designation: 'From designation', to_designation: 'New designation',
    from_location: 'From location', to_location: 'To location',
    old_ctc: 'Old CTC (annual ₹)', new_ctc: 'New CTC (annual ₹)',
};

const tenure = (from) => {
    if (!from) return '—';
    const [y, m, d] = from.split('-').map(Number); const t = new Date();
    let months = (t.getFullYear() - y) * 12 + (t.getMonth() + 1 - m) - (t.getDate() < d ? 1 : 0);
    if (months < 0) return '—';
    const yrs = Math.floor(months / 12); months %= 12;
    return [yrs && `${yrs} yr${yrs > 1 ? 's' : ''}`, months && `${months} mo`].filter(Boolean).join(' ') || 'Less than a month';
};

export default function JobHistoryTab({ empId, current = {} }) {
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(null);
    const [adding, setAdding] = useState(null);
    const [err, setErr] = useState(null);
    const [busy, setBusy] = useState(false);

    const load = () => {
        setLoading(true); setLoadError(null);
        profileApi(`/${empId}/job-history`)
            .then(({ data }) => setRows(data || []))
            .catch((e) => setLoadError(e.message))
            .finally(() => setLoading(false));
    };
    useEffect(() => { if (empId) load(); }, [empId]); // eslint-disable-line react-hooks/exhaustive-deps

    const sorted = useMemo(() => [...rows].sort((a, b) => (a.effective_date < b.effective_date ? 1 : a.effective_date > b.effective_date ? -1 : 0)), [rows]);
    const joined = [...sorted].reverse().find((r) => r.event_type === 'JOINING');
    const lastOf = (t) => sorted.find((r) => r.event_type === t);
    const latestCtc = sorted.find((r) => r.new_ctc != null);

    if (!empId) return <div className="ep-body"><div className="ep-msg info">Save the employee first. Job history can be added after that.</div></div>;
    if (loading) return <div className="ep-body"><div className="ep-card"><div className="ep-empty">Loading job history…</div></div></div>;
    if (loadError) return <div className="ep-body"><div className="ep-msg error">{loadError} <button type="button" className="ep-link" onClick={load}>Try again</button></div></div>;

    const startAdd = () => {
        setErr(null);
        setAdding({
            event_type: 'PROMOTION', effective_date: todayYmd(),
            from_department: current.department || '', to_department: '',
            from_designation: current.designation || '', to_designation: '',
            from_location: current.location || '', to_location: '',
            old_ctc: latestCtc?.new_ctc ?? '', new_ctc: '', letter_ref: '', remarks: '',
        });
    };
    const set = (k, v) => setAdding((a) => ({ ...a, [k]: v }));
    const save = async () => {
        setBusy(true); setErr(null);
        const body = { event_type: adding.event_type, effective_date: adding.effective_date, letter_ref: adding.letter_ref, remarks: adding.remarks };
        SHOWS[adding.event_type].forEach((k) => { body[k] = adding[k]; });
        try {
            await profileApi(`/${empId}/job-history`, { method: 'POST', body });
            setAdding(null); toast.success('Added to job history'); load();
        } catch (e) { setErr(e); }
        finally { setBusy(false); }
    };
    const remove = async (r) => {
        if (!window.confirm(`Remove “${EVENTS[r.event_type]?.label || r.event_type}” of ${fmtDate(r.effective_date)} from the history?`)) return;
        try { await profileApi(`/${empId}/job-history/${r.history_id}`, { method: 'DELETE' }); toast.success('Entry removed'); load(); }
        catch (e) { toast.error(e.message); }
    };

    const pct = (a, b) => (a > 0 && b != null ? ((b - a) / a) * 100 : null);

    return (
        <div className="ep-body">
            <div className="ep-stats">
                <div className="ep-stat"><span>Joined</span><b>{fmtDate(joined?.effective_date)}</b></div>
                <div className="ep-stat"><span>With the company</span><b>{tenure(joined?.effective_date)}</b></div>
                <div className="ep-stat"><span>Last promotion</span><b>{fmtDate(lastOf('PROMOTION')?.effective_date)}</b>{lastOf('PROMOTION')?.to_designation && <small>{lastOf('PROMOTION').to_designation}</small>}</div>
                <div className="ep-stat"><span>Current CTC (recorded)</span><b>{inr(latestCtc?.new_ctc)}</b>{latestCtc && <small>since {fmtDate(latestCtc.effective_date)}</small>}</div>
            </div>

            <section className="ep-card" aria-labelledby="ep-job-h">
                <div className="ep-card-head">
                    <div>
                        <h3 id="ep-job-h">Career timeline</h3>
                        <p>Every change in role, place or pay, newest first. Letters and appraisals refer to these entries.</p>
                    </div>
                    {!adding && <button type="button" className="ep-btn primary" onClick={startAdd}><Plus size={16} /> Add event</button>}
                </div>

                {adding && (
                    <div className="ep-card-body" style={{ borderBottom: '1px solid #f0f0f0', marginBottom: 6 }}>
                        {err && <div className="ep-msg error" role="alert" style={{ marginBottom: 12 }}><div><b>{err.message}</b>{err.details && err.details.length > 1 && <ul>{err.details.slice(1).map((d) => <li key={d}>{d}</li>)}</ul>}</div></div>}
                        <div className="ep-form">
                            <div className="ep-field"><label htmlFor="jh-type">What happened</label>
                                <select id="jh-type" value={adding.event_type} onChange={(e) => set('event_type', e.target.value)}>
                                    {Object.entries(EVENTS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                                </select>
                            </div>
                            <div className="ep-field"><label htmlFor="jh-date">Effective date</label><input id="jh-date" type="date" value={adding.effective_date} onChange={(e) => set('effective_date', e.target.value)} /></div>
                            {SHOWS[adding.event_type].map((k) => (
                                <div className="ep-field" key={k}>
                                    <label htmlFor={`jh-${k}`}>{LABELS[k]}</label>
                                    <input id={`jh-${k}`} value={adding[k]} inputMode={/ctc/.test(k) ? 'numeric' : undefined} onChange={(e) => set(k, /ctc/.test(k) ? e.target.value.replace(/[^0-9]/g, '') : e.target.value)} />
                                    {k === 'new_ctc' && adding.old_ctc && adding.new_ctc && <span className="hint">{(() => { const p = pct(Number(adding.old_ctc), Number(adding.new_ctc)); return p == null ? '' : `${p >= 0 ? '+' : ''}${p.toFixed(1)}% change`; })()}</span>}
                                </div>
                            ))}
                            <div className="ep-field"><label htmlFor="jh-ref">Letter reference</label><input id="jh-ref" value={adding.letter_ref} placeholder="e.g. HR/PRM/2026/014" onChange={(e) => set('letter_ref', e.target.value)} /></div>
                            <div className="ep-field wide"><label htmlFor="jh-rem">Remarks</label><textarea id="jh-rem" value={adding.remarks} onChange={(e) => set('remarks', e.target.value)} /></div>
                        </div>
                        <div className="ep-actions" style={{ marginTop: 14 }}>
                            <button type="button" className="ep-btn primary" disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Add to history'}</button>
                            <button type="button" className="ep-btn" onClick={() => { setAdding(null); setErr(null); }}>Cancel</button>
                        </div>
                    </div>
                )}

                <div className="ep-card-body">
                    {sorted.length === 0 ? <div className="ep-empty">No history yet. Add the joining entry first.</div> : (
                        <ol className="ep-timeline">
                            {sorted.map((r, i) => {
                                const ev = EVENTS[r.event_type] || EVENTS.OTHER;
                                const change = pct(r.old_ctc, r.new_ctc);
                                const lines = [];
                                if (r.from_designation || r.to_designation) lines.push(['Designation', r.from_designation, r.to_designation]);
                                if (r.from_department || r.to_department) lines.push(['Department', r.from_department, r.to_department]);
                                if (r.from_location || r.to_location) lines.push(['Location', r.from_location, r.to_location]);
                                return (
                                    <li key={r.history_id || `d-${i}`} className="ep-tl-item">
                                        <span className={`ep-tl-dot ${r.event_type}`} aria-hidden="true" />
                                        <span className="ep-tl-date">{fmtDate(r.effective_date)}</span>
                                        <div className="ep-tl-main">
                                            <div className="ep-tl-title"><span className={`ep-badge ${ev.badge}`}>{ev.label}</span>{r.derived && <span className="ep-tl-meta">from the employee record</span>}</div>
                                            {lines.map(([what, a, b]) => (
                                                <div className="ep-tl-line" key={what}>{what}: {a && <>{a}<span className="arrow" aria-label="to">→</span></>}<b>{b || '—'}</b></div>
                                            ))}
                                            {(r.old_ctc != null || r.new_ctc != null) && (
                                                <div className="ep-tl-line">CTC: {r.old_ctc != null && <>{inr(r.old_ctc)}<span className="arrow" aria-label="to">→</span></>}<b>{inr(r.new_ctc)}</b>
                                                    {change != null && <span className="up" style={change < 0 ? { color: 'var(--fl-bad, #c50f1f)' } : undefined}>{change >= 0 ? '+' : ''}{change.toFixed(1)}%</span>}
                                                </div>
                                            )}
                                            {(r.remarks || r.letter_ref) && <div className="ep-tl-meta">{[r.remarks, r.letter_ref && `Letter ${r.letter_ref}`].filter(Boolean).join(' · ')}</div>}
                                        </div>
                                        <span>{r.history_id && <button type="button" className="ep-icon-btn" aria-label={`Remove ${ev.label} of ${fmtDate(r.effective_date)}`} title="Remove" onClick={() => remove(r)}><Trash2 size={15} /></button>}</span>
                                    </li>
                                );
                            })}
                        </ol>
                    )}
                </div>
            </section>
        </div>
    );
}
