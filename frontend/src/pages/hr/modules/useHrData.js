// Data of the HR portal, loaded from the API. HRModule calls these hooks in this order, which is the order the
// loaders ran in before the split (tickets, appraisals / compliance, claims, overtime, vacancies, dashboard, people).
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { employeeApi, leaveApi } from '../../../services/hrms.service';
import { loadDashLayout, saveDashLayout } from '../../../components/DashboardCustomizer';
import { HRMS_SEARCH_EVENT } from '../../../layouts/HrmsLayout';
import { setPhotoDirectory } from '../photos';

/** Search / filters / page of the Employee list; the top-bar search opens it filtered. */
export function useEmployeeFilters(setActiveTab) {
    const [empSearch, setEmpSearch] = useState('');
    const [empDept, setEmpDept] = useState('All');
    const [empStatus, setEmpStatus] = useState('All');
    const [empPage, setEmpPage] = useState(1);
    const empPageSize = 10;
    // Top-bar search: open Employee Master filtered by the text typed there
    useEffect(() => {
        const onSearch = (e) => { setActiveTab('employees'); setEmpSearch(e.detail || ''); setEmpPage(1); };
        window.addEventListener(HRMS_SEARCH_EVENT, onSearch);
        return () => window.removeEventListener(HRMS_SEARCH_EVENT, onSearch);
    }, []);
    return { empSearch, setEmpSearch, empDept, setEmpDept, empStatus, setEmpStatus, empPage, setEmpPage, empPageSize };
}

/** Helpdesk tickets (also counted on the sidebar). */
export function useHelpdeskTickets() {
    const [tickets, setTickets] = useState([]);
    const [ticketSearch, setTicketSearch] = useState('');
    const [ticketStatusFilter, setTicketStatusFilter] = useState('All');
    useEffect(() => {
        const token = localStorage.getItem('token');
        fetch('/api/hr/tickets', { headers: { Authorization: 'Bearer ' + token } })
            .then(r => r.json())
            .then(res => { if (res.success) setTickets(res.data || []); })
            .catch(() => {});
    }, []);
    const [ticketModal, setTicketModal] = useState(null);
    return { tickets, ticketSearch, setTicketSearch, ticketStatusFilter, setTicketStatusFilter, ticketModal, setTicketModal };
}

/** Appraisals (Performance tab) and TDS / leave encashment (Compliance tab), loaded when the tab opens. */
export function useComplianceData(activeTab) {
    const [appraisals, setAppraisals] = useState([]);
    const [appraisalsData, setAppraisalsData] = useState([]);
    const [appraisalLoading, setAppraisalLoading] = useState(false);
    const [tdsData, setTdsData] = useState([]);
    const [encashData, setEncashData] = useState([]);
    const [complianceData, setComplianceData] = useState(null);
    const [appraisalFilter, setAppraisalFilter] = useState('All');
    const [appraisalSearch, setAppraisalSearch] = useState('');
    const [leaveEncashData, setLeaveEncashData] = useState([]);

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

    return {
        appraisals, setAppraisals, appraisalsData, appraisalLoading, fetchAppraisals, tdsData, encashData,
        complianceData, setComplianceData, appraisalFilter, setAppraisalFilter, appraisalSearch, setAppraisalSearch,
        leaveEncashData, setLeaveEncashData, handleTdsRecalculate, handleLeaveEncashmentProcess,
    };
}

/** Expense claims and loans (Claims tab), loaded when the tab opens. */
export function useClaimsData(activeTab) {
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

    return { claimsData, loansData, claimsLoading, handleClaimAction };
}

/** Overtime report of this month (loaded when the 'overtime' tab is open). */
export function useOvertimeReport(activeTab) {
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
    return { overtimeData };
}

/** Job openings and candidates (Recruitment tab), loaded when the tab opens. */
export function useVacancies(activeTab) {
    const [candidates, setCandidates] = useState([]);
    const [jobPosts, setJobPosts] = useState([]);
    useEffect(() => {
        if (activeTab !== 'recruitment') return;
        const token = localStorage.getItem('token');
        fetch('/api/hr/vacancies', { headers: { Authorization: 'Bearer ' + token } })
            .then(r => r.json())
            .then(res => { if (res.success) setJobPosts(res.data || []); })
            .catch(e => console.error('Vacancies fetch error:', e));
    }, [activeTab]);
    return { candidates, setCandidates, jobPosts };
}

/** Dashboard figures, the notice form and the personal dashboard layout. */
export function useDashboardData() {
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

    // Dashboard layout (which widgets, order, width) — saved per user in this browser
    const [dashLayout, setDashLayout] = useState(loadDashLayout);
    const [showCustomize, setShowCustomize] = useState(false);
    const updateDashLayout = (next) => { setDashLayout(next); saveDashLayout(next); };

    useEffect(() => {
        fetchDashboardStats();
    }, []);

    return {
        showNoticeModal, setShowNoticeModal, noticeForm, setNoticeForm, dashStats, dashLoading,
        handlePublishNotice, handleDeleteNotice, dashLayout, showCustomize, setShowCustomize, updateDashLayout,
    };
}

/** Employees and leave requests. (These loaders were missing once, so the Employee Master and Approvals tabs
 *  always showed 0 rows.) */
export function useEmployeesAndLeaves() {
    const [employees, setEmployees] = useState([]);
    const [leaves, setLeaves] = useState([]);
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
    return { employees, leaves, setLeaves };
}
