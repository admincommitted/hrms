// The first three columns of every attendance view: checkbox · # · employee.
// One component so the employee column has the same width, position and row height
// in Daily, Timesheet, Status calendar and Monthly summary (they used to differ).
import { Avatar } from '../hr/shared';

const shiftName = (s) => {
    const t = String(s || 'General').trim().replace(/\s*shift$/i, '') || 'General';
    return t.charAt(0).toUpperCase() + t.slice(1).toLowerCase();
};

export function LeadHead({ allChecked = false, onToggleAll }) {
    return (
        <>
            <th className="att-lead att-lead-chk">
                {onToggleAll && <input type="checkbox" checked={allChecked} onChange={onToggleAll} aria-label="Select all" />}
            </th>
            <th className="att-lead att-lead-num">#</th>
            <th className="att-lead att-lead-emp">Employee</th>
        </>
    );
}

/**
 * emp      row object (name, dept, code or id)
 * shift    shift code/name, e.g. 'GENERAL' or 'NIGHT' (defaults to emp.shift_name / General)
 * late     number of late marks this month (0 hides the chip)
 * alert    true when the late marks break policy (red chip + warning sign)
 * rowBg    background for the sticky cells, so they match a highlighted row
 */
export function LeadCells({ emp, index, checked = false, onToggle, shift, late = 0, alert = false, rowBg }) {
    const sh = emp.shift_name || shift || emp.shift || 'General';   // the employee's assigned shift wins, so every view shows the same name
    const night = String(sh).toUpperCase() === 'NIGHT';
    const code = emp.code || emp.emp_code || emp.id;
    const bg = rowBg ? { background: rowBg } : undefined;
    return (
        <>
            <td className="att-lead att-lead-chk" style={bg}>
                {onToggle && <input type="checkbox" checked={checked} onChange={onToggle} aria-label={`Select ${emp.name}`} />}
            </td>
            <td className="att-lead att-lead-num" style={bg}>{index + 1}</td>
            <td className="att-lead att-lead-emp" style={bg}>
                <div className="att-who">
                    <Avatar name={emp.name} size={36} />
                    <div className="att-who-text">
                        <div className="att-name">
                            {emp.name}
                            {alert && <span className="att-warn" title="Late more than 3 times this month">⚠</span>}
                        </div>
                        <div className="att-sub">{[code, emp.dept].filter(Boolean).join(' · ')}</div>
                        <div className="att-tags">
                            <span className={`att-chip ${night ? 'night' : 'day'}`}>{shiftName(sh)}</span>
                            {late > 0 && <span className={`att-chip late${alert ? ' bad' : ''}`}>Late · {late}</span>}
                        </div>
                    </div>
                </div>
            </td>
        </>
    );
}
