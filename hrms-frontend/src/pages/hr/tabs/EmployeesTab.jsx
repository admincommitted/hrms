// "employees" tab of HRModule — Employee Master list.
// Compact list: quick counts, one-line toolbar, dense rows, and a row menu that
// opens the profile straight on the right section (salary, advance, leave, letters, exit).
import { useMemo, useState, useEffect, useRef } from 'react';
import {
    Download, MoreHorizontal, Search, UserPlus, X, User, Wallet, IndianRupee,
    CalendarDays, FileText, LogOut, Users, UserCheck, Plane, Hourglass,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Avatar } from '../shared';
import EmployeeMaster from '../../EmployeeMaster';
import { useHRModule } from '../context';
import '../employees.css';

const MENU = [
    { label: 'View profile',        icon: User,         tab: 'personal' },
    { label: 'Give salary advance', icon: Wallet,       tab: 'advances', action: 'advance' },
    { label: 'Salary & CTC',        icon: IndianRupee,  tab: 'structure' },
    { label: 'Leave history',       icon: CalendarDays, tab: 'leaves' },
    { label: 'Letters & documents', icon: FileText,     tab: 'letters' },
    { label: 'Exit & F&F',          icon: LogOut,       tab: 'fnf', danger: true },
];

const STATUS_CLS = { Active: 'ok', 'On Leave': 'leave', Probation: 'prob', Inactive: 'off' };
const ctcText = (v) => {
    const n = Number(String(v ?? '').replace(/[^\d.]/g, ''));
    return n > 0 ? `₹${String(v).replace(/^₹\s*/, '')}` : '—';
};
const csvCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;

