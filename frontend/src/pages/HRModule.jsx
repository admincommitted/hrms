// The HR portal: sidebar, top bar, module tabs, page header, the open tab and the dialogs.
// State and loaders live in hr/modules/use*.js, the pieces of the page in hr/modules/*.jsx; the tabs read the shared
// state through HRModuleContext (hr/context.js).
import { useEffect } from 'react';
import { NAV_ITEMS } from './hr/shared';
import { TopBar } from '../layouts/HrmsLayout';
import { useBranding } from '../branding';
import { SETTINGS_SECTIONS } from './payroll-settings/sections';
import { HRModuleContext } from './hr/context';
import { getUser } from '../auth';
import './dashboard.css';
import { moduleOf } from './hr/modules/nav';
import { useHrNavigation } from './hr/modules/useHrNavigation';
import { useHrUiState } from './hr/modules/useHrUiState';
import { useClaimsData, useComplianceData, useDashboardData, useEmployeeFilters, useEmployeesAndLeaves, useHelpdeskTickets, useOvertimeReport, useVacancies } from './hr/modules/useHrData';
import { useLeaveApprovals } from './hr/modules/useLeaveApprovals';
import HrSidebar from './hr/modules/HrSidebar';
import HrTopActions from './hr/modules/HrTopActions';
import ModuleTabs from './hr/modules/ModuleTabs';
import PageHead from './hr/modules/PageHead';
import TabContent from './hr/modules/TabContent';
import PayrollDoneModal from './hr/modules/PayrollDoneModal';
import ActionHistoryDrawer from './hr/modules/ActionHistoryDrawer';
import HrModals from './hr/modules/HrModals';

