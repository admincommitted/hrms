import { CalendarClock, CalendarDays, ChevronLeft, ChevronRight, Clock, FileSpreadsheet, LayoutList, Search, Table2, Timer } from 'lucide-react';
import './attendance/attendance.css';

// Tab label + icon for each attendance view (views are keyed by their original names)
const VIEW_META = {
    'DAILY VIEW':                 { label: 'Daily',              icon: LayoutList },
    'MONTHLY TIMESHEET (IN/OUT)': { label: 'Timesheet (in/out)', icon: Timer },
    'MONTHLY CALENDAR (STATUS)':  { label: 'Status calendar',    icon: CalendarDays },
    'MONTHLY SUMMARY (PAYROLL)':  { label: 'Monthly summary',    icon: Table2 },
    'SHIFT ROSTER':               { label: 'Shift roster',       icon: CalendarClock },
};
import { useEffect, useRef, useState } from 'react';
import PunchDrawer from './attendance/components/PunchDrawer';
import RosterView from './attendance/RosterView';
import { SHIFT_END, SHIFT_HOURS, SHIFT_START, STATUS_CONFIG, calcOT, calcWorkedMins, isLate, minutesToHM } from './attendance/shared';
import { attendanceApi } from '../services/hrms.service';
import MonthlyTimesheetInOutTab from './attendance/tabs/MonthlyTimesheetInOutTab';
import DailyViewTab from './attendance/tabs/DailyViewTab';
import MonthlySummaryPayrollTab from './attendance/tabs/MonthlySummaryPayrollTab';
import MonthlyCalendarStatusTab from './attendance/tabs/MonthlyCalendarStatusTab';
import BulkModal from './attendance/parts/BulkModal';
import { AttendanceContext } from './attendance/context';

// --- Main Component -----------------------------------------------------------