export default function EmployeesTab() {
    const {
        editingEmployee, empDept, empPage, empPageSize, empSearch, empStatus, employees,
        filteredEmployees, paginatedEmployees, setEditingEmployee, setEmpDept, setEmpPage,
        setEmpSearch, setEmpStatus, totalPages,
    } = useHRModule();

    // Which section the profile opens on (set from the row menu)
    const [openWith, setOpenWith] = useState({});
    const [menu, setMenu] = useState(null); // { emp, x, y }
    const menuRef = useRef(null);

    useEffect(() => {
        if (!menu) return undefined;
        const close = (e) => { if (!menuRef.current?.contains(e.target)) setMenu(null); };
        const esc = (e) => { if (e.key === 'Escape') setMenu(null); };
        const away = () => setMenu(null);
        document.addEventListener('mousedown', close);
        document.addEventListener('keydown', esc);
        window.addEventListener('resize', away);
        document.addEventListener('scroll', away, true);
        return () => {
            document.removeEventListener('mousedown', close);
            document.removeEventListener('keydown', esc);
            window.removeEventListener('resize', away);
            document.removeEventListener('scroll', away, true);
        };
    }, [menu]);

    const counts = useMemo(() => {
        const c = { total: employees.length, Active: 0, 'On Leave': 0, Probation: 0 };
        employees.forEach((e) => { if (c[e.status] != null) c[e.status] += 1; });
        return c;
    }, [employees]);
    const depts = useMemo(() => [...new Set(employees.map((e) => e.dept).filter(Boolean))].sort(), [employees]);

    const open = (emp, opts = {}) => { setMenu(null); setOpenWith(opts); setEditingEmployee(emp); };
    const openMenu = (ev, emp) => {
        ev.stopPropagation();
        const r = ev.currentTarget.getBoundingClientRect();
        const h = MENU.length * 36 + 44;
        const y = r.bottom + 4 + h > window.innerHeight ? Math.max(8, r.top - h - 4) : r.bottom + 4;
        setMenu(menu?.emp.id === emp.id ? null : { emp, x: Math.max(8, r.right - 220), y });
    };

    const exportCsv = () => {
        if (!filteredEmployees.length) { toast.error('No employees to export'); return; }
        const head = ['Employee ID', 'Name', 'Department', 'Designation', 'Email', 'Phone', 'Location', 'Joining date', 'CTC', 'Status'];
        const lines = filteredEmployees.map((e) => [e.id, e.name, e.dept, e.role, e.email, e.phone, e.location, e.joinDate, e.ctc, e.status].map(csvCell).join(','));
        const blob = new Blob(['﻿' + [head.map(csvCell).join(','), ...lines].join('\r\n')], { type: 'text/csv;charset=utf-8' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `employees-${new Date().toLocaleDateString('en-CA')}.csv`;
        a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        toast.success(`Exported ${filteredEmployees.length} employees`);
    };

    if (editingEmployee) {
        return (
            <EmployeeMaster
                key={`${editingEmployee.emp_id || editingEmployee.id || 'new'}-${openWith.tab || ''}`}
                employee={editingEmployee.isNew ? null : editingEmployee}
                prefill={editingEmployee.isNew ? editingEmployee.prefill : undefined}
                initialTab={openWith.tab}
                initialAction={openWith.action}
                onClose={() => { setOpenWith({}); setEditingEmployee(null); }}
            />
        );
    }

    const pick = (status) => { setEmpStatus(empStatus === status ? 'All' : status); setEmpPage(1); };
    const from = filteredEmployees.length ? (empPage - 1) * empPageSize + 1 : 0;
    const to = Math.min(empPage * empPageSize, filteredEmployees.length);

    return (
        <div className="em">
            {/* Quick counts — click to filter */}
            <div className="em-counts">
                <button type="button" className={`em-count${empStatus === 'All' ? ' is-on' : ''}`} onClick={() => pick('All')}>
                    <i className="purple"><Users size={16} /></i><span>All employees</span><b>{counts.total}</b>
                </button>
                <button type="button" className={`em-count${empStatus === 'Active' ? ' is-on' : ''}`} onClick={() => pick('Active')}>
                    <i className="green"><UserCheck size={16} /></i><span>Active</span><b>{counts.Active}</b>
                </button>
                <button type="button" className={`em-count${empStatus === 'On Leave' ? ' is-on' : ''}`} onClick={() => pick('On Leave')}>
                    <i className="orange"><Plane size={16} /></i><span>On leave</span><b>{counts['On Leave']}</b>
                </button>
                <button type="button" className={`em-count${empStatus === 'Probation' ? ' is-on' : ''}`} onClick={() => pick('Probation')}>
                    <i className="blue"><Hourglass size={16} /></i><span>On probation</span><b>{counts.Probation}</b>
                </button>
            </div>

            <div className="em-card">
                {/* Toolbar */}
                <div className="em-toolbar">
                    <label className="em-search">
                        <Search size={15} aria-hidden="true" />
                        <input type="search" value={empSearch} onChange={(e) => { setEmpSearch(e.target.value); setEmpPage(1); }} placeholder="Search name, ID, email, phone" aria-label="Search employees" />
                        {empSearch && <button type="button" onClick={() => setEmpSearch('')} aria-label="Clear search"><X size={14} /></button>}
                    </label>
                    <select className="em-select" value={empDept} onChange={(e) => { setEmpDept(e.target.value); setEmpPage(1); }} aria-label="Department">
                        <option value="All">All departments</option>
                        {depts.map((d) => <option key={d} value={d}>{d}</option>)}
                    </select>
                    <select className="em-select" value={empStatus} onChange={(e) => { setEmpStatus(e.target.value); setEmpPage(1); }} aria-label="Status">
                        <option value="All">All statuses</option>
                        <option>Active</option><option>On Leave</option><option>Probation</option><option>Inactive</option>
                    </select>
                    <span className="em-found">{filteredEmployees.length} of {employees.length}</span>
                    <div className="em-tools">
                        <button type="button" className="em-btn" onClick={exportCsv}><Download size={15} /> Export</button>
                        <button type="button" className="em-btn primary" onClick={() => open({ isNew: true })}><UserPlus size={15} /> Add employee</button>
                    </div>
                </div>

                <div className="em-table-wrap">
                    <table className="em-table">
                        <thead>
                            <tr>
                                <th>Employee</th>
                                <th>Department</th>
                                <th>Contact</th>
                                <th>Joined</th>
                                <th className="num">CTC</th>
                                <th>Status</th>
                                <th aria-label="Actions" />
                            </tr>
                        </thead>
                        <tbody>
                            {paginatedEmployees.map((emp) => (
                                <tr key={emp.id} onClick={(e) => { if (!e.target.closest('button, a, input, select')) open(emp); }}>
                                    <td>
                                        <div className="em-who">
                                            <Avatar name={emp.name} src={emp.photo_url || emp.profile_pic} size={32} />
                                            <div>
                                                <div className="em-name">{emp.name}</div>
                                                <div className="em-sub">{emp.id}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <div className="em-main">{emp.dept || '—'}</div>
                                        <div className="em-sub">{emp.role}</div>
                                    </td>
                                    <td>
                                        <div className="em-main em-mail">{emp.email || '—'}</div>
                                        <div className="em-sub">{emp.phone}{emp.location && emp.location !== '-' ? ` · ${emp.location}` : ''}</div>
                                    </td>
                                    <td className="em-date">{emp.joinDate}</td>
                                    <td className="num em-ctc">{ctcText(emp.ctc)}</td>
                                    <td><span className={`em-status ${STATUS_CLS[emp.status] || 'off'}`}>{emp.status}</span></td>
                                    <td className="em-act">
                                        <button type="button" className="em-quick" title="Give salary advance" aria-label={`Give salary advance to ${emp.name}`} onClick={(e) => { e.stopPropagation(); open(emp, { tab: 'advances', action: 'advance' }); }}>
                                            <Wallet size={15} />
                                        </button>
                                        <button type="button" className="em-more" aria-label="More actions" aria-haspopup="menu" aria-expanded={menu?.emp.id === emp.id} onClick={(e) => openMenu(e, emp)}>
                                            <MoreHorizontal size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {paginatedEmployees.length === 0 && (
                                <tr className="em-none"><td colSpan={7}>No employees match your filters.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="em-foot">
                    <span>Showing <b>{from}</b>–<b>{to}</b> of <b>{filteredEmployees.length}</b></span>
                    {totalPages > 1 && (
                        <div className="em-pages">
                            <button type="button" onClick={() => setEmpPage((p) => Math.max(1, p - 1))} disabled={empPage === 1} aria-label="Previous page">‹</button>
                            {[...Array(totalPages)].map((_, i) => (
                                <button type="button" key={i} className={empPage === i + 1 ? 'is-on' : ''} onClick={() => setEmpPage(i + 1)}>{i + 1}</button>
                            ))}
                            <button type="button" onClick={() => setEmpPage((p) => Math.min(totalPages, p + 1))} disabled={empPage === totalPages} aria-label="Next page">›</button>
                        </div>
                    )}
                </div>
            </div>

            {menu && (
                <div ref={menuRef} className="em-menu" role="menu" style={{ left: menu.x, top: menu.y }}>
                    <div className="em-menu-head">{menu.emp.name}</div>
                    {MENU.map((m) => {
                        const Icon = m.icon;
                        return (
                            <button type="button" role="menuitem" key={m.label} className={m.danger ? 'danger' : ''} onClick={() => open(menu.emp, { tab: m.tab, action: m.action })}>
                                <Icon size={15} /> {m.label}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
