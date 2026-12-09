// "employees" tab of HRModule — Employee Master list.
// Compact list: quick counts, one-line toolbar, dense rows, and a row menu that
// opens the profile straight on the right section (salary, advance, leave, letters, exit).
import { useMemo, useState, useEffect, useRef } from 'react';
import {
    Download, MoreHorizontal, Search, UserPlus, X, User, Wallet, IndianRupee,
    CalendarDays, FileText, LogOut, Users, UserCheck, Plane, Hourglass,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';
import { Button, Card, NativeSelect, StatusPill, Table, Td, Th } from '@/components/ui';
import { Avatar } from '../shared';
import EmployeeMaster from '../../EmployeeMaster';
import { useHRModule } from '../context';

const MENU = [
    { label: 'View profile',        icon: User,         tab: 'personal' },
    { label: 'Give salary advance', icon: Wallet,       tab: 'advances', action: 'advance' },
    { label: 'Salary & CTC',        icon: IndianRupee,  tab: 'structure' },
    { label: 'Leave history',       icon: CalendarDays, tab: 'leaves' },
    { label: 'Letters & documents', icon: FileText,     tab: 'letters' },
    { label: 'Exit & F&F',          icon: LogOut,       tab: 'fnf', danger: true },
];

const STATUS_KIND = { Active: 'active', 'On Leave': 'on-leave', Probation: 'probation' };
const ctcText = (v) => {
    const n = Number(String(v ?? '').replace(/[^\d.]/g, ''));
    return n > 0 ? `₹${String(v).replace(/^₹\s*/, '')}` : '—';
};
const csvCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;

// The button look of the page body: a hover shadow from the global button rule of index.css (the old classes did not
// out-rank it), the pressed shadow from the same file.
const G_HOVER = 'tw:enabled:hover:[box-shadow:0_4px_6px_-1px_var(--primary-shadow,rgba(0,0,0,0.1)),0_2px_4px_-1px_var(--primary-shadow,rgba(0,0,0,0.06))] tw:enabled:active:[box-shadow:0_1px_2px_rgba(0,0,0,0.1)]';

const COUNT_TONE = {
    purple: 'tw:[color:var(--ac-purple)] tw:[background-color:var(--ac-purple-bg)]',
    green: 'tw:text-ac-green tw:bg-ac-green-bg',
    orange: 'tw:text-ac-orange tw:bg-ac-orange-bg',
    blue: 'tw:text-ac-blue tw:bg-ac-blue-bg',
};
/** A count card that filters the list (corner: the page-body button radius of shell.css). */
function CountButton({ on, onClick, icon, tone, label, value }) {
    return (
        <button type="button" onClick={onClick} className={cn(
            'tw:grid tw:grid-cols-[auto_1fr] tw:grid-rows-[auto_auto] tw:gap-x-[12px] tw:items-center tw:py-[12px] tw:px-[14px] tw:text-left tw:cursor-pointer tw:[font:inherit] tw:bg-[#fff]',
            on ? 'tw:[border:1px_solid_var(--fl-brand)] tw:[box-shadow:0_0_0_3px_rgba(37,99,235,.12)]' : cn('tw:[border:1px_solid_var(--fl-line)] tw:hover:border-brand-line tw:[box-shadow:var(--fl-shadow2)]', G_HOVER),
        )}>
            <i className={cn('tw:row-[1/3] tw:w-[36px] tw:h-[36px] tw:rounded-[10px] tw:grid tw:place-items-center tw:not-italic', COUNT_TONE[tone])}>{icon}</i>
            <span className="tw:text-[12px] tw:text-mute tw:leading-[1.2]">{label}</span>
            <b className="tw:text-[20px] tw:font-semibold tw:text-ink tw:leading-[1.2]">{value}</b>
        </button>
    );
}

const FILTER = 'tw:w-auto tw:h-[36px] tw:min-h-auto tw:py-0 tw:pr-[30px] tw:pl-[10px] tw:text-[13px] tw:text-ink2 tw:cursor-pointer';
const TOOL_BTN = cn('tw:px-[12px] tw:justify-normal tw:[&_svg]:shrink', G_HOVER);
// table cells: 8px rows, and the last row keeps its line (the old !important rule out-ranked the last-row one)
const TD = 'tw:py-[8px] tw:whitespace-nowrap tw:[tr:last-child>&]:[border-bottom:1px_solid_var(--fl-line2)]';
const MAIN = 'tw:text-ink2 tw:leading-[1.3]';
const SUB = 'tw:text-[12px] tw:text-mute tw:leading-[1.3]';
const ROW_BTN = 'tw:inline-grid tw:place-items-center tw:w-[30px] tw:h-[30px] tw:ml-[4px] tw:cursor-pointer tw:[border:1px_solid_transparent] tw:bg-transparent tw:text-mute';
const FOOT_B = 'tw:text-ink tw:font-medium';
const PAGE_BTN = 'tw:min-w-[30px] tw:h-[30px] tw:py-0 tw:px-[8px] tw:[border:1px_solid_var(--fl-line)] tw:rounded-[8px] tw:bg-[#fff] tw:[box-shadow:none] tw:text-ink2 tw:leading-[inherit] tw:text-[12px] tw:font-medium tw:cursor-pointer tw:disabled:opacity-[.45] tw:disabled:cursor-default';
const MENU_BTN = 'tw:flex tw:items-center tw:gap-[10px] tw:w-full tw:h-[34px] tw:py-0 tw:px-[10px] tw:[border:0] tw:rounded-[8px] tw:bg-transparent tw:[box-shadow:none] tw:text-ink2 tw:leading-[inherit] tw:text-[13px] tw:text-left tw:cursor-pointer tw:[&_svg]:text-subtle tw:hover:bg-[#f9fafb] tw:hover:text-ink tw:hover:[&_svg]:text-brand';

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
        <div className="tw:flex tw:flex-col tw:gap-[14px]">
            {/* Quick counts — click to filter */}
            <div className="tw:grid tw:grid-cols-[repeat(4,minmax(0,1fr))] tw:gap-[12px] tw:max-[900px]:grid-cols-[repeat(2,minmax(0,1fr))]">
                <CountButton on={empStatus === 'All'} onClick={() => pick('All')} icon={<Users size={16} />} tone="purple" label="All employees" value={counts.total} />
                <CountButton on={empStatus === 'Active'} onClick={() => pick('Active')} icon={<UserCheck size={16} />} tone="green" label="Active" value={counts.Active} />
                <CountButton on={empStatus === 'On Leave'} onClick={() => pick('On Leave')} icon={<Plane size={16} />} tone="orange" label="On leave" value={counts['On Leave']} />
                <CountButton on={empStatus === 'Probation'} onClick={() => pick('Probation')} icon={<Hourglass size={16} />} tone="blue" label="On probation" value={counts.Probation} />
            </div>

            <Card className="tw:overflow-hidden tw:min-w-auto">
                {/* Toolbar */}
                <div className="tw:flex tw:items-center tw:gap-[8px] tw:flex-wrap tw:py-[12px] tw:px-[14px] tw:[border-bottom:1px_solid_var(--fl-line2)]">
                    {/* (a <label>: index.css gives it its text colour, size and the 2px bottom margin) */}
                    <label className="tw:inline-flex tw:items-center tw:gap-[8px] tw:h-[36px] tw:py-0 tw:px-[10px] tw:[flex:1_1_220px] tw:max-w-[320px] tw:box-border tw:[border:1px_solid_#d0d5dd] tw:rounded-ctl tw:bg-[#fff] tw:focus-within:border-focus-line tw:focus-within:[box-shadow:0_0_0_4px_rgba(37,99,235,.12)]">
                        <Search size={15} aria-hidden="true" />
                        <input type="search" className="tw:flex-1 tw:min-w-0 tw:h-full tw:p-0 tw:[border:0] tw:[box-shadow:none] tw:[outline:0] tw:bg-transparent tw:text-[13px] tw:font-normal tw:not-italic tw:leading-[inherit] tw:text-ink tw:normal-case tw:[&::-webkit-search-cancel-button]:hidden" value={empSearch} onChange={(e) => { setEmpSearch(e.target.value); setEmpPage(1); }} placeholder="Search name, ID, email, phone" aria-label="Search employees" />
                        {empSearch && <button type="button" className="tw:grid tw:place-items-center tw:p-[2px] tw:[border:0] tw:[background:none] tw:[box-shadow:none] tw:text-subtle tw:cursor-pointer" onClick={() => setEmpSearch('')} aria-label="Clear search"><X size={14} /></button>}
                    </label>
                    <NativeSelect className={FILTER} value={empDept} onChange={(e) => { setEmpDept(e.target.value); setEmpPage(1); }} aria-label="Department">
                        <option value="All">All departments</option>
                        {depts.map((d) => <option key={d} value={d}>{d}</option>)}
                    </NativeSelect>
                    <NativeSelect className={FILTER} value={empStatus} onChange={(e) => { setEmpStatus(e.target.value); setEmpPage(1); }} aria-label="Status">
                        <option value="All">All statuses</option>
                        <option>Active</option><option>On Leave</option><option>Probation</option><option>Inactive</option>
                    </NativeSelect>
                    <span className="tw:text-[12px] tw:text-mute tw:whitespace-nowrap tw:py-0 tw:px-[4px]">{filteredEmployees.length} of {employees.length}</span>
                    <div className="tw:flex tw:gap-[8px] tw:ml-auto tw:max-[900px]:ml-0">
                        <Button className={TOOL_BTN} onClick={exportCsv}><Download size={15} /> Export</Button>
                        <Button variant="primary" className={TOOL_BTN} onClick={() => open({ isNew: true })}><UserPlus size={15} /> Add employee</Button>
                    </div>
                </div>

                <Table>
                    <thead>
                        <tr>
                            <Th>Employee</Th>
                            <Th>Department</Th>
                            <Th>Contact</Th>
                            <Th>Joined</Th>
                            <Th className="tw:text-right">CTC</Th>
                            <Th>Status</Th>
                            <Th aria-label="Actions" />
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedEmployees.map((emp) => (
                            <tr key={emp.id} className="tw:cursor-pointer tw:[transition:background_.1s] tw:hover:bg-[#f8fbff]" onClick={(e) => { if (!e.target.closest('button, a, input, select')) open(emp); }}>
                                <Td className={TD}>
                                    <div className="tw:flex tw:items-center tw:gap-[10px]">
                                        <Avatar name={emp.name} src={emp.photo_url || emp.profile_pic} size={32} />
                                        <div>
                                            <div className="tw:font-medium tw:text-ink tw:leading-[1.3]">{emp.name}</div>
                                            <div className={SUB}>{emp.id}</div>
                                        </div>
                                    </div>
                                </Td>
                                <Td className={TD}>
                                    <div className={MAIN}>{emp.dept || '—'}</div>
                                    <div className={SUB}>{emp.role}</div>
                                </Td>
                                <Td className={TD}>
                                    <div className={cn(MAIN, 'tw:max-w-[230px] tw:overflow-hidden tw:text-ellipsis')}>{emp.email || '—'}</div>
                                    <div className={SUB}>{emp.phone}{emp.location && emp.location !== '-' ? ` · ${emp.location}` : ''}</div>
                                </Td>
                                <Td className={cn(TD, 'tw:tabular-nums')}>{emp.joinDate}</Td>
                                <Td className={cn(TD, 'tw:text-right tw:font-medium tw:text-ink tw:tabular-nums')}>{ctcText(emp.ctc)}</Td>
                                <Td className={TD}><StatusPill kind={STATUS_KIND[emp.status] || 'draft'}>{emp.status}</StatusPill></Td>
                                <Td className={cn(TD, 'tw:text-right tw:w-[1%]')}>
                                    <button type="button" className={cn(ROW_BTN, 'tw:opacity-0 tw:[tr:hover_&]:opacity-100 tw:focus-visible:opacity-100 tw:hover:text-brand tw:hover:bg-brand-bg tw:hover:border-brand-line')} title="Give salary advance" aria-label={`Give salary advance to ${emp.name}`} onClick={(e) => { e.stopPropagation(); open(emp, { tab: 'advances', action: 'advance' }); }}>
                                        <Wallet size={15} />
                                    </button>
                                    <button type="button" className={cn(ROW_BTN, 'tw:hover:text-ink tw:hover:bg-[#f2f4f7] tw:hover:border-line tw:aria-expanded:text-ink tw:aria-expanded:bg-[#f2f4f7] tw:aria-expanded:border-line')} aria-label="More actions" aria-haspopup="menu" aria-expanded={menu?.emp.id === emp.id} onClick={(e) => openMenu(e, emp)}>
                                        <MoreHorizontal size={16} />
                                    </button>
                                </Td>
                            </tr>
                        ))}
                        {paginatedEmployees.length === 0 && (
                            <tr><Td className={cn(TD, 'tw:text-center tw:cursor-default')} colSpan={7}>No employees match your filters.</Td></tr>
                        )}
                    </tbody>
                </Table>

                <div className="tw:flex tw:items-center tw:justify-between tw:gap-[12px] tw:py-[10px] tw:px-[14px] tw:[border-top:1px_solid_var(--fl-line2)] tw:text-[12px] tw:text-mute">
                    <span>Showing <b className={FOOT_B}>{from}</b>–<b className={FOOT_B}>{to}</b> of <b className={FOOT_B}>{filteredEmployees.length}</b></span>
                    {totalPages > 1 && (
                        <div className="tw:flex tw:gap-[4px]">
                            <button type="button" className={PAGE_BTN} onClick={() => setEmpPage((p) => Math.max(1, p - 1))} disabled={empPage === 1} aria-label="Previous page">‹</button>
                            {[...Array(totalPages)].map((_, i) => (
                                <button type="button" key={i} className={cn(PAGE_BTN, empPage === i + 1 && 'tw:bg-brand tw:border-brand tw:text-[#fff]')} onClick={() => setEmpPage(i + 1)}>{i + 1}</button>
                            ))}
                            <button type="button" className={PAGE_BTN} onClick={() => setEmpPage((p) => Math.min(totalPages, p + 1))} disabled={empPage === totalPages} aria-label="Next page">›</button>
                        </div>
                    )}
                </div>
            </Card>

            {menu && (
                <div ref={menuRef} className="tw:fixed tw:z-[2000] tw:w-[220px] tw:p-[6px] tw:box-border tw:bg-[#fff] tw:[border:1px_solid_var(--fl-line)] tw:rounded-[12px] tw:[box-shadow:0_12px_32px_-8px_rgba(16,24,40,.22)]" role="menu" style={{ left: menu.x, top: menu.y }}>
                    <div className="tw:pt-[6px] tw:px-[10px] tw:pb-[8px] tw:mb-[4px] tw:[border-bottom:1px_solid_var(--fl-line2)] tw:text-[12px] tw:font-medium tw:text-mute tw:overflow-hidden tw:text-ellipsis tw:whitespace-nowrap">{menu.emp.name}</div>
                    {MENU.map((m) => {
                        const Icon = m.icon;
                        return (
                            <button type="button" role="menuitem" key={m.label} className={cn(MENU_BTN, m.danger && 'tw:text-[#b42318] tw:hover:text-[#b42318] tw:[&_svg]:text-[#f04438] tw:hover:[&_svg]:text-[#f04438]')} onClick={() => open(menu.emp, { tab: m.tab, action: m.action })}>
                                <Icon size={15} /> {m.label}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
