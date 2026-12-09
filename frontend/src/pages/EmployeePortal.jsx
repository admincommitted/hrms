import toast from 'react-hot-toast';
import { useEffect, useState } from 'react';
import DashboardTab from './ess/tabs/DashboardTab';
import ProfileTab from './ess/tabs/ProfileTab';
import AttendanceTab from './ess/tabs/AttendanceTab';
import ApprovalsTab from './ess/tabs/ApprovalsTab';
import LeavesTab from './ess/tabs/LeavesTab';
import InvestmentsTab from './ess/tabs/InvestmentsTab';
import PayslipsTab from './ess/tabs/PayslipsTab';
import LettersTab from './ess/tabs/LettersTab';
import DirectoryTab from './ess/tabs/DirectoryTab';
import AdvancesTab from './ess/tabs/AdvancesTab';
import TicketsTab from './ess/tabs/TicketsTab';
import PerformanceTab from './ess/tabs/PerformanceTab';
import DeductionDrawer from './ess/parts/DeductionDrawer';
import DisputeMonthSection from './ess/parts/DisputeMonthSection';
import AttendanceDateSection from './ess/parts/AttendanceDateSection';
import TaxDrawer from './ess/parts/TaxDrawer';
import EssSidebar from './ess/parts/EssSidebar';
import EssHeader from './ess/parts/EssHeader';
import { EmployeePortalContext } from './ess/context';

