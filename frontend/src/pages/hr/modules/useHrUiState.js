// Open/closed state of the HR portal's dialogs and drawers, the payroll run screen and a few small view settings.
import { useRef, useState } from 'react';
import toast from 'react-hot-toast';

export function useHrUiState() {
    const [payrollStep, setPayrollStep] = useState(3);
    const [payrollSearch, setPayrollSearch] = useState('');
    const [showNotif, setShowNotif] = useState(false);
    const [editingEmployee, setEditingEmployee] = useState(null);
    const [showPayrollModal, setShowPayrollModal] = useState(false);
    const [showJobPostModal, setShowJobPostModal] = useState(false);
    const [candidateModal, setCandidateModal] = useState(null);
    const [reportPreview, setReportPreview] = useState(null);
    const [taxRecalcModal, setTaxRecalcModal] = useState(false);
    const [leaveProcessModal, setLeaveProcessModal] = useState(false);
    const [appraisalModal, setAppraisalModal] = useState(null);
    const [viewTicketDrawer, setViewTicketDrawer] = useState(null);
    const [isPayrollLocked, setIsPayrollLocked] = useState(false);
    const [editingSalaryEmployee, setEditingSalaryEmployee] = useState(null);
    const [previewPayslip, setPreviewPayslip] = useState(null);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [openActionMenu, setOpenActionMenu] = useState(null);
    const actionMenuRef = useRef(null);
    const [draftData, setDraftData] = useState([]);
    const [payrollTotals, setPayrollTotals] = useState({ gross: 0, deductions: 0, net: 0 });
    const [shifts, setShifts] = useState([]);
    const [attendanceStats, setAttendanceStats] = useState(null);
    const [resolvePayload, setResolvePayload] = useState({ newShiftId: '', attDate: '', resolution_notes: '' });
    const [reportPeriod, setReportPeriod] = useState('Monthly');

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

    return {
        payrollStep, setPayrollStep, payrollSearch, setPayrollSearch, showNotif, setShowNotif,
        editingEmployee, setEditingEmployee, showPayrollModal, setShowPayrollModal, showJobPostModal, setShowJobPostModal,
        candidateModal, setCandidateModal, reportPreview, setReportPreview, taxRecalcModal, setTaxRecalcModal,
        leaveProcessModal, setLeaveProcessModal, appraisalModal, setAppraisalModal, viewTicketDrawer, setViewTicketDrawer,
        isPayrollLocked, setIsPayrollLocked, editingSalaryEmployee, setEditingSalaryEmployee, previewPayslip, setPreviewPayslip,
        sidebarCollapsed, setSidebarCollapsed, openActionMenu, setOpenActionMenu, actionMenuRef,
        draftData, setDraftData, payrollTotals, setPayrollTotals, shifts, setShifts, attendanceStats, setAttendanceStats,
        resolvePayload, setResolvePayload, reportPeriod, setReportPeriod, runOneClickPayroll,
    };
}