export default function HRModule() {
    // (the hooks run in the order the state and loaders had in the single-file version)
    const nav = useHrNavigation();
    const { activeTab, setActiveTab, settingsSection, setSettingsSection } = nav;
    const ui = useHrUiState();

    // The page footer starts where the sidebar ends
    useEffect(() => {
        document.documentElement.style.setProperty('--hr-sb-w', '92px');
    }, [ui.sidebarCollapsed]);

    const emp = useEmployeeFilters(setActiveTab);
    const help = useHelpdeskTickets();
    const comp = useComplianceData(activeTab);
    const claims = useClaimsData(activeTab);
    useOvertimeReport(activeTab);
    const rec = useVacancies(activeTab);
    const dash = useDashboardData();
    const { employees, leaves, setLeaves } = useEmployeesAndLeaves();
    const appr = useLeaveApprovals(leaves, setLeaves);

    // Derived / filtered arrays
    const filteredEmployees = employees.filter(e => {
        const q = emp.empSearch.toLowerCase();
        const matchSearch = !q || [e.name, e.code, e.id, e.email, e.phone, e.dept, e.role].some((v) => v != null && String(v).toLowerCase().includes(q));
        const matchDept   = emp.empDept   === 'All' || e.dept   === emp.empDept;
        const matchStatus = emp.empStatus === 'All' || e.status === emp.empStatus;
        return matchSearch && matchDept && matchStatus;
    });
    const paginatedEmployees = filteredEmployees.slice((emp.empPage - 1) * emp.empPageSize, emp.empPage * emp.empPageSize);
    const totalPages = Math.max(1, Math.ceil(filteredEmployees.length / emp.empPageSize));

    const totalEmp = employees.length || 0;
    const topPerf = Math.round(totalEmp * 0.2);
    const avgPerf = Math.round(totalEmp * 0.7);
    const bottomPerf = totalEmp - topPerf - avgPerf;

    const pendingCount = (dash.dashStats?.pending_approvals ? dash.dashStats.pending_approvals.length : leaves.filter(l => l.status === 'Pending').length);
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
    const openSettings = () => { setSettingsSection(null); setActiveTab('settings'); };

    return (
        <HRModuleContext.Provider value={{
        actionMenuRef: ui.actionMenuRef,
        appraisalModal: ui.appraisalModal,
        appraisalsData: comp.appraisalsData,
        avgPerf,
        bottomPerf,
        candidateModal: ui.candidateModal,
        candidates: rec.candidates,
        claimsData: claims.claimsData,
        confirmLeaveAction: appr.confirmLeaveAction,
        dashLayout: dash.dashLayout,
        dashLoading: dash.dashLoading,
        dashStats: dash.dashStats,
        draftData: ui.draftData,
        editingEmployee: ui.editingEmployee,
        editingSalaryEmployee: ui.editingSalaryEmployee,
        empDept: emp.empDept,
        empPage: emp.empPage,
        empPageSize: emp.empPageSize,
        empSearch: emp.empSearch,
        empStatus: emp.empStatus,
        employees,
        encashData: comp.encashData,
        fetchAppraisals: comp.fetchAppraisals,
        filteredEmployees,
        filteredLeaves: appr.filteredLeaves,
        handleClaimAction: claims.handleClaimAction,
        handleDeleteNotice: dash.handleDeleteNotice,
        handleLeaveAction: appr.handleLeaveAction,
        handleLeaveEncashmentProcess: comp.handleLeaveEncashmentProcess,
        handlePublishNotice: dash.handlePublishNotice,
        handleTdsRecalculate: comp.handleTdsRecalculate,
        isPayrollLocked: ui.isPayrollLocked,
        leaveSearch: appr.leaveSearch,
        leaveStatusFilter: appr.leaveStatusFilter,
        leaveTypeFilter: appr.leaveTypeFilter,
        leaves,
        loansData: claims.loansData,
        noticeForm: dash.noticeForm,
        openActionMenu: ui.openActionMenu,
        paginatedEmployees,
        payrollSearch: ui.payrollSearch,
        payrollStep: ui.payrollStep,
        payrollTotals: ui.payrollTotals,
        pendingCount,
        previewPayslip: ui.previewPayslip,
        remarkModal: appr.remarkModal,
        remarkText: appr.remarkText,
        reportPeriod: ui.reportPeriod,
        reportPreview: ui.reportPreview,
        resolvePayload: ui.resolvePayload,
        runOneClickPayroll: ui.runOneClickPayroll,
        selectedLeaves: appr.selectedLeaves,
        setActiveTab,
        setAppraisalModal: ui.setAppraisalModal,
        setCandidateModal: ui.setCandidateModal,
        setEditingEmployee: ui.setEditingEmployee,
        setEditingSalaryEmployee: ui.setEditingSalaryEmployee,
        setEmpDept: emp.setEmpDept,
        setEmpPage: emp.setEmpPage,
        setEmpSearch: emp.setEmpSearch,
        setEmpStatus: emp.setEmpStatus,
        setIsPayrollLocked: ui.setIsPayrollLocked,
        setLeaveProcessModal: ui.setLeaveProcessModal,
        setLeaveSearch: appr.setLeaveSearch,
        setLeaveStatusFilter: appr.setLeaveStatusFilter,
        setLeaveTypeFilter: appr.setLeaveTypeFilter,
        setNoticeForm: dash.setNoticeForm,
        setOpenActionMenu: ui.setOpenActionMenu,
        setPayrollSearch: ui.setPayrollSearch,
        setPayrollStep: ui.setPayrollStep,
        setPreviewPayslip: ui.setPreviewPayslip,
        setRemarkModal: appr.setRemarkModal,
        setRemarkText: appr.setRemarkText,
        setReportPeriod: ui.setReportPeriod,
        setReportPreview: ui.setReportPreview,
        setResolvePayload: ui.setResolvePayload,
        setSelectedLeaves: appr.setSelectedLeaves,
        setShowCustomize: dash.setShowCustomize,
        setShowJobPostModal: ui.setShowJobPostModal,
        setShowNoticeModal: dash.setShowNoticeModal,
        setShowNotif: ui.setShowNotif,
        setTaxRecalcModal: ui.setTaxRecalcModal,
        setTicketSearch: help.setTicketSearch,
        setTicketStatusFilter: help.setTicketStatusFilter,
        setViewTicketDrawer: ui.setViewTicketDrawer,
        shifts: ui.shifts,
        showCustomize: dash.showCustomize,
        tdsData: comp.tdsData,
        ticketSearch: help.ticketSearch,
        ticketStatusFilter: help.ticketStatusFilter,
        tickets: help.tickets,
        topPerf,
        totalPages,
        updateDashLayout: dash.updateDashLayout,
        viewTicketDrawer: ui.viewTicketDrawer,
    }}>
<div className="hr-module-root hr-shell">

            <HrSidebar brand={brand} activeTab={activeTab} lastTab={nav.lastTab} pendingCount={pendingCount}
                openTickets={help.tickets.filter(t => t.status === 'Open').length} onOpenTab={setActiveTab} onOpenSettings={openSettings} />

            <div className="hr-main-content">
                <TopBar dark search title={pageTitle} actions={(
                    <HrTopActions showNotif={ui.showNotif} setShowNotif={ui.setShowNotif} pendingCount={pendingCount}
                        settingsOn={activeTab === 'settings'} onOpenSettings={openSettings} />
                )} />

                {activeModule && activeModule.tabs.length > 1 && <ModuleTabs module={activeModule} activeTab={activeTab} setActiveTab={setActiveTab} />}

                <PageHead activeTab={activeTab} hasPageHead={hasPageHead} currentSettings={currentSettings} onAllSettings={() => setSettingsSection(null)}
                    greeting={greeting} today={today} leaves={leaves} attendanceStats={ui.attendanceStats} onShowHistory={() => appr.setShowActionHistory(true)} />

                <TabContent activeTab={activeTab} employees={employees} setAttendanceStats={ui.setAttendanceStats}
                    settingsSection={settingsSection} setSettingsSection={setSettingsSection} />
            </div>

            {ui.showPayrollModal && <PayrollDoneModal count={ui.draftData.length} onClose={() => ui.setShowPayrollModal(false)} />}
            <ActionHistoryDrawer open={appr.showActionHistory} onClose={() => appr.setShowActionHistory(false)} actionLogs={appr.actionLogs} />

            <HrModals remarkModal={appr.remarkModal} showJobPostModal={ui.showJobPostModal} editingSalaryEmployee={ui.editingSalaryEmployee}
                previewPayslip={ui.previewPayslip} showNoticeModal={dash.showNoticeModal} viewTicketDrawer={ui.viewTicketDrawer}
                candidateModal={ui.candidateModal} reportPreview={ui.reportPreview} taxRecalcModal={ui.taxRecalcModal}
                leaveProcessModal={ui.leaveProcessModal} appraisalModal={ui.appraisalModal} />
        </div>
    </HRModuleContext.Provider>
    );
}