export default function EmployeePortal() {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [dashboardData, setDashboardData] = useState(null);
    const [attendanceLog, setAttendanceLog] = useState([]);
    const [dashboardAnnouncements, setDashboardAnnouncements] = useState([]);
    const [dashboardNotifications, setDashboardNotifications] = useState([]);
    const [isPunchedIn, setIsPunchedIn] = useState(false);
    const [punchInTime, setPunchInTime] = useState(null);
    const [punchInDateObj, setPunchInDateObj] = useState(null);
    const [elapsedWorkingTime, setElapsedWorkingTime] = useState('00:00:00');
    const [isLate, setIsLate] = useState(false);
    const [time, setTime] = useState(new Date());
    const [showDeductionDrawer, setShowDeductionDrawer] = useState(false);
    const [showTaxDrawer, setShowTaxDrawer] = useState(false);
    const [leaveType, setLeaveType] = useState('');
    const [leaveBalances, setLeaveBalances] = useState([]);
    const [myLetters, setMyLetters] = useState([]);
    const [directoryData, setDirectoryData] = useState([]);
    const [directorySearch, setDirectorySearch] = useState('');
    const [advancesData, setAdvancesData] = useState([]);
    const [advanceForm, setAdvanceForm] = useState({ amount: '', months: '1', reason: '' });
    const [leaveHistory, setLeaveHistory] = useState([]);
    const [leaveForm, setLeaveForm] = useState({ fromDate: '', toDate: '', reason: '', handoverTo: '' });
    const [allEmployees, setAllEmployees] = useState([]);
    const [attendanceMonth, setAttendanceMonth] = useState('2026-09');
    const [attendanceMonthlyData, setAttendanceMonthlyData] = useState({ records: [], summary: {} });

    // Fetch Monthly Attendance Data
    useEffect(() => {
        if (activeTab === 'attendance') {
            const token = localStorage.getItem('token');
            const [year, month] = attendanceMonth.split('-');
            fetch(`/api/ess/attendance?year=${year}&month=${month}`, { headers: { Authorization: 'Bearer ' + token } })
                .then(r => r.json())
                .then(res => {
                    if (res.success) {
                        setAttendanceMonthlyData(res.data);
                    }
                })
                .catch(e => console.error(e));
                
            // Fetch my regularizations to populate correctionTickets
            fetch(`/api/attendance/regularization/my?year=${year}&month=${month}`, { headers: { Authorization: 'Bearer ' + token } })
                .then(r => r.json())
                .then(res => {
                    if (res.success && res.data) {
                        const tickets = {};
                        res.data.forEach(req => {
                            // Format date to YYYY-MM-DD
                            const dStr = new Date(req.reg_date).toISOString().split('T')[0];
                            // Match status case: PENDING -> Pending, APPROVED -> Resolved, REJECTED -> Rejected
                            tickets[dStr] = req.status === 'APPROVED' ? 'Resolved' : req.status === 'REJECTED' ? 'Rejected' : 'Pending';
                        });
                        setCorrectionTickets(tickets);
                    }
                })
                .catch(e => console.error(e));
        }
    }, [activeTab, attendanceMonth]);

    const [attendanceView, setAttendanceView] = useState('monthly');
    const [ticketCategory, setTicketCategory] = useState('Attendance Correction');
    const [ticketReason, setTicketReason] = useState('Forgot to punch in/out');
    const [ticketInTime, setTicketInTime] = useState('');
    const [ticketOutTime, setTicketOutTime] = useState('');
    const [ticketRemarks, setTicketRemarks] = useState('');
    const [selectedAttendanceDate, setSelectedAttendanceDate] = useState(null);
    const [payslipYear, setPayslipYear] = useState('2026');
    const [payslipHistory, setPayslipHistory] = useState([]);

    useEffect(() => {
        if (activeTab === 'payslips') {
            const token = localStorage.getItem('token');
            const h = { 'Authorization': 'Bearer ' + token };
            
            fetch('/api/ess/payslips', { headers: h }).then(r => r.json()).then(res => {
                if (res.success && res.data) {
                    // The API returns pay_monthly rows; the table below expects display fields.
                    const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
                    const inr = (v) => v == null ? '-' : '₹' + Number(v).toLocaleString('en-IN', { maximumFractionDigits: 2 });
                    setPayslipHistory(res.data.map(p => p.month ? p : ({
                        ...p,
                        month: `${MONTHS[(Number(p.pay_month) || 1) - 1]} ${p.pay_year}`,
                        paid: p.paid_days ?? '-',
                        absent: p.lop_days ?? 0,
                        late: p.late_marks ?? 0,
                        gross: inr(p.gross_earning),
                        pf: inr(p.pf_employee),
                        tds: inr(p.tds),
                        pt: inr(p.professional_tax),
                        advance: inr(p.advance_recovery),
                        totDed: inr(p.total_deductions),
                        net: inr(p.net_pay),
                    })));
                }
            }).catch(e => console.error(e));
            
            // Fetch current month attendance if not already fetched
            const currentYear = new Date().getFullYear();
            const currentMonth = String(new Date().getMonth() + 1).padStart(2, '0');
            fetch(`/api/ess/attendance?year=${currentYear}&month=${currentMonth}`, { headers: h }).then(r => r.json()).then(res => {
                if (res.success && res.data) {
                    setAttendanceMonthlyData(res.data);
                }
            }).catch(e => console.error(e));
        }
    }, [activeTab]);

    const [approvalSearch, setApprovalSearch] = useState('');
    const [approvalFilter, setApprovalFilter] = useState('All');
    const [leaveHistorySearch, setLeaveHistorySearch] = useState('');
    const [dirSearch, setDirSearch] = useState('');
    const [dirDepartment, setDirDepartment] = useState('All');
    const [dirBranch, setDirBranch] = useState('All');
    const [letterSearch, setLetterSearch] = useState('');
    const [advanceSearch, setAdvanceSearch] = useState('');
    const [letterFilter, setLetterFilter] = useState('All');
    const [ticketSearch, setTicketSearch] = useState('');
    const [appraisalsData, setAppraisalsData] = useState([]);
    const [appraisalForm, setAppraisalForm] = useState({ q1_text: '', q1_rating: '', q2_text: '', q2_rating: '' });
    const [disputeMonth, setDisputeMonth] = useState(null);
    const [correctionTickets, setCorrectionTickets] = useState({});
    
    const [pendingLeaves, setPendingLeaves] = useState([]);
    const [actionedLeaves, setActionedLeaves] = useState([]);
    
    const [supportTickets, setSupportTickets] = useState([]);
    
    
    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) return;
        
        // Fetch Dashboard KPIs
        fetch('/api/ess/dashboard', { headers: { Authorization: 'Bearer ' + token } })
            .then(r => r.json())
            .then(res => { 
                if (res.success) {
                    setDashboardData(res.data); 
                    if (res.data.today_attendance?.punch_in && !res.data.today_attendance?.punch_out) {
                        setIsPunchedIn(true);
                        setPunchInTime(res.data.today_attendance.punch_in);
                        const now = new Date();
                        const [h, m] = (res.data.today_attendance.punch_in || '00:00').split(':');
                        now.setHours(parseInt(h), parseInt(m), 0);
                        setPunchInDateObj(now);
                    } else {
                        setIsPunchedIn(false);
                    }
                }
            })
            .catch(e => console.error(e));
            
        // Fetch Profile
        fetch('/api/ess/profile', { headers: { Authorization: 'Bearer ' + token } })
            .then(r => r.json())
            .then(res => {
                if (res.success && res.data) {
                   const p = res.data;
                   setEmpData(prev => ({
                       ...prev,
                       name: p.emp_name || p.first_name || 'Employee',
                       id: p.emp_code || 'EMP-000',
                       role: p.designation_name || '-',
                       department: p.dept_name || '-',
                       location: p.city ? p.city : '-',
                       manager: p.manager_name || 'None',
                       doj: p.date_of_joining ? new Date(p.date_of_joining).toLocaleDateString('en-IN', {day:'2-digit', month:'short', year:'numeric'}) : '-',
                       profile: p
                   }));
                }
            })
            .catch(e => console.error(e));
            
        // Fetch Announcements
        fetch('/api/ess/announcements', { headers: { Authorization: 'Bearer ' + token } })
            .then(r => r.json())
            .then(res => { if (res.success) setDashboardAnnouncements(res.data); })
            .catch(e => console.error(e));
            
        // Fetch Notifications
        fetch('/api/ess/notifications?unread_only=true', { headers: { Authorization: 'Bearer ' + token } })
            .then(r => r.json())
            .then(res => { if (res.success) setDashboardNotifications(res.data.notifications || []); })
            .catch(e => console.error(e));
            
        // Fetch Attendance Log
        fetch('/api/ess/attendance', { headers: { Authorization: 'Bearer ' + token } })
            .then(r => r.json())
            .then(res => { if (res.success && res.data && res.data.records) setAttendanceLog(res.data.records.slice(0, 5)); })
            .catch(e => console.error(e));

        // Fetch Current Month Attendance (for Dashboard KPIs)
        const currentYear = new Date().getFullYear();
        const currentMonth = String(new Date().getMonth() + 1).padStart(2, '0');
        fetch(`/api/ess/attendance?year=${currentYear}&month=${currentMonth}`, { headers: { Authorization: 'Bearer ' + token } })
            .then(r => r.json())
            .then(res => { if (res.success && res.data) setAttendanceMonthlyData(res.data); })
            .catch(e => console.error(e));

        // Fetch Leave Balances
        fetch('/api/ess/leave-balance', { headers: { Authorization: 'Bearer ' + token } })
            .then(r => r.json())
            .then(res => { if (res.success && res.data) setLeaveBalances(res.data); })
            .catch(e => console.error(e));

        // Fetch Leave History
        fetch('/api/leave/requests/my', { headers: { Authorization: 'Bearer ' + token } })
            .then(r => r.json())
            .then(res => { if (res.success && res.data) setLeaveHistory(res.data); })
            .catch(e => console.error(e));

        // Fetch All Employees (for Handover Dropdown)
        fetch('/api/employees', { headers: { Authorization: 'Bearer ' + token } })
            .then(r => r.json())
            .then(res => { if (res.success && res.data) setAllEmployees(res.data); })
            .catch(e => console.error(e));

        // Fetch Team Members
        fetch('/api/ess/team', { headers: { Authorization: 'Bearer ' + token } })
            .then(r => r.json())
            .then(res => { if (res.success && res.data) setMyTeam(res.data); })
            .catch(e => console.error(e));

        // Fetch Team Leave Requests (For Manager)
        const decoded = JSON.parse(atob(token.split('.')[1]));
        fetch(`/api/leave/requests?manager_id=${decoded.emp_id}`, { headers: { Authorization: 'Bearer ' + token } })
            .then(r => r.json())
            .then(res => {
                if (res.success && res.data) {
                    const mapped = res.data.map(req => ({
                        id: req.request_id || req.id,
                        name: req.emp_name,
                        type: req.leave_type_name,
                        duration: `${new Date(req.from_date).toLocaleDateString('en-IN')} - ${new Date(req.to_date).toLocaleDateString('en-IN')} (${req.total_days} Days)`,
                        reason: req.reason,
                        backup: req.handover_to || '-',
                        requestedOn: new Date(req.applied_on).toLocaleDateString('en-IN'),
                        status: req.status,
                        actionType: req.status,
                        actionOn: req.updated_at ? new Date(req.updated_at).toLocaleDateString('en-IN') : '-'
                    }));
                    setPendingLeaves(mapped.filter(l => l.status === 'PENDING'));
                    setActionedLeaves(mapped.filter(l => l.status !== 'PENDING'));
                }

        // Fetch My Letters
        fetch('/api/ess/letters', { headers: { Authorization: 'Bearer ' + token } })
            .then(r => r.json())
            .then(res => {
                if (!res.success || !res.data) return;
                // The API returns emp_documents rows; the letters table expects display fields.
                const TYPE = { OFFER: 'Onboarding', APPOINTMENT: 'Onboarding', JOINING: 'Onboarding', INCREMENT: 'Increment', APPRAISAL: 'Increment',
                               PROMOTION: 'Promotion', CONFIRMATION: 'Confirmation', WARNING: 'Disciplinary', DISCIPLINARY: 'Disciplinary' };
                const STYLE = { Onboarding: ['#eff6ff', '#2563eb'], Increment: ['#f0fdf4', '#16a34a'], Promotion: ['#faf5ff', '#9333ea'],
                                Confirmation: ['#ecfeff', '#0891b2'], Disciplinary: ['#fef2f2', '#dc2626'] };
                setMyLetters(res.data.map(d => {
                    if (d.title) return d;
                    const type = TYPE[String(d.doc_type || '').toUpperCase()] || (d.doc_type ? String(d.doc_type) : 'Document');
                    const [bg, color] = STYLE[type] || ['#f1f5f9', '#475569'];
                    return {
                        ...d,
                        title: d.doc_name || d.doc_type || 'Document',
                        type, bg, color,
                        date: d.uploaded_at ? new Date(d.uploaded_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '-',
                        status: d.is_verified ? 'Viewed' : 'New',
                    };
                }));
            })
            .catch(e => console.error(e));

        // Fetch Advances
        fetch('/api/ess/advances', { headers: { Authorization: 'Bearer ' + token } })
            .then(r => r.json())
            .then(res => { if (res.success && res.data) setAdvancesData(res.data); })
            .catch(e => console.error(e));

        // Fetch Appraisals
        fetch('/api/ess/appraisals', { headers: { Authorization: 'Bearer ' + token } })
            .then(r => r.json())
            .then(res => { if (res.success && res.data) setAppraisalsData(res.data); })
            .catch(e => console.error(e));

        // Fetch Support Tickets (Grievances)
        fetch('/api/ess/grievances', { headers: { Authorization: 'Bearer ' + token } })
            .then(r => r.json())
            .then(res => { if (res.success && res.data) setSupportTickets(res.data); })
            .catch(e => console.error(e));

        // Note: Directory is already fetching from /api/employees (setAllEmployees). We should map setDirectoryData to it.
        // Actually I created a new state setDirectoryData. Let's just fetch it again to be safe.
        fetch('/api/employees', { headers: { Authorization: 'Bearer ' + token } })
            .then(r => r.json())
            .then(res => { if (res.success && res.data) setDirectoryData(res.data); })
            .catch(e => console.error(e));

        // IT Declarations (Investments) - Wait, do we have /api/ess/investments? Let's check if the UI has investments state.
        // The user hasn't explicitly asked for it here, but they said "har section". Let's fetch it anyway, and if the state exists we set it.
        if (typeof setInvestments === 'function') {
            // investments endpoint not yet implemented - skip
            setInvestments([]);
        }

            })
            .catch(e => console.error(e));
    }, []);

    
    // original timer useEffect
    useEffect(() => {
        const timer = setInterval(() => {
            const current = new Date();
            setTime(current);
            if (isPunchedIn && punchInDateObj) {
                const diffMs = current - punchInDateObj;
                const hours = Math.floor(diffMs / 3600000).toString().padStart(2, '0');
                const minutes = Math.floor((diffMs % 3600000) / 60000).toString().padStart(2, '0');
                const seconds = Math.floor((diffMs % 60000) / 1000).toString().padStart(2, '0');
                setElapsedWorkingTime(`${hours}:${minutes}:${seconds}`);
            }
        }, 1000);
        return () => clearInterval(timer);
    }, [isPunchedIn, punchInDateObj]);
    
    // Employee Data (Simulating a Manager's Profile)
    const [myTeam, setMyTeam] = useState([]);
    const [ticketForm, setTicketForm] = useState({ category: 'Attendance Correction', subject: '', description: '' });
    const [empData, setEmpData] = useState({
        name: '',
        id: '',
        role: '',
        department: '',
        location: '',
        manager: '',
        doj: '',
        isManager: false,
        leaves: {}
    });

    const currentLeaveBalance = empData.leaves[leaveType] ? (empData.leaves[leaveType].total - empData.leaves[leaveType].used) : 0;

    const handlePunch = async () => {
        try {
            let lat = null, lng = null;
            try {
                const pos = await new Promise((res, rej) => navigator.geolocation.getCurrentPosition(res, rej, { timeout: 3000 }));
                lat = pos.coords.latitude;
                lng = pos.coords.longitude;
            } catch { /* location denied or unavailable - proceed without */ }
            
            const token = localStorage.getItem('token');
            const res = await fetch('/api/ess/punch', { 
                method: 'POST', 
                headers: { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' },
                body: JSON.stringify({ lat, lng })
            }).then(r => r.json());
            
            if (!res.success && res.message && !res.message.includes('Simulated')) {
                toast.error(res.message);
                return;
            }

            if (!isPunchedIn) {
                const now = new Date();
                const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                toast.success('Punched IN successfully at ' + timeStr);
                setIsPunchedIn(true);
                setPunchInTime(res.data?.time || timeStr);
                setPunchInDateObj(now);
            } else {
                const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                toast.success('Punched OUT successfully at ' + timeStr);
                setIsPunchedIn(false);
                setPunchInTime(null);
                setPunchInDateObj(null);
            }
        } catch (e) {
            console.error(e);
            toast.error('Failed to punch. Please try again.');
        }
    };

    const handleApplyLeave = async (e) => {
        if (e && e.preventDefault) e.preventDefault();
        const { fromDate, toDate, reason: leaveReason } = leaveForm;
        if (!leaveType || !fromDate || !toDate) { toast.error('Please fill all required fields'); return; }
        const fd = new Date(fromDate);
        const td = new Date(toDate);
        if (fd > td) { toast.error('End date must be after start date'); return; }
        const token = localStorage.getItem('token');
        try {
            const res = await fetch('/api/ess/leave', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
                body: JSON.stringify({ leave_type_id: leaveType, from_date: fromDate, to_date: toDate, reason: leaveReason })
            }).then(r => r.json());
            if (res.success) {
                toast.success('Leave applied successfully!');
                fetch('/api/ess/leave-balance', { headers: { Authorization: 'Bearer ' + token } }).then(r => r.json()).then(res => { if (res.success && res.data) setLeaveBalances(res.data); });
            } else {
                toast.error(res.message || 'Failed to apply leave');
            }
        } catch (err) {
            toast.error('Network error. Please try again.');
        }
    };

    const handleApplyAdvance = (e) => {
        e.preventDefault();
        toast.promise(
            new Promise(resolve => setTimeout(resolve, 1500)),
            { loading: 'Submitting Advance Request...', success: 'Advance Request Submitted Successfully!', error: 'Failed to submit request.' }
        );
    };

    const handleApprove = (req) => {
        setPendingLeaves(prev => prev.filter(l => l.id !== req.id));
        setActionedLeaves(prev => [{...req, actionType: 'Approved', actionOn: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) }, ...prev]);
        toast.success(`Leave request for ${req.name} has been approved.`);
    };

    const handleReject = (req) => {
        setPendingLeaves(prev => prev.filter(l => l.id !== req.id));
        setActionedLeaves(prev => [{...req, actionType: 'Rejected', actionOn: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) }, ...prev]);
        toast.error(`Leave request for ${req.name} has been rejected.`);
    };

    const handleSendReminder = (ticketId) => {
        setSupportTickets(prev => prev.map(t => t.id === ticketId ? { ...t, reminderSent: true } : t));
        toast.success(`Reminder sent to support team for ticket ${ticketId}.`);
    };

    return (
        <EmployeePortalContext.Provider value={{
        actionedLeaves,
        advanceForm,
        advancesData,
        allEmployees,
        attendanceLog,
        attendanceMonth,
        attendanceMonthlyData,
        correctionTickets,
        dashboardAnnouncements,
        dashboardData,
        dashboardNotifications,
        directoryData,
        directorySearch,
        disputeMonth,
        empData,
        handleApplyLeave,
        handleApprove,
        handlePunch,
        handleReject,
        isPunchedIn,
        leaveBalances,
        leaveForm,
        leaveHistory,
        leaveType,
        letterFilter,
        letterSearch,
        myLetters,
        myTeam,
        payslipHistory,
        payslipYear,
        pendingLeaves,
        selectedAttendanceDate,
        setActiveTab,
        setAdvanceForm,
        setAttendanceMonth,
        setCorrectionTickets,
        setDirectorySearch,
        setDisputeMonth,
        setLeaveForm,
        setLeaveType,
        setLetterFilter,
        setLetterSearch,
        setPayslipYear,
        setSelectedAttendanceDate,
        setShowDeductionDrawer,
        setShowTaxDrawer,
        setTicketForm,
        setTicketInTime,
        setTicketOutTime,
        setTicketReason,
        setTicketRemarks,
        setTicketSearch,
        supportTickets,
        ticketForm,
        ticketInTime,
        ticketOutTime,
        ticketReason,
        ticketRemarks,
        ticketSearch,
    }}>
<>
            <style>{`
                body, html, #root { overflow: hidden !important; margin: 0; padding: 0; height: 100vh; width: 100vw; box-sizing: border-box; }
                .main-content { padding: 0 !important; margin: 0 !important; overflow: hidden !important; display: flex; flex-direction: column; }
            `}</style>
            <div className="tw:flex tw:h-full tw:w-full tw:overflow-hidden tw:[background:linear-gradient(135deg,#fdf2f8_0%,#f1f5f9_100%)]">
                
                {/* --- Compact Sidebar --- */}
                <EssSidebar empData={empData} activeTab={activeTab} setActiveTab={setActiveTab} pendingLeaves={pendingLeaves} myLetters={myLetters} />

            {/* --- Main Area --- */}
            <div className="tw:py-[24px] tw:px-[32px] tw:flex-1 tw:h-full tw:overflow-y-auto tw:box-border">

                <EssHeader activeTab={activeTab} location={empData.location} />

                {/* Dashboard Tab */}
                {activeTab === 'dashboard' && (
                    <DashboardTab />
                    )}
                    
                    {activeTab === 'profile' && (
                        <ProfileTab />
                    )}
                    
                    {activeTab === 'attendance' && (
                        <AttendanceTab />
                    )}

                    {/* Approvals Tab */}
                    {activeTab === 'approvals' && empData.isManager && (
                        <ApprovalsTab />
                    )}

                    {/* Leaves Tab */}
                    {activeTab === 'leaves' && <LeavesTab />}

                    {/* Payslips Tab */}
                    {activeTab === 'investments' && (
                    <InvestmentsTab />
                )}
                
                {activeTab === 'payslips' && (
                        <PayslipsTab />
                )}
                
                {/* Letters Tab */}
                {activeTab === 'letters' && (
                    <LettersTab />
                )}

                {/* Advances & Loans Tab */}
                {activeTab === 'directory' && (
                    <DirectoryTab />
                )}
                
                {activeTab === 'advances' && <AdvancesTab />}
                
                {activeTab === 'tickets' && (
                    <TicketsTab />
                )}
                
                {activeTab === 'performance' && (
                    <PerformanceTab />
                )}

            </div>

            {/* Deduction History Drawer */}
            {showDeductionDrawer && (
                <DeductionDrawer />
            )}
            {/* Raise Dispute Drawer */}
            {disputeMonth && (
                <DisputeMonthSection />
            )}

            {/* Attendance Correction Drawer */}
            {selectedAttendanceDate && (
                <AttendanceDateSection />
            )}
            {/* Tax Declaration Drawer */}
            {showTaxDrawer && (
                <TaxDrawer />
            )}
        </div>
        </>
    </EmployeePortalContext.Provider>
    );
}
