import { Bell, Calendar, CheckCircle, ChevronDown, ChevronLeft, ChevronRight, Clock, MessageSquare, Settings, Users, X } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import toast from 'react-hot-toast';
import AttendanceTab from './AttendanceTab';
import { Btn, NAV_ITEMS, T } from './hr/shared';
import PayrollSettings from './PayrollSettings';
import { employeeApi, leaveApi } from '../services/hrms.service';
import { loadDashLayout, saveDashLayout } from '../components/DashboardCustomizer';
import NotifSection from './hr/parts/NotifSection';
import DashboardTab from './hr/tabs/DashboardTab';
import { HRMS_SEARCH_EVENT, TopBar } from '../layouts/HrmsLayout';
import { useBranding, initialsOf } from '../branding';
import { SETTINGS_SECTIONS } from './payroll-settings/sections';
import SettingsHome from './hr/tabs/SettingsHome';
import EmployeesTab from './hr/tabs/EmployeesTab';
import PeopleTab from './hr/tabs/PeopleTab';
import ApprovalsTab from './hr/tabs/ApprovalsTab';
import PayrollTab from './hr/tabs/PayrollTab';
import ComplianceTab from './hr/tabs/ComplianceTab';
import RecruitmentTab from './hr/tabs/RecruitmentTab';
import PerformanceTab from './hr/tabs/PerformanceTab';
import JourneysTab from './hr/tabs/JourneysTab';
import EngageTab from './hr/tabs/EngageTab';
import HiringTab from './hr/tabs/HiringTab';
import LearningTab from './hr/tabs/LearningTab';
import TimesheetsTab from './hr/tabs/TimesheetsTab';
import ReportsHub from './hr/tabs/ReportsHub';
import ClaimsTab from './hr/tabs/ClaimsTab';
import HelpdeskTab from './hr/tabs/HelpdeskTab';
import RemarkModal from './hr/parts/RemarkModal';
import JobPostModal from './hr/parts/JobPostModal';
import SalaryEmployeeSection from './hr/parts/SalaryEmployeeSection';
import PreviewPayslipSection from './hr/parts/PreviewPayslipSection';
import NoticeModal from './hr/parts/NoticeModal';
import ViewTicketDrawer from './hr/parts/ViewTicketDrawer';
import CandidateModal from './hr/parts/CandidateModal';
import ReportPreviewSection from './hr/parts/ReportPreviewSection';
import TaxRecalcModal from './hr/parts/TaxRecalcModal';
import LeaveProcessModal from './hr/parts/LeaveProcessModal';
import AppraisalModal from './hr/parts/AppraisalModal';
import { HRModuleContext } from './hr/context';
import { getUser } from '../auth';
import './dashboard.css';
import { setPhotoDirectory } from './hr/photos';

// Sidebar sections. Any NAV_ITEMS entry not listed here is not shown in the sidebar.
// Sidebar modules. A module with several tabs shows them as a tab strip at the top of the page;
// the rail has one icon per module. `icon` = the icon of the NAV_ITEMS entry named here.
const MODULES = [
    { key: 'home',        label: 'Home',        icon: 'dashboard',   tabs: ['dashboard'],                       group: 0 },
    { key: 'employees',   label: 'Employees',   icon: 'employees',   tabs: ['employees', 'people', 'journeys'], group: 1 },
    { key: 'time',        label: 'Time',        icon: 'attendance',  tabs: ['attendance', 'timesheets'],        group: 1 },
    { key: 'approvals',   label: 'Approvals',   icon: 'approvals',   tabs: ['approvals'],                       group: 1 },
    { key: 'payroll',     label: 'Payroll',     icon: 'payroll',     tabs: ['payroll', 'claims', 'compliance'], group: 2 },
    { key: 'performance', label: 'Performance', icon: 'performance', tabs: ['performance', 'learning'],         group: 3 },
    { key: 'hiring',      label: 'Hiring',      icon: 'hiring',      tabs: ['hiring'],                          group: 3 },
    { key: 'engage',      label: 'Engage',      icon: 'engage',      tabs: ['engage'],                          group: 3 },
    { key: 'helpdesk',    label: 'Helpdesk',    icon: 'helpdesk',    tabs: ['helpdesk'],                        group: 4 },
    { key: 'reports',     label: 'Reports',     icon: 'reports',     tabs: ['reports'],                         group: 4 },
];
// Tab names inside a module
const TAB_LABEL = {
    employees: 'Employee list', people: 'Directory & org chart', journeys: 'Onboarding & exit',
    attendance: 'Attendance', timesheets: 'Timesheets',
    payroll: 'Payroll run', claims: 'Claims & loans', compliance: 'Compliance & tax',
    performance: 'Goals & reviews', learning: 'Learning & skills',
};
const moduleOf = (tab) => MODULES.find((m) => m.tabs.includes(tab)) || null;