export default function AttendanceTab({ employees = [], onStatsUpdate }) {

    const [view,         setView]         = useState('MONTHLY TIMESHEET (IN/OUT)');

    const [punchDrawer,  setPunchDrawer]  = useState(null);

    const [currentDate,  setCurrentDate]  = useState(() => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); });
    const [monthlyMatrix, setMonthlyMatrix] = useState({});

    const [search,       setSearch]       = useState('');

    const [deptFilter,   setDeptFilter]   = useState('All');

    const [statusFilter, setStatusFilter] = useState('All');

    const [viewOpen,     setViewOpen]     = useState(false);

    const viewRef = useRef(null);

    // --- API state ---------------------------------------------------------
    const [dailyData,    setDailyData]    = useState(null);
    const [summaryStats, setSummaryStats] = useState(null);
    const [loading,      setLoading]      = useState(false);
    const [apiError,     setApiError]     = useState('');

    const [departments, setDepartments] = useState([]);

    // --- Fetch departments from HR Settings --------------------------------
    useEffect(() => {
        const token = localStorage.getItem('token');
        fetch('/api/hr-masters/departments', { headers: { Authorization: 'Bearer ' + token } })
            .then(r => r.json())
            .then(res => { if (res.success) setDepartments(res.data || []); })
            .catch(() => {});
    }, []);

    // --- Fetch daily attendance from API -----------------------------------
    useEffect(() => {
        if (view !== 'DAILY VIEW') return;
        // Local calendar date (toISOString() would shift it to the previous day in India, UTC+5:30)
        const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`;
        setLoading(true);
        setApiError('');
        attendanceApi.getDaily({ date: dateStr })
            .then(res => {
                const rows = Array.isArray(res.data) ? res.data : [];
                const byEmpId = new Map(employees.map(e => [String(e.empId ?? e.emp_id), e]));
                const mapped = rows.map(r => ({
                    id:    r.emp_id    || r.employee_id   || r.id    || '',
                    code:  r.emp_code  || byEmpId.get(String(r.emp_id ?? r.employee_id ?? r.id))?.id || '',
                    shift_name: r.shift_name || byEmpId.get(String(r.emp_id ?? r.employee_id ?? r.id))?.shift_name || '',
                    name:  r.emp_name  || r.employee_name || r.full_name || r.name  || '',
                    dept:  r.dept_name || r.department    || r.dept  || '',
                    p_in:  r.punch_in  || r.check_in      || r.p_in  || '',
                    p_out: r.punch_out || r.check_out     || r.p_out || '',
                }));
                setDailyData(mapped);
            })
            .catch(err => {
                console.error('[AttendanceTab] getDaily error:', err);
                setApiError('Could not load attendance data. Showing local data.');
                setDailyData(null);
            })
            .finally(() => setLoading(false));
    }, [view, currentDate, employees]);

    // --- Fetch summary stats (present / absent / late / on-leave) ----------
    useEffect(() => {
        attendanceApi.getSummary()
            .then(res => {
                const d = res.data || {};
                setSummaryStats({
                    present: d.present  ?? d.total_present  ?? 0,
                    absent:  d.absent   ?? d.total_absent   ?? 0,
                    late:    d.late     ?? d.total_late     ?? 0,
                    onLeave: d.on_leave ?? d.total_on_leave ?? 0,
                });
            })
            .catch(err => console.warn('[AttendanceTab] getSummary error:', err));
    }, []);

    // --- Fetch monthly matrix ----------------------------------------------
    useEffect(() => {
        // Every monthly view reads the same matrix. Clear it first so the old month never shows
        // under the new month's heading, and ignore answers that arrive after the month changed again.
        if (view === 'DAILY VIEW') return undefined;
        let stale = false;
        setMonthlyMatrix({});
        attendanceApi.getMonthlyMatrix({ month: currentDate.getMonth() + 1, year: currentDate.getFullYear() })
            .then(res => { if (!stale) setMonthlyMatrix(res && res.success && res.data ? res.data : {}); })
            .catch(err => { if (!stale) { setMonthlyMatrix({}); console.warn('[AttendanceTab] getMonthlyMatrix error:', err); } });
        return () => { stale = true; };
    }, [view, currentDate]);

    // Close dropdown on outside click

    useEffect(() => {

        const handler = (e) => { if (viewRef.current && !viewRef.current.contains(e.target)) setViewOpen(false); };

        document.addEventListener('mousedown', handler);

        return () => document.removeEventListener('mousedown', handler);

    }, []);

    const generateDays = () => {

        const year = currentDate.getFullYear();

        const month = currentDate.getMonth();

        const daysInMonth = new Date(year, month + 1, 0).getDate();

        return Array.from({ length: daysInMonth }, (_, i) => i + 1);

    };

    const handlePrev = () => {

        const d = new Date(currentDate);

        if (view === 'DAILY VIEW') d.setDate(d.getDate() - 1); else d.setMonth(d.getMonth() - 1);

        setCurrentDate(d);

    };

    const handleNext = () => {

        const d = new Date(currentDate);

        if (view === 'DAILY VIEW') d.setDate(d.getDate() + 1); else d.setMonth(d.getMonth() + 1);

        setCurrentDate(d);

    };

    const formatMonth = (d) => d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    const formatDate  = (d) => d.toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' });

    // Filtered employees

    const dataSource = (view === 'DAILY VIEW' && dailyData !== null) ? dailyData : employees;
    const filtered = dataSource.filter(emp => {

        const matchSearch = emp.name.toLowerCase().includes(search.toLowerCase()) || emp.id.toLowerCase().includes(search.toLowerCase());

        const matchDept   = !deptFilter || deptFilter === 'All' || emp.dept === deptFilter;
        // Status filter applies to the daily view only
        const st = view !== 'DAILY VIEW' || statusFilter === 'All' ? true
                 : statusFilter === 'Present' ? !!emp.p_in && emp.p_in !== '-- : --'
                 : statusFilter === 'Absent'  ? !emp.p_in || emp.p_in === '-- : --'
                 : statusFilter === 'Late'    ? isLate(emp.p_in)
                 : true;
        if (!st) return false;

        return matchSearch && matchDept;

    });

    const totalEmp  = filtered.length;

    const present   = filtered.filter(e => e.p_in && e.p_in !== '-- : --' && e.p_in !== '--:--').length;

    const absent    = totalEmp - present;

    const lateCount = filtered.filter(e => isLate(e.p_in)).length;
    const onLeave   = summaryStats ? summaryStats.onLeave : Math.max(0, Math.floor(totalEmp * 0.08));

        // --- Send stats to parent header bar -------------------------------------

    useEffect(() => {

        if (onStatsUpdate) {

            onStatsUpdate({ totalEmp, present, absent, lateCount, onLeave });

        }

    }, [totalEmp, present, absent, lateCount, onLeave]);

    // --- Export CSV -----------------------------------------------------------

    const exportCSV = () => {

        let rows = [['SR', 'Employee', 'ID', 'Department', 'Punch In', 'Punch Out', 'Worked Hrs', 'OT Hrs', 'Status']];

        filtered.forEach((emp, i) => {

            const worked = calcWorkedMins(emp.p_in, emp.p_out);

            const ot     = calcOT(emp.p_in, emp.p_out);

            rows.push([

                i + 1, emp.name, emp.id, emp.dept,

                emp.p_in || '--', emp.p_out || '--',

                worked ? minutesToHM(worked) : '--',

                ot > 0 ? minutesToHM(ot) : '--',

                isLate(emp.p_in) ? 'Present (Late)' : (emp.p_in ? 'Present' : 'Absent')

            ]);

        });

        const csv  = rows.map(r => r.join(',')).join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });

        const url  = URL.createObjectURL(blob);

        const a    = document.createElement('a');

        a.href = url; a.download = `Attendance_${formatMonth(currentDate)}.csv`;

        a.click(); URL.revokeObjectURL(url);

    };

    // --- Per-day punch data (realistic mock times per employee per day) --------

    const PUNCH_DATA = {

        'EMP-001': { shift: 'GENERAL', latedays: 6 },

        'EMP-045': { shift: 'NIGHT',   latedays: 5 },

        'EMP-082': { shift: 'GENERAL', latedays: 7 },

        'EMP-110': { shift: 'GENERAL', latedays: 8 },

        'EMP-125': { shift: 'NIGHT',   latedays: 5 },

    };

    // --- Get per-day realistic punch for an employee --------------------------

    const getDayPunch = (emp, d) => {
        const base = PUNCH_DATA[emp.id] || { shift: 'GENERAL', latedays: 0 };
        const empData = monthlyMatrix[emp.id] || {};
        const dayData = empData[d] || {};
        const pIn = dayData.punch_in || null;
        const pOut = dayData.punch_out || null;
        const lateIn = isLate(pIn);
        return { pIn, pOut, shift: base.shift, latedays: base.latedays, lateIn };
    };

    // --- Demo status for a day/employee --------------------------------------
    const getDayStatus = (emp, d) => {
        const empData = monthlyMatrix[emp.id] || {};
        const dayData = empData[d] || {};
        
        if (dayData.status) return dayData.status;

        const dateObj = new Date(currentDate.getFullYear(), currentDate.getMonth(), d);
        const dayOfWk = dateObj.getDay();
        
        if (dayOfWk === 0) return 'WO';
        if (dateObj > new Date()) return null; 
        
        return 'A'; 
    };

    // --- Footer totals --------------------------------------------------------
    const getEmpMonthSummary = (emp) => {
        const days = generateDays();
        let P=0, A=0, L=0, WO=0, LT=0, MISSING=0;

        days.forEach(d => {
            const s = getDayStatus(emp, d);
            if (s === 'P') P++;
            else if (s === 'MISSING') MISSING++;
            else if (s === 'A')  A++;
            else if (s === 'L' || s === 'LEAVE')  L++;
            else if (s === 'WO' || s === 'WEEKEND') WO++;
            else if (s === 'LT') { P++; LT++; }
            else if (s === 'HOLIDAY' || s === 'H') WO++;
        });

        return { P: P + MISSING, A, L, WO, LT, paid: P + MISSING + WO + L, MISSING };
    };

    const [checkedRows, setCheckedRows] = useState({});

    const toggleCheck = (id) => setCheckedRows(prev => ({ ...prev, [id]: !prev[id] }));

    const toggleAll   = () => {

        const allChecked = filtered.every(e => checkedRows[e.id]);

        const next = {};

        if (!allChecked) filtered.forEach(e => { next[e.id] = true; });

        setCheckedRows(next);

    };

    const checkedCount = Object.values(checkedRows).filter(Boolean).length;

    const [showBulkModal, setShowBulkModal] = useState(false);

    const views = ['DAILY VIEW', 'MONTHLY TIMESHEET (IN/OUT)', 'MONTHLY CALENDAR (STATUS)', 'MONTHLY SUMMARY (PAYROLL)', 'SHIFT ROSTER'];
    // Views are keyed by their old upper-case names; show them in normal case
    const viewLabel = (v) => v.charAt(0) + v.slice(1).toLowerCase().replace('(in/out)', '(in/out)');

    // --- Shared sticky cell styles --------------------------------------------

    const stickyNum = { padding: '14px 8px', textAlign: 'center', fontWeight: 500, color: '#94a3b8', position: 'sticky', left: 0, background: '#fff', zIndex: 1, borderRight: '1px solid #f1f5f9', fontSize: '12px' };

    const stickyEmp = { padding: '14px 12px', position: 'sticky', left: 40, background: '#fff', zIndex: 1, borderRight: '1px solid #f1f5f9', minWidth: '180px' };

    const thNum     = { padding: '10px 8px', textAlign: 'center', fontWeight: 500, minWidth: '40px', position: 'sticky', left: 0, background: '#f8fafc', zIndex: 3, borderRight: '1px solid #e2e8f0', color: '#64748b', fontSize: '11px' };

    const thEmp     = { padding: '10px 12px', textAlign: 'left', fontWeight: 500, minWidth: '180px', position: 'sticky', left: 40, background: '#f8fafc', zIndex: 3, borderRight: '1px solid #e2e8f0', color: '#64748b', fontSize: '11px' };

    return (

        <AttendanceContext.Provider value={{
        absent,
        checkedCount,
        checkedRows,
        currentDate,
        filtered,
        formatDate,
        formatMonth,
        generateDays,
        getDayPunch,
        getDayStatus,
        getEmpMonthSummary,
        lateCount,
        present,
        setCheckedRows,
        setPunchDrawer,
        setShowBulkModal,
        stickyEmp,
        stickyNum,
        thEmp,
        thNum,
        toggleAll,
        toggleCheck,
    }}>
<div className="att">

            {/* -- View switcher (Fluent tab list) -------------------------- */}
            <div className="att-top">
            <div className="att-tabs" role="tablist" aria-label="Attendance views">
                {views.map(v => {
                    const Icon = VIEW_META[v].icon;
                    return (
                        <button key={v} type="button" role="tab" aria-selected={view === v}
                            className={`att-tab${view === v ? ' is-active' : ''}`} onClick={() => setView(v)}>
                            <Icon size={16} aria-hidden="true" /> {VIEW_META[v].label}
                        </button>
                    );
                })}
            </div>

            {/* -- Today's counts, on the same line as the view switcher ------- */}
            <div className="att-stats" aria-label="Today">
                {[
                    { label: 'Employees', n: totalEmp, c: 'blue' },
                    { label: 'Present', n: present, c: 'green' },
                    { label: 'Absent', n: absent, c: 'red' },
                    { label: 'Late', n: lateCount, c: 'amber' },
                    { label: 'On leave', n: onLeave, c: 'violet' },
                ].map(x => (
                    <span key={x.label} className={`att-stat ${x.c}`}><b>{x.n}</b>{x.label}</span>
                ))}
            </div>
            </div>

            {view === 'SHIFT ROSTER' ? <RosterView deptFilter={deptFilter} search={search} /> : (<>
            {/* -- Toolbar: period, search, filters, shift, export ------------ */}
            <div className="att-toolbar">
                <div className="att-datenav">
                    <button type="button" onClick={handlePrev} aria-label={view === 'DAILY VIEW' ? 'Previous day' : 'Previous month'}><ChevronLeft size={16} /></button>
                    <span>{view === 'DAILY VIEW' ? formatDate(currentDate) : formatMonth(currentDate)}</span>
                    <button type="button" onClick={handleNext} aria-label={view === 'DAILY VIEW' ? 'Next day' : 'Next month'}><ChevronRight size={16} /></button>
                </div>
                <label className="att-search">
                    <Search size={15} aria-hidden="true" />
                    <input value={search} onChange={e => setSearch(e.target.value)} type="search" placeholder="Search employee" aria-label="Search employee" />
                </label>
                <select className="att-select" value={deptFilter} onChange={e => setDeptFilter(e.target.value)} aria-label="Department">
                    <option value="All">All departments</option>
                    {departments.map(d => (
                        <option key={d.dept_id} value={d.dept_name}>{d.dept_name}</option>
                    ))}
                </select>
                {view === 'DAILY VIEW' && (
                    <select className="att-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)} aria-label="Status">
                        <option value="All">All statuses</option>
                        <option>Present</option>
                        <option>Absent</option>
                        <option>Late</option>
                        <option>On Leave</option>
                    </select>
                )}
                <span className="att-shift"><Clock size={14} aria-hidden="true" /> Shift <b>{SHIFT_START} – {SHIFT_END}</b> ({SHIFT_HOURS}h)</span>
                <button type="button" className="att-btn" onClick={exportCSV}>
                    <FileSpreadsheet size={16} aria-hidden="true" /> Export CSV
                </button>
            </div>

            {/* -- Bulk action bar (shows when rows are selected) ------------ */}
            {checkedCount > 0 && (
                <div className="att-bulk" role="status">
                    <span><b>{checkedCount}</b> employee{checkedCount > 1 ? 's' : ''} selected</span>
                    <button type="button" className="att-btn primary" onClick={() => setShowBulkModal(true)}>Regularize selected</button>
                    <button type="button" className="att-btn subtle" onClick={() => setCheckedRows({})}>Clear selection</button>
                </div>
            )}

            {/* -- Shift + legend -------------------------------------------- */}
            <div className="att-legend">
                <span className="att-keys">
                    {Object.entries(STATUS_CONFIG).map(([k, v]) => (
                        <span key={k} className="att-key"><i style={{ background: v.color }} /> <b>{k}</b> {v.label}</span>
                    ))}
                </span>
            </div>

            {/* -- Content Area ----------------------------------------------- */}
            <div className="att-card">

                {/* -------------------- MONTHLY TIMESHEET -------------------- */}

                {view === 'MONTHLY TIMESHEET (IN/OUT)' && (

                    <MonthlyTimesheetInOutTab />

                )}

                {/* -------------------- DAILY VIEW ---------------------------- */}

                {view === 'DAILY VIEW' && (

                    <DailyViewTab />

                )}

                {/* -------------------- MONTHLY SUMMARY (PAYROLL) ------------- */}

                {view === 'MONTHLY SUMMARY (PAYROLL)' && (

                    <MonthlySummaryPayrollTab />

                )}

                                {/* -------------------- MONTHLY CALENDAR (STATUS) ------------- */}

                {view === 'MONTHLY CALENDAR (STATUS)' && (

                    <MonthlyCalendarStatusTab />

                )}

            </div>
            </>)}

{/* -- Punch Drawer ----------------------------------------------- */}

            {punchDrawer && (

                <PunchDrawer

                    emp={punchDrawer}

                    onClose={() => setPunchDrawer(null)}

                    onSave={(data) => console.log('Saved punch:', data)}

                />

            )}

            {/* -- Bulk Regularize Modal -------------------------------------- */}

            {showBulkModal && <BulkModal />}

        </div>
    </AttendanceContext.Provider>

    );

}
