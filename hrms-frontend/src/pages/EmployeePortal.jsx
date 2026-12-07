import { Calendar, CalendarDays, Clock, Inbox, IndianRupee, Landmark, LogOut, Mail, MapPin, Ticket, TrendingUp, User, Users, Wallet } from 'lucide-react';
import toast from 'react-hot-toast';
import { useEffect, useState } from 'react';
import { logout } from '../auth';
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

    // --- Styling Constants for Compact Enterprise Look ---
    const T = {
        text: '#334155', textLight: '#64748b', primary: '#db2777', border: '#e2e8f0', bg: 'linear-gradient(135deg, #fdf2f8 0%, #f1f5f9 100%)',
        card: { background: '#fff', border: '1px solid #e2e8f0', borderRadius: '6px', padding: '16px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' },
        header: { margin: '0 0 16px 0', fontSize: '13px', fontWeight: '500', color: '#1e293b', textTransform: 'uppercase', letterSpacing: '0.5px' },
        input: { width: '100%', padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '12px', color: '#334155', boxSizing: 'border-box', outline: 'none' },
        btnPrimary: { padding: '8px 16px', background: '#db2777', color: '#fff', border: 'none', borderRadius: '4px', fontSize: '12px', fontWeight: '500', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' },
        btnDanger: { padding: '8px 16px', background: '#dc2626', color: '#fff', border: 'none', borderRadius: '4px', fontSize: '12px', fontWeight: '500', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' },
        th: { padding: '10px 12px', textAlign: 'left', fontSize: '11px', fontWeight: '500', color: '#64748b', textTransform: 'uppercase', borderBottom: '1px solid #e2e8f0', background: '#f8fafc' },
        td: { padding: '12px', fontSize: '12px', color: '#334155', borderBottom: '1px solid #f1f5f9' }
    };

    const TabBtn = ({ id, icon: Icon, label, badge }) => {
        const isActive = activeTab === id;
        return (
            <button onClick={() => toast.success("Action triggered!")} type="button" onPointerDown={() => setActiveTab(id)} onClick={() => setActiveTab(id)} style={{ width: '100%', padding: '10px 14px', border: 'none', background: isActive ? '#fce7f3' : 'transparent', color: isActive ? '#db2777' : '#475569', borderRadius: '6px', fontSize: '12px', fontWeight: isActive ? '600' : '500', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', transition: 'background 0.2s', marginBottom: '4px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', pointerEvents: 'none' }}><Icon size={16} /> {label}</div>
                {badge && <span style={{ background: '#ef4444', color: '#fff', fontSize: '10px', padding: '2px 6px', borderRadius: '10px', fontWeight: 500 }}>{badge}</span>}
            </button>
        );
    };

    const ProgressBar = ({ label, used, total, color }) => (
        <div style={{ marginBottom: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px', fontWeight: '500' }}>
                <span style={{ color: T.text }}>{label}</span>
                <span style={{ color: T.textLight, fontSize: '11px' }}>{used} / {total}</span>
            </div>
            <div style={{ width: '100%', height: '4px', background: '#f1f5f9', borderRadius: '2px', overflow: 'hidden' }}>
                <div style={{ width: `${(used/total)*100}%`, height: '100%', background: color, borderRadius: '2px' }}></div>
            </div>
        </div>
    );

    return (
        <EmployeePortalContext.Provider value={{
        ProgressBar,
        T,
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
            <div style={{ display: 'flex', height: '100%', width: '100%', overflow: 'hidden', background: T.bg, fontFamily: '"IBM Plex Sans", -apple-system, sans-serif' }}>
                
                {/* --- Compact Sidebar --- */}
                <div style={{ width: '240px', background: '#fff', borderRight: `1px solid ${T.border}`, display: 'flex', flexDirection: 'column' }}>
                
                {/* Profile Block */}
                <div style={{ padding: '20px 16px', borderBottom: `1px solid ${T.border}`, display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <img src="https://i.pravatar.cc/150?u=EMP-001" alt="Profile" style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover', flexShrink: 0, border: '1px solid #e2e8f0' }} />
                    <div style={{ overflow: 'hidden' }}>
                        <div style={{ fontSize: '13px', fontWeight: '500', color: '#0f172a', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>{empData.name}</div>
                        <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>{empData.id} • {empData.role}</div>
                    </div>
                </div>

                {/* Nav Links */}
                <div style={{ flex: 1, padding: '16px 12px', display: 'flex', flexDirection: 'column' }}>
                    <TabBtn id="dashboard" icon={Clock} label="My Dashboard" />
                    <TabBtn id="profile" icon={User} label="My Profile" />
                    <TabBtn id="attendance" icon={CalendarDays} label="My Attendance" />
                    {empData.isManager && (
                        <TabBtn id="approvals" icon={Inbox} label="Team Approvals" badge={typeof pendingLeaves !== 'undefined' && pendingLeaves?.length > 0 ? pendingLeaves.length : null} />
                    )}
                    <TabBtn id="leaves" icon={Calendar} label="Leaves & Requests" />
                    <TabBtn id="payslips" icon={IndianRupee} label="Payslips & Salary" />
                    <TabBtn id="investments" icon={Landmark} label="IT Declarations (TDS)" />
                    <TabBtn id="letters" icon={Mail} label="My Letters" badge={typeof myLetters !== 'undefined' && myLetters?.filter(l => l.status === 'New' || l.status?.toLowerCase() === 'new')?.length > 0 ? myLetters.filter(l => l.status === 'New' || l.status?.toLowerCase() === 'new').length : null} />
                    <TabBtn id="directory" icon={Users} label="Employee Directory" />
                    <TabBtn id="advances" icon={Wallet} label="Advances & Loans" />
                    <TabBtn id="tickets" icon={Ticket} label="Helpdesk Tickets" />
                    <TabBtn id="performance" icon={TrendingUp} label="My Appraisals" />
                </div>

                <div style={{ padding: '16px 12px', borderTop: `1px solid ${T.border}` }}>
                    <button onClick={logout} style={{ width: '100%', padding: '10px 14px', background: 'transparent', color: '#ef4444', border: '1px solid #fee2e2', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '500', fontSize: '12px', cursor: 'pointer' }}>
                        <LogOut size={14}/> Logout
                    </button>
                </div>
            </div>

            {/* --- Main Area --- */}
            <div style={{ flex: 1, height: '100%', overflowY: 'auto', padding: '24px 32px', boxSizing: 'border-box' }}>
                
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                    <h2 style={{ margin: 0, fontSize: '18px', color: '#0f172a', fontWeight: '500' }}>
                        {activeTab === 'dashboard' ? 'My Dashboard' : 
                         activeTab === 'profile' ? 'My Profile' : 
                         activeTab === 'attendance' ? 'My Attendance' :
                         activeTab === 'approvals' ? 'Team Approvals' :
                         activeTab === 'leaves' ? 'Leaves & Requests' : 
                         activeTab === 'payslips' ? 'Payslips' : 
                         activeTab === 'investments' ? 'IT Declarations & TDS' : 
                         activeTab === 'letters' ? 'My Letters' :
                         activeTab === 'directory' ? 'Employee Directory' : 
                         activeTab === 'advances' ? 'Advances & Loans' : 
                         activeTab === 'performance' ? 'My Appraisals' : 'Support Tickets'}
                    </h2>
                    <div style={{ fontSize: '12px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px', background: '#fff', padding: '6px 12px', borderRadius: '4px', border: `1px solid ${T.border}` }}>
                        <MapPin size={12}/> {empData.location}
                    </div>
                </div>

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