// ─── Main Component ───────────────────────────────────────────────────────────
export default function HRModule() {
    const [activeTab,            setActiveTab]            = useState('dashboard');
    // Last tab opened inside each module, so the rail icon brings you back to it
    const [lastTab, setLastTab] = useState({});
    useEffect(() => { const m = moduleOf(activeTab); if (m && m.tabs.length > 1) setLastTab((x) => (x[m.key] === activeTab ? x : { ...x, [m.key]: activeTab })); }, [activeTab]);
    const [settingsSection,      setSettingsSection]      = useState(null);
    const [settingsOpen,         setSettingsOpen]         = useState(false);
    const [payrollStep, setPayrollStep] = useState(3);
    const [payrollSearch, setPayrollSearch] = useState('');
    const [showNotif, setShowNotif] = useState(false);
    const [showNoticeModal, setShowNoticeModal] = useState(false);
    const [noticeForm, setNoticeForm] = useState({ category: 'General Announcement', valid_to: '', title: '', body: '' });
    const [dashStats, setDashStats] = useState(null);
    const [dashLoading, setDashLoading] = useState(true);

    const fetchDashboardStats = () => {
        setDashLoading(true);
        const token = localStorage.getItem('token');
        fetch('/api/hr/dashboard', { headers: { Authorization: 'Bearer ' + token } })
            .then(r => r.json())
            .then(res => {
                if (res.success) setDashStats(res.data);
            })
            .catch(e => console.error('Dashboard fetch error:', e))
            .finally(() => setDashLoading(false));
    };

    const handlePublishNotice = () => {
        if (!noticeForm.title || !noticeForm.body) return toast.error('Title and body are required');
        const tid = toast.loading('Publishing...');
        fetch('/api/hr/notices', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer '+localStorage.getItem('token') },
            body: JSON.stringify(noticeForm)
        })
        .then(r => r.json())
        .then(res => {
            if(res.success) {
                toast.success(res.message || 'Notice published!', { id: tid });
                setShowNoticeModal(false);
                setNoticeForm({ category: 'General Announcement', valid_to: '', title: '', body: '' });
                fetchDashboardStats();
            } else {
                toast.error(res.message || 'Failed to publish', { id: tid });
            }
        })
        .catch(err => toast.error('Error', { id: tid }));
    };

    const handleDeleteNotice = (id) => {
        if(!id) return toast.error('Cannot delete dummy notice');
        const tid = toast.loading('Deleting...');
        fetch(`/api/hr/notices/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': 'Bearer '+localStorage.getItem('token') }
        })
        .then(r => r.json())
        .then(res => {
            if(res.success) {
                toast.success('Notice deleted!', { id: tid });
                fetchDashboardStats();
            } else toast.error('Failed to delete', { id: tid });
        });
    };

    const [editingEmployee,      setEditingEmployee]      = useState(null);
    const [showPayrollModal,     setShowPayrollModal]     = useState(false);
    const [showJobPostModal,     setShowJobPostModal]     = useState(false);
    const [candidateModal,       setCandidateModal]       = useState(null);
    const [reportPreview,        setReportPreview]        = useState(null);
    const [taxRecalcModal,       setTaxRecalcModal]       = useState(false);
    const [leaveProcessModal,    setLeaveProcessModal]    = useState(false);
    const [appraisalModal,       setAppraisalModal]       = useState(null);
    const [viewTicketDrawer, setViewTicketDrawer] = useState(null);
    const [isPayrollLocked,      setIsPayrollLocked]      = useState(false);
    const [editingSalaryEmployee,setEditingSalaryEmployee]= useState(null);
    const [previewPayslip, setPreviewPayslip] = useState(null);
    const [sidebarCollapsed,     setSidebarCollapsed]     = useState(false);
    const [empSearch,            setEmpSearch]            = useState('');
    const [empDept,              setEmpDept]              = useState('All');
    const [empStatus,            setEmpStatus]            = useState('All');
    const [openActionMenu,       setOpenActionMenu]       = useState(null);
    const actionMenuRef = useRef(null);

    const [employees, setEmployees] = useState([]);
    // Dashboard layout (which widgets, order, width) — saved per user in this browser
    const [dashLayout, setDashLayout] = useState(loadDashLayout);
    const [showCustomize, setShowCustomize] = useState(false);
    const updateDashLayout = (next) => { setDashLayout(next); saveDashLayout(next); };
    
    const [empPage, setEmpPage] = useState(1);
    const empPageSize = 10;
    const [leaves, setLeaves] = useState([]);
    
    // Approvals feature states
    const [leaveSearch, setLeaveSearch] = useState('');
    const [leaveStatusFilter, setLeaveStatusFilter] = useState('All');
    const [leaveTypeFilter, setLeaveTypeFilter] = useState('All');
    const [selectedLeaves, setSelectedLeaves] = useState([]);
    
    // Remark modal state
    const [remarkModal, setRemarkModal] = useState(null);
    const [remarkText, setRemarkText] = useState('');

    const [draftData, setDraftData] = useState([]);
    const [payrollTotals, setPayrollTotals] = useState({ gross: 0, deductions: 0, net: 0 });

    const [tickets, setTickets] = useState([]);
    const [ticketSearch, setTicketSearch] = useState('');
    const [ticketStatusFilter, setTicketStatusFilter] = useState('All');

    // Fetch helpdesk tickets from DB
    // The page footer starts where the sidebar ends
    useEffect(() => {
        document.documentElement.style.setProperty('--hr-sb-w', '92px');
    }, [sidebarCollapsed]);

    // Top-bar search: open Employee Master filtered by the text typed there
    useEffect(() => {
        const onSearch = (e) => { setActiveTab('employees'); setEmpSearch(e.detail || ''); setEmpPage(1); };
        window.addEventListener(HRMS_SEARCH_EVENT, onSearch);
        return () => window.removeEventListener(HRMS_SEARCH_EVENT, onSearch);
    }, []);

    useEffect(() => {
        const token = localStorage.getItem('token');
        fetch('/api/hr/tickets', { headers: { Authorization: 'Bearer ' + token } })
            .then(r => r.json())
            .then(res => { if (res.success) setTickets(res.data || []); })
            .catch(() => {});
    }, []);
    const [ticketModal, setTicketModal] = useState(null);
    const [shifts, setShifts] = useState([]);
    const [actionLogs, setActionLogs] = useState([]);

    const [attendanceStats, setAttendanceStats] = useState(null);
    const [appraisals, setAppraisals] = useState([]);
    const [appraisalsData, setAppraisalsData] = useState([]);
const [appraisalLoading, setAppraisalLoading] = useState(false);

const fetchAppraisals = () => {
    setAppraisalLoading(true);
    fetch('/api/hr/appraisals', { headers: { 'Authorization': 'Bearer '+localStorage.getItem('token') } })
        .then(res => res.json())
        .then(res => {
            // Support both direct array or {success: true, data: []} format
            const data = res.success ? res.data : (Array.isArray(res) ? res : []);
            setAppraisalsData(data);
        })
        .catch(console.error)
        .finally(() => setAppraisalLoading(false));
};

useEffect(() => {
    if (activeTab === 'performance') {
        fetchAppraisals();
    }
    if (activeTab === 'compliance') {
        const token = localStorage.getItem('token');
        const h = { Authorization: 'Bearer ' + token };
        fetch('/api/hr/compliance/tds', { headers: h }).then(r => r.json())
            .then(res => { if (res.success) setTdsData(res.data || []); })
            .catch(e => console.error(e));
        fetch('/api/hr/compliance/leave-encashment', { headers: h }).then(r => r.json())
            .then(res => { if (res.success) setEncashData(res.data || []); })
            .catch(e => console.error(e));
    }
}, [activeTab]);
    const [candidates, setCandidates] = useState([]);
    const [jobPosts, setJobPosts] = useState([]);
    const [complianceData, setComplianceData] = useState(null);
    const [appraisalFilter, setAppraisalFilter] = useState('All');
    const [appraisalSearch, setAppraisalSearch] = useState('');
    const [leaveEncashData, setLeaveEncashData] = useState([]);
const [claimsData, setClaimsData] = useState([]);
const [loansData, setLoansData] = useState([]);
const [claimsLoading, setClaimsLoading] = useState(false);

const fetchClaimsAndLoans = () => {
    setClaimsLoading(true);
    const headers = { 'Authorization': 'Bearer '+localStorage.getItem('token') };
    Promise.all([
        fetch('/api/hr/claims', { headers }).then(r => r.json()),
        fetch('/api/hr/loans', { headers }).then(r => r.json())
    ]).then(([cRes, lRes]) => {
        if(cRes.success) setClaimsData(cRes.data);
        if(lRes.success) setLoansData(lRes.data);
    }).catch(console.error).finally(() => setClaimsLoading(false));
};

useEffect(() => {
    if (activeTab === 'claims') {
        fetchClaimsAndLoans();
    }
}, [activeTab]);

const handleClaimAction = (id, action) => {
    const tid = toast.loading(`Marking claim as ${action}...`);
    fetch(`/api/hr/claims/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer '+localStorage.getItem('token') },
        body: JSON.stringify({ status: action })
    }).then(r => r.json()).then(res => {
        if(res.success) {
            toast.success(`Claim ${action}!`, { id: tid });
            fetchClaimsAndLoans();
        } else toast.error('Failed', { id: tid });
    });
};
    const [overtimeData, setOvertimeData] = useState([]);

    useEffect(() => {
        if (activeTab !== 'overtime') return;
        const token = localStorage.getItem('token');
        const now = new Date();
        fetch(`/api/overtime/report?month=${now.getMonth()+1}&year=${now.getFullYear()}`, 
            { headers: { Authorization: 'Bearer ' + token } })
            .then(r => r.json())
            .then(res => { if (res.success) setOvertimeData(res.data || []); })
            .catch(e => console.error('Overtime fetch error:', e));
    }, [activeTab]);

    useEffect(() => {
        if (activeTab !== 'recruitment') return;
        const token = localStorage.getItem('token');
        fetch('/api/hr/vacancies', { headers: { Authorization: 'Bearer ' + token } })
            .then(r => r.json())
            .then(res => { if (res.success) setJobPosts(res.data || []); })
            .catch(e => console.error('Vacancies fetch error:', e));
    }, [activeTab]);

    useEffect(() => {
        fetchDashboardStats();
    }, []);

    // ── Load employees + leave requests (these loaders were missing, so the
    //    Employee Master and Approvals tabs always showed 0 rows) ──────────────
    useEffect(() => {
        const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';
        const EMP_STATUS = { A: 'Active', P: 'Probation', N: 'On Notice', L: 'On Leave', I: 'Inactive', X: 'Inactive', R: 'Inactive' };
        const initials = (n) => (n || '?').split(' ').filter(Boolean).map(w => w[0]).slice(0, 2).join('').toUpperCase();

        employeeApi.getAll({ limit: 1000 })
            .then(res => {
                const rows = Array.isArray(res) ? res : (res.data || []);
                const list = rows.map(e => {
                    const name = e.full_name || [e.first_name, e.last_name].filter(Boolean).join(' ') || e.emp_code;
                    return {
                        ...e,                                   // full row: EmployeeMaster needs emp_id, dob, dept_name, …
                        id: e.emp_code || String(e.emp_id),
                        empId: e.emp_id,
                        name,
                        email: e.official_email || e.personal_email || e.email || '',
                        phone: e.phone || e.mobile || '',
                        dept: e.dept_name || '-',
                        role: e.desig_name || '-',
                        location: e.branch_name || e.work_location || e.location || '-',
                        joinDate: fmtDate(e.doj),
                        ctc: Number(e.ctc || e.gross_salary || 0).toLocaleString('en-IN'),
                        status: EMP_STATUS[e.emp_status] || e.emp_status || 'Active',
                        avatar: initials(name),
                        photo: e.profile_pic || e.photo_url || null,
                    };
                });
                setPhotoDirectory(list);
                setEmployees(list);
            })
            .catch(err => console.error('Employees load error:', err));

        leaveApi.getAllRequests()
            .then(res => {
                const rows = Array.isArray(res) ? res : (res.data || []);
                setLeaves(rows.map(l => ({
                    ...l,
                    id: l.leave_id ?? l.id,
                    emp: l.full_name || l.emp_name || '',
                    type: 'Leave',
                    from: fmtDate(l.from_date),
                    to: fmtDate(l.to_date),
                    days: l.total_days,
                    appliedAt: fmtDate(l.applied_on || l.created_at),
                    role: l.desig_name || l.dept_name || '',
                    avatar: initials(l.full_name),
                })));
            })
            .catch(err => console.error('Leave requests load error:', err));
    }, []);

    // Derived / filtered arrays
    const filteredEmployees = employees.filter(emp => {
        const q = empSearch.toLowerCase();
        const matchSearch = !q || [emp.name, emp.code, emp.id, emp.email, emp.phone, emp.dept, emp.role].some((v) => v != null && String(v).toLowerCase().includes(q));
        const matchDept   = empDept   === 'All' || emp.dept   === empDept;
        const matchStatus = empStatus === 'All' || emp.status === empStatus;
        return matchSearch && matchDept && matchStatus;
    });
    const paginatedEmployees = filteredEmployees.slice((empPage - 1) * empPageSize, empPage * empPageSize);
    const totalPages = Math.max(1, Math.ceil(filteredEmployees.length / empPageSize));
    // Missing derived/state vars
    const [tdsData, setTdsData] = useState([]);
    const [encashData, setEncashData] = useState([]);
    const [resolvePayload, setResolvePayload] = useState({ newShiftId: '', attDate: '', resolution_notes: '' });

    const totalEmp = employees.length || 0;
    const topPerf = Math.round(totalEmp * 0.2);
    const avgPerf = Math.round(totalEmp * 0.7);
    const bottomPerf = totalEmp - topPerf - avgPerf;

    const runOneClickPayroll = async () => {
        if (isPayrollLocked) return;
        const month = new Date().getMonth() + 1;
        const year = new Date().getFullYear();
        const token = localStorage.getItem('token');
        try {
            const res = await fetch('/api/payroll/process', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
                body: JSON.stringify({ month, year })
            }).then(r => r.json());
            if (res.success) {
                toast.success('Payroll processed for ' + res.data?.processed + ' employees!');
            } else {
                toast.error(res.message || 'Payroll processing failed');
            }
        } catch(err) {
            toast.error('Failed to process payroll');
        }
    };

    const handleTdsRecalculate = async () => {
        const token = localStorage.getItem('token');
        try {
            const res = await fetch('/api/hr/compliance/tds/recalculate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token }
            }).then(r => r.json());
            if (res.success) {
                toast.success('TDS recalculated successfully for all employees!');
                fetch('/api/hr/compliance/tds', { headers: { Authorization: 'Bearer ' + token } })
                    .then(r => r.json()).then(res => { if (res.success) setTdsData(res.data || []); });
            } else {
                toast.error(res.message || 'TDS recalculation failed');
            }
        } catch(err) {
            toast.error('Failed to recalculate TDS');
        }
    };

    const handleLeaveEncashmentProcess = async () => {
        const token = localStorage.getItem('token');
        try {
            const res = await fetch('/api/hr/compliance/leave-encashment/process', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token }
            }).then(r => r.json());
            if (res.success) {
                toast.success('Leave encashment processed successfully!');
                fetch('/api/hr/compliance/leave-encashment', { headers: { Authorization: 'Bearer ' + token } })
                    .then(r => r.json()).then(res => { if (res.success) setEncashData(res.data || []); });
            } else {
                toast.error(res.message || 'Leave encashment processing failed');
            }
        } catch(err) {
            toast.error('Failed to process leave encashment');
        }
    };

    const filteredLeaves = leaves.filter(l => {
        const q = leaveSearch.toLowerCase();
        const matchSearch = !q || (l.emp && l.emp.toLowerCase().includes(q));
        const matchStatus = leaveStatusFilter === 'All' || l.status === leaveStatusFilter;
        const matchType   = leaveTypeFilter   === 'All' || l.type  === leaveTypeFilter;
        return matchSearch && matchStatus && matchType;
    });

    const [showActionHistory, setShowActionHistory] = useState(false);
    const [reportPeriod, setReportPeriod] = useState('Monthly');

    const handleLeaveAction = (idOrIds, action) => {
        const ids = Array.isArray(idOrIds) ? idOrIds : [idOrIds];
        setRemarkModal({ ids, action });
        setRemarkText('');
    };

    const confirmLeaveAction = () => {
        if (!remarkModal) return;
        const { ids, action } = remarkModal;

        const now = new Date();
        const timeString = now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) + ', ' + now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });

        const apiFn = (id) =>
            action === 'Approved'
                ? leaveApi.approve(id)
                : leaveApi.reject(id, { reason: remarkText });

        Promise.allSettled(ids.map(id => apiFn(id))).then(results => {
            const succeeded = ids.filter((_, i) => results[i].status === 'fulfilled');
            const failed = ids.filter((_, i) => results[i].status === 'rejected');

            if (succeeded.length > 0) {
                let newLogs = [];
                setLeaves(prev => prev.map(l => {
                    if (succeeded.includes(l.id)) {
                        newLogs.push({
                            id: `log-${l.id}-${Date.now()}`,
                            emp: l.emp,
                            action: action,
                            type: l.type,
                            date: timeString,
                            avatar: l.avatar,
                            remark: remarkText
                        });
                        return { ...l, status: action, processedAt: timeString, processedBy: 'Admin (You)', remark: remarkText };
                    }
                    return l;
                }));
                if (newLogs.length > 0) {
                    setActionLogs(prev => [...newLogs.reverse(), ...prev]);
                }
                toast.success(`${succeeded.length} request(s) ${action === 'Approved' ? 'approved' : 'rejected'}`);
            }

            if (failed.length > 0) {
                toast.error(`${failed.length} request(s) failed. Please try again.`);
            }

            setRemarkModal(null);
            setSelectedLeaves([]);
        });
    };

    const pendingCount = (dashStats?.pending_approvals ? dashStats.pending_approvals.length : leaves.filter(l => l.status === 'Pending').length);
    const showSettingsMenu = settingsOpen && !sidebarCollapsed;
    const brand = useBranding();
    const currentSettings = SETTINGS_SECTIONS.find(x => x.id === settingsSection);
    const activeModule = moduleOf(activeTab);
    const pageTitle = activeTab === 'settings' ? 'Settings' : (activeModule && activeModule.tabs.length > 1 ? activeModule.label : (NAV_ITEMS.find(n => n.id === activeTab)?.label || 'Dashboard'));
    const hasPageHead = activeTab === 'dashboard' || (activeTab === 'settings' && !!currentSettings)
        || activeTab === 'approvals' || activeTab === 'payroll';   // attendance shows its own counts beside its tabs
    const hrUser = getUser();
    const firstName = String(hrUser.fullName || hrUser.full_name || hrUser.username || '').split(/[\s._]/)[0];
    const hourNow = new Date().getHours();
    const greeting = `${hourNow < 12 ? 'Good morning' : hourNow < 17 ? 'Good afternoon' : 'Good evening'}${firstName ? `, ${firstName}` : ''}`;
    const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

    // ─── Sidebar ───────────────────────────────────────────────────────────────

    return (
        <HRModuleContext.Provider value={{
        actionMenuRef,
        appraisalModal,
        appraisalsData,
        avgPerf,
        bottomPerf,
        candidateModal,
        candidates,
        claimsData,
        confirmLeaveAction,
        dashLayout,
        dashLoading,
        dashStats,
        draftData,
        editingEmployee,
        editingSalaryEmployee,
        empDept,
        empPage,
        empPageSize,
        empSearch,
        empStatus,
        employees,
        encashData,
        fetchAppraisals,
        filteredEmployees,
        filteredLeaves,
        handleClaimAction,
        handleDeleteNotice,
        handleLeaveAction,
        handleLeaveEncashmentProcess,
        handlePublishNotice,
        handleTdsRecalculate,
        isPayrollLocked,
        leaveSearch,
        leaveStatusFilter,
        leaveTypeFilter,
        leaves,
        loansData,
        noticeForm,
        openActionMenu,
        paginatedEmployees,
        payrollSearch,
        payrollStep,
        payrollTotals,
        pendingCount,
        previewPayslip,
        remarkModal,
        remarkText,
        reportPeriod,
        reportPreview,
        resolvePayload,
        runOneClickPayroll,
        selectedLeaves,
        setActiveTab,
        setAppraisalModal,
        setCandidateModal,
        setEditingEmployee,
        setEditingSalaryEmployee,
        setEmpDept,
        setEmpPage,
        setEmpSearch,
        setEmpStatus,
        setIsPayrollLocked,
        setLeaveProcessModal,
        setLeaveSearch,
        setLeaveStatusFilter,
        setLeaveTypeFilter,
        setNoticeForm,
        setOpenActionMenu,
        setPayrollSearch,
        setPayrollStep,
        setPreviewPayslip,
        setRemarkModal,
        setRemarkText,
        setReportPeriod,
        setReportPreview,
        setResolvePayload,
        setSelectedLeaves,
        setShowCustomize,
        setShowJobPostModal,
        setShowNoticeModal,
        setShowNotif,
        setTaxRecalcModal,
        setTicketSearch,
        setTicketStatusFilter,
        setViewTicketDrawer,
        shifts,
        showCustomize,
        tdsData,
        ticketSearch,
        ticketStatusFilter,
        tickets,
        topPerf,
        totalPages,
        updateDashLayout,
        viewTicketDrawer,
    }}>
<div className="hr-module-root hr-shell">

            {/* ── Left Sidebar ─────────────────────────────────────────────── */}
            <aside className="hr-sidebar hs hs--rail" aria-label="HR navigation">
                {/* Company mark at the top of the rail */}
                <div className="hs-brand" title={brand.company_name || 'HRMS'}>
                    {brand.logo_url
                        ? <img className="hs-logo img" src={brand.logo_url} alt={brand.company_name || ''} />
                        : <span className="hs-logo" aria-hidden="true">{initialsOf(brand.company_name)}</span>}
                </div>

                <nav className="hs-nav">
                    {MODULES.map((mod, mi) => {
                        const item = NAV_ITEMS.find(n => n.id === mod.icon);
                        const isActive = mod.tabs.includes(activeTab);
                        const badgeNum = mod.key === 'approvals' ? pendingCount
                            : mod.key === 'helpdesk' ? (tickets.filter(t => t.status === 'Open').length || null) : null;
                        return (
                            <React.Fragment key={mod.key}>
                                {mi > 0 && MODULES[mi - 1].group !== mod.group && <hr className="hs-sep" />}
                                <button type="button"
                                    onClick={() => setActiveTab(isActive ? activeTab : (lastTab[mod.key] || mod.tabs[0]))}
                                    className={`hs-item${isActive ? ' is-active' : ''}`}
                                    aria-current={isActive ? 'page' : undefined}
                                    title={mod.tabs.length > 1 ? `${mod.label}: ${mod.tabs.map(t => TAB_LABEL[t]).join(', ')}` : mod.label}>
                                    <span className="hs-icon">
                                        {item?.icon}
                                        {badgeNum > 0 && <span className="hs-badge">{badgeNum > 99 ? '99+' : badgeNum}</span>}
                                    </span>
                                    <span className="hs-label">{mod.label}</span>
                                </button>
                            </React.Fragment>
                        );
                    })}
                </nav>

                <div className="hs-foot">
                    <button type="button" title="Settings"
                        onClick={() => { setSettingsSection(null); setActiveTab('settings'); }}
                        className={`hs-item${activeTab === 'settings' ? ' is-active' : ''}`}
                        aria-current={activeTab === 'settings' ? 'page' : undefined}>
                        <span className="hs-icon"><Settings size={18} /></span>
                        <span className="hs-label">Settings</span>
                    </button>
                </div>
            </aside>

            {/* ── Main Content ─────────────────────────────────────────────── */}
            <div className="hr-main-content">
                <TopBar dark search title={pageTitle} actions={(
                    <>
                        <div className="gh-action-wrap">
                            <button type="button" className={`gh-icon-btn${showNotif ? ' is-open' : ''}`} onClick={() => setShowNotif(!showNotif)}
                                aria-label={`Notifications${pendingCount ? `, ${pendingCount} pending` : ''}`} title="Notifications">
                                <Bell size={18} />
                                {pendingCount > 0 && <span className="gh-dot">{pendingCount > 99 ? '99+' : pendingCount}</span>}
                            </button>
                            {showNotif && <NotifSection />}
                        </div>
                        <button type="button" className={`gh-icon-btn${activeTab === 'settings' ? ' is-on' : ''}`} title="Settings" aria-label="Settings"
                            onClick={() => { setSettingsSection(null); setActiveTab('settings'); }}>
                            <Settings size={18} />
                        </button>
                    </>
                )} />

                {/* ── Tabs of the current module (Employees, Time, Payroll, Performance) ── */}
                {activeModule && activeModule.tabs.length > 1 && (
                    <div className="hm-tabs" role="tablist" aria-label={activeModule.label}>
                        {activeModule.tabs.map((t) => (
                            <button key={t} type="button" role="tab" aria-selected={activeTab === t}
                                className={`hm-tab${activeTab === t ? ' is-on' : ''}`} onClick={() => setActiveTab(t)}>
                                {NAV_ITEMS.find(n => n.id === t)?.icon}{TAB_LABEL[t]}
                            </button>
                        ))}
                    </div>
                )}

                {/* ── Page Header Bar — sticky within right content ─────────── */}
                <div className={`hp${hasPageHead ? '' : ' is-empty'}`}>
                    {/* Left: Page Title */}
                    {(activeTab === 'dashboard' || (activeTab === 'settings' && currentSettings)) && (
                        <div className="hp-title">
                            {activeTab === 'settings' && (
                                <button type="button" className="hp-back" onClick={() => setSettingsSection(null)}>
                                    <ChevronLeft size={16} aria-hidden="true" /> All settings
                                </button>
                            )}
                            <h1>{activeTab === 'settings' ? currentSettings.label : greeting}</h1>
                            {activeTab === 'dashboard' && <p className="hp-sub">{today}</p>}
                        </div>
                    )}

                    {/* Center: Dynamic Contextual Header (Stats / Stepper) - Centered in remaining space */}
                    <div className="hp-context">
                        {/* Approvals Stat Counters */}
                        {activeTab === 'approvals' && (
                            <div style={{ display: 'flex', gap: '8px' }}>
                                {[
                                    { label: 'All Requests', count: leaves.length, color: '#2563eb', bg: '#eff6ff' },
                                    { label: 'Pending',      count: leaves.filter(l => l.status === 'Pending').length,  color: '#b45309', bg: '#fef3c7' },
                                    { label: 'Approved',     count: leaves.filter(l => l.status === 'Approved').length, color: '#16a34a', bg: '#dcfce7' },
                                    { label: 'Rejected',     count: leaves.filter(l => l.status === 'Rejected').length, color: '#dc2626', bg: '#fee2e2' },
                                ].map(f => (
                                    <div key={f.label} style={{ background: '#fff', border: '1px solid #e0e0e0', borderRadius: '4px', padding: '5px 12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <span style={{ fontSize: '15px', fontWeight: 500, color: f.color }}>{f.count}</span>
                                        <span style={{ fontSize: '13px', color: '#424242', fontWeight: 400 }}>{f.label}</span>
                                    </div>
                                ))}
                                <button onClick={() => setShowActionHistory(true)} style={{ background: 'transparent', border: '1px solid transparent', borderRadius: '4px', padding: '5px 10px', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', marginLeft: '8px' }} onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'} onMouseLeave={e => e.currentTarget.style.background = '#fff'}>
                                    <Clock size={14} color="#2563eb" />
                                    <span style={{ fontSize: '14px', color: '#2563eb', fontWeight: 400 }}>View history</span>
                                </button>
                            </div>
                        )}
                        
                        {/* Attendance Stat Counters */}
                        {activeTab === 'attendance' && attendanceStats && (
                            <div style={{ display: 'flex', gap: '8px' }}>
                                {[
                                    { label: 'Total Employees', count: attendanceStats.totalEmp, color: '#3b82f6', bg: '#eff6ff' },
                                    { label: 'Present Today',   count: attendanceStats.present,  color: '#16a34a', bg: '#f0fdf4' },
                                    { label: 'Absent',          count: attendanceStats.absent,   color: '#ef4444', bg: '#fef2f2' },
                                    { label: 'Late Arrivals',   count: attendanceStats.lateCount,color: '#d97706', bg: '#fffbeb' },
                                    { label: 'On Leave',        count: attendanceStats.onLeave,  color: '#8b5cf6', bg: '#f5f3ff' },
                                ].map(f => (
                                    <div key={f.label} style={{ background: '#fff', border: '1px solid #e0e0e0', borderRadius: '4px', padding: '5px 12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <span style={{ fontSize: '15px', fontWeight: 500, color: f.color }}>{f.count}</span>
                                        <span style={{ fontSize: '13px', color: '#424242', fontWeight: 400 }}>{f.label}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                        
                        {/* Payroll Stepper */}
                        {activeTab === 'payroll' && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                {[
                                    { step: 1, label: 'Attendance', status: 'done' },
                                    { step: 2, label: 'Leaves', status: 'done' },
                                    { step: 3, label: 'Draft', status: 'active' },
                                    { step: 4, label: 'Approval', status: 'pending' },
                                    { step: 5, label: 'Payout', status: 'pending' }
                                ].map((s, idx) => (
                                    <React.Fragment key={idx}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <div style={{ 
                                                width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 500,
                                                background: s.status === 'done' ? '#16a34a' : s.status === 'active' ? '#2563eb' : '#f1f5f9',
                                                color: s.status === 'pending' ? '#94a3b8' : '#fff',
                                                boxShadow: s.status === 'active' ? `0 0 0 3px rgba(37,99,235,0.2)` : 'none',
                                                border: s.status === 'pending' ? '1px solid #cbd5e1' : 'none',
                                                flexShrink: 0
                                            }}>
                                                {s.status === 'done' ? <CheckCircle size={12} /> : s.step}
                                            </div>
                                            <div style={{ fontSize: '11px', fontWeight: 500, color: s.status === 'active' ? '#0f172a' : '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', whiteSpace: 'nowrap' }}>{s.label}</div>
                                        </div>
                                        {idx < 4 && <div style={{ width: '24px', height: '1px', background: s.status === 'done' ? '#16a34a' : '#cbd5e1', flexShrink: 0 }} />}
                                    </React.Fragment>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* ── Tab Content — scrolls with the page ─────────────────── */}
                <div className="hr-page-body">

                    {/* ════════════ DASHBOARD ════════════ */}
                    {activeTab === 'dashboard' && <DashboardTab />}

                    {/* ════════════ EMPLOYEE MASTER ════════════ */}
                    {activeTab === 'people' && <PeopleTab />}
                    {activeTab === 'journeys' && <JourneysTab />}
                    {activeTab === 'engage' && <EngageTab />}
                    {activeTab === 'hiring' && <HiringTab />}
                    {activeTab === 'learning' && <LearningTab />}
                    {activeTab === 'timesheets' && <TimesheetsTab />}

                    {activeTab === 'employees' && (
                        <EmployeesTab />
                    )}

                    {/* ════════════ ATTENDANCE ════════════ */}
                    {activeTab === 'attendance' && (
                        <AttendanceTab employees={employees} onStatsUpdate={setAttendanceStats} />
                    )}

                    {/* ════════════ APPROVALS ════════════ */}
                    {activeTab === 'approvals' && (
                        <ApprovalsTab />
                    )}

                    {/* ════════════ PAYROLL ════════════ */}
                    {activeTab === 'payroll' && (
                        <PayrollTab />
                    )}

                    {/* ════════════ COMPLIANCE & TAX ════════════ */}
                    {activeTab === 'compliance' && (
                        <ComplianceTab />
                    )}

                    {/* ════════════ REPORTS ════════════ */}
                    {activeTab === 'reports' && <ReportsHub />}

                    {/* ════════════ SETTINGS ════════════ */}
                    {activeTab === 'settings' && (
                        settingsSection
                            ? <div style={{ minHeight: '600px' }}><PayrollSettings section={settingsSection} onSectionChange={setSettingsSection} /></div>
                            : <SettingsHome employees={employees} onOpen={setSettingsSection} />
                    )}

                    {/* ════════════ RECRUITMENT & ATS ════════════ */}
                    {activeTab === 'recruitment' && (
                        <RecruitmentTab />
                    )}

                    {/* ════════════ PERFORMANCE & APPRAISALS ════════════ */}
                    {activeTab === 'performance' && (
                        <PerformanceTab />
                    )}

                    {/* ════════════ CLAIMS & LOANS ════════════ */}
                    {activeTab === 'claims' && (
                        <ClaimsTab />
                    )}
                    {/* ════════════ HELPDESK TICKETS ════════════ */}
                    {activeTab === 'helpdesk' && (
                        <HelpdeskTab />
                    )}

                </div>
            </div>

            {/* ── Payroll Success Modal ─────────────────────────────────────── */}
            {showPayrollModal && (
                <div style={{ position: 'fixed', top: '70px', left: 0, right: 0, bottom: 0, background: 'rgba(15,23,42,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '24px' }}>
                    <div style={{ background: T.white, borderRadius: '16px', width: '100%', maxWidth: '480px', padding: '40px', textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
                        <div style={{ background: T.successBg, width: '72px', height: '72px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                            <CheckCircle size={40} color={T.success} />
                        </div>
                        <div style={{ fontSize: '20px', fontWeight: 500, color: T.text, marginBottom: '10px' }}>Payroll Executed Successfully!</div>
                        <div style={{ color: T.textMid, fontSize: '13px', marginBottom: '28px', lineHeight: 1.6 }}>
                            Journal vouchers posted to Accounts for September 2026.<br />
                            Payslips emailed to all <strong>{draftData.length} employees</strong>.
                        </div>
                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                            <Btn variant="ghost" onClick={() => setShowPayrollModal(false)}>Close</Btn>
                            <Btn variant="primary" onClick={() => setShowPayrollModal(false)}>View Posted Voucher</Btn>
                        </div>
                    </div>
                </div>
            )}
            {/* ── Action History Drawer ────────────────────────────────────────── */}
            <div style={{
                position: 'fixed', top: '70px', right: 0, bottom: 0, width: '100%', maxWidth: '380px',
                background: '#fff', boxShadow: '-4px 0 30px rgba(0,0,0,0.1)',
                transform: showActionHistory ? 'translateX(0)' : 'translateX(100%)',
                transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                zIndex: 99999, display: 'flex', flexDirection: 'column'
            }}>
                <div style={{ padding: '20px 24px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Clock size={20} color="#2563eb" />
                        <span style={{ fontSize: '16px', fontWeight: 500, color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Action History</span>
                    </div>
                    <button onClick={() => setShowActionHistory(false)} style={{ background: '#f1f5f9', border: 'none', cursor: 'pointer', color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '6px', borderRadius: '50%', transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = '#e2e8f0'} onMouseLeave={e => e.currentTarget.style.background = '#f1f5f9'}>
                        <X size={18} />
                    </button>
                </div>
                
                <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
                    {actionLogs.length === 0 && <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 500 }}>No recent actions.</div>}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        {actionLogs.map((log, idx) => (
                            <div key={log.id} style={{ display: 'flex', gap: '14px', position: 'relative' }}>
                                {/* Timeline line */}
                                {idx !== actionLogs.length - 1 && (
                                    <div style={{ position: 'absolute', left: '15.5px', top: '34px', bottom: '-20px', width: '2px', background: '#e2e8f0' }} />
                                )}
                                <img src={log.avatar} style={{ width: '34px', height: '34px', borderRadius: '50%', border: '2px solid #fff', boxShadow: '0 0 0 1px #cbd5e1', flexShrink: 0, zIndex: 1, backgroundColor: '#fff', objectFit: 'cover' }} />
                                <div style={{ paddingTop: '2px' }}>
                                    <div style={{ fontSize: '13px', color: '#475569', lineHeight: '1.5' }}>
                                        <span style={{ fontWeight: 500, color: '#0f172a' }}>{log.emp}</span>'s {log.type.toLowerCase()} request was <span style={{ fontWeight: 500, color: log.action === 'Approved' ? '#16a34a' : '#dc2626' }}>{log.action.toLowerCase()}</span>.
                                    </div>
                                    {log.remark && (
                                        <div style={{ marginTop: '8px', padding: '8px 12px', background: '#f8fafc', borderRadius: '6px', borderLeft: '3px solid #cbd5e1', fontSize: '12px', color: '#475569', display: 'flex', gap: '8px' }}>
                                            <MessageSquare size={14} style={{ flexShrink: 0, marginTop: '2px' }} />
                                            <span style={{ fontStyle: 'italic' }}>{log.remark}</span>
                                        </div>
                                    )}
                                    <div style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 500, marginTop: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{log.date}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div style={{ padding: '16px 24px', borderTop: '1px solid #f1f5f9', background: '#fff', flexShrink: 0 }}>
                    <button onClick={() => setShowActionHistory(false)} style={{ width: '100%', padding: '12px', background: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '8px', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', transition: 'all 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = '#e2e8f0'} onMouseLeave={e => e.currentTarget.style.background = '#f1f5f9'}>
                        <X size={16} /> Close History
                    </button>
                </div>
            </div>

            {/* History Drawer Overlay */}
            {showActionHistory && (
                <div onClick={() => setShowActionHistory(false)} style={{
                    position: 'fixed', top: '70px', left: 0, right: 0, bottom: 0,
                    background: 'rgba(15, 23, 42, 0.3)', backdropFilter: 'blur(2px)',
                    zIndex: 9998, transition: 'opacity 0.3s'
                }} />
            )}

            {/* ── Remark Modal ────────────────────────────────────────── */}
            {remarkModal && (
                <RemarkModal />
            )}

            {/* NEW JOB POST MODAL */}
            {showJobPostModal && (
                <JobPostModal />
            )}

            {/* SALARY ADJUSTMENTS MODAL */}
            {editingSalaryEmployee && (
                <SalaryEmployeeSection />
            )}

            {/* PREVIEW PAYSLIP MODAL */}
            {previewPayslip && (
                <PreviewPayslipSection />
            )}

            {createPortal(
            <>
            
            {/* CIRCULATE NOTICE MODAL */}
            {showNoticeModal && (
                <NoticeModal />
            )}

                            {/* HELPDESK TICKET SIDE DRAWER */}
            {viewTicketDrawer && (
                <ViewTicketDrawer />
            )}

            {/* CANDIDATE MODAL */}
            {candidateModal && (
                <CandidateModal />
            )}

            

        
            {/* REPORT PREVIEW MODAL */}
            {reportPreview && (
                <ReportPreviewSection />
            )}

            {/* TAX RECALCULATE MODAL */}
            {taxRecalcModal && (
                <TaxRecalcModal />
            )}

            {/* LEAVE ENCASHMENT MODAL */}
            {leaveProcessModal && (
                <LeaveProcessModal />
            )}

            {/* APPRAISAL MODALS */}
            {appraisalModal && (
                <AppraisalModal />
            )}

            </>,
            document.body
            )}
        </div>
    </HRModuleContext.Provider>
    );
}
