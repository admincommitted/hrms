// PunchDrawer — fix a day's punches (late mark dispute / missing punch / manual edit).
// Side panel: who and which day, shift, punch in/out side by side with live checks,
// worked hours and overtime, a note with full-text quick reasons, and Save.
import { AlarmClock, AlertCircle, Check, CheckCircle2, Clock4, LogIn, LogOut, X } from 'lucide-react';
import ReactDOM from 'react-dom';
import { useEffect, useState } from 'react';
import { Avatar } from '../../hr/shared';
import { REASONS, SHIFT_END, SHIFT_HOURS, SHIFT_START, calcOT, calcWorkedMins, isLate, minutesToHM, timeToMinutes } from '../shared';
import './punch-drawer.css';

// 12 → "12 min", 75 → "1h 15m"
const dur = (m) => (m < 60 ? `${m} min` : minutesToHM(m));

const KIND = {
    'Late Mark Ticket': { title: 'Late mark dispute', tone: 'amber', icon: AlertCircle },
    'Missing Punch':    { title: 'Missing punch',     tone: 'red',   icon: Clock4 },
};

function PunchDrawer({ emp, onClose, onSave }) {
    const [punchIn,  setPunchIn]  = useState(emp.p_in  || '');
    const [punchOut, setPunchOut] = useState(emp.p_out || '');
    const [reason,   setReason]   = useState('');
    const worked = calcWorkedMins(punchIn, punchOut);
    const ot     = calcOT(punchIn, punchOut);
    const kind   = KIND[emp.type] || { title: 'Edit punches', tone: 'blue', icon: Clock4 };
    const KindIcon = kind.icon;

    const lateBy  = punchIn && isLate(punchIn) ? timeToMinutes(punchIn) - timeToMinutes(SHIFT_START) : 0;
    const earlyBy = punchOut && timeToMinutes(punchOut) < timeToMinutes(SHIFT_END) ? timeToMinutes(SHIFT_END) - timeToMinutes(punchOut) : 0;
    const outBeforeIn = !!(punchIn && punchOut && timeToMinutes(punchOut) <= timeToMinutes(punchIn));

    useEffect(() => {
        const esc = (e) => { if (e.key === 'Escape') onClose(); };
        document.addEventListener('keydown', esc);
        return () => document.removeEventListener('keydown', esc);
    }, [onClose]);

    const save = () => { onSave && onSave({ punchIn, punchOut, reason }); onClose(); };

    return ReactDOM.createPortal(
        <div className="pd-wrap" role="dialog" aria-modal="true" aria-labelledby="pd-title">
            <div className="pd-backdrop" onClick={onClose} />
            <aside className="pd">
                {/* Header */}
                <header className="pd-head">
                    <span className={`pd-kind ${kind.tone}`}><KindIcon size={18} /></span>
                    <div className="pd-head-text">
                        <h2 id="pd-title">{kind.title}</h2>
                        <p>{emp.date || ''}</p>
                    </div>
                    <button type="button" className="pd-x" onClick={onClose} aria-label="Close"><X size={18} /></button>
                </header>

                <div className="pd-body">
                    {/* Who */}
                    <div className="pd-who">
                        <Avatar name={emp.name} size={40} />
                        <div className="pd-who-text">
                            <b>{emp.name}</b>
                            <span>{[emp.code || emp.id, emp.dept].filter(Boolean).join(' · ')}</span>
                        </div>
                        <span className="pd-shift"><AlarmClock size={14} /> {SHIFT_START} – {SHIFT_END}</span>
                    </div>

                    {/* Punches */}
                    <section className="pd-sec">
                        <h3>Punches</h3>
                        <div className="pd-times">
                            <label className="pd-field">
                                <span className="pd-lbl"><LogIn size={14} /> Punch in</span>
                                <input type="time" value={punchIn} onChange={(e) => setPunchIn(e.target.value)} className={lateBy ? 'warn' : ''} />
                                <span className={`pd-hint ${lateBy ? 'warn' : punchIn ? 'ok' : ''}`}>
                                    {!punchIn ? 'Not recorded' : lateBy ? `Late by ${dur(lateBy)}` : 'On time'}
                                </span>
                            </label>
                            <label className="pd-field">
                                <span className="pd-lbl"><LogOut size={14} /> Punch out</span>
                                <input type="time" value={punchOut} onChange={(e) => setPunchOut(e.target.value)} className={outBeforeIn ? 'bad' : earlyBy ? 'warn' : ''} />
                                <span className={`pd-hint ${outBeforeIn ? 'bad' : earlyBy ? 'warn' : punchOut ? 'ok' : ''}`}>
                                    {!punchOut ? 'Not recorded' : outBeforeIn ? 'Must be after punch in' : earlyBy ? `Left ${dur(earlyBy)} early` : 'Full day'}
                                </span>
                            </label>
                        </div>

                        <div className="pd-stats">
                            <div className={`pd-stat ${worked != null && !outBeforeIn ? 'good' : ''}`}>
                                <span>Worked</span>
                                <b>{worked != null && !outBeforeIn ? minutesToHM(worked) : '—'}</b>
                            </div>
                            <div className={`pd-stat ${ot > 0 && !outBeforeIn ? 'good' : ''}`}>
                                <span>Overtime</span>
                                <b>{ot > 0 && !outBeforeIn ? minutesToHM(ot) : '—'}</b>
                            </div>
                            <div className="pd-stat">
                                <span>Shift</span>
                                <b>{SHIFT_HOURS}h</b>
                            </div>
                        </div>
                    </section>

                    {/* Reason */}
                    <section className="pd-sec">
                        <h3><label htmlFor="pd-reason">Reason</label></h3>
                        <textarea id="pd-reason" rows={3} value={reason} onChange={(e) => setReason(e.target.value)}
                            placeholder="Why are the punches being changed? Pick a reason below or type your own." />
                        <div className="pd-reasons" role="listbox" aria-label="Quick reasons">
                            {REASONS.map((r) => (
                                <button key={r} type="button" role="option" aria-selected={reason === r}
                                    className={reason === r ? 'is-on' : ''} onClick={() => setReason(reason === r ? '' : r)}>
                                    <span className="pd-dot">{reason === r && <Check size={12} />}</span>
                                    <span>{r}</span>
                                </button>
                            ))}
                        </div>
                    </section>
                </div>

                {/* Footer */}
                <footer className="pd-foot">
                    <button type="button" className="pd-btn" onClick={onClose}>Cancel</button>
                    <button type="button" className="pd-btn primary" onClick={save} disabled={outBeforeIn}>
                        <CheckCircle2 size={17} /> Update &amp; resolve
                    </button>
                </footer>
            </aside>
        </div>,
        document.body
    );
}
export default PunchDrawer;
