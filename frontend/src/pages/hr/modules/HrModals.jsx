// The dialogs and drawers of the HR portal. The first ones sit inside the portal's root element, the others are
// rendered on <body> (as before the split).
import { createPortal } from 'react-dom';
import RemarkModal from '../parts/RemarkModal';
import JobPostModal from '../parts/JobPostModal';
import SalaryEmployeeSection from '../parts/SalaryEmployeeSection';
import PreviewPayslipSection from '../parts/PreviewPayslipSection';
import NoticeModal from '../parts/NoticeModal';
import ViewTicketDrawer from '../parts/ViewTicketDrawer';
import CandidateModal from '../parts/CandidateModal';
import ReportPreviewSection from '../parts/ReportPreviewSection';
import TaxRecalcModal from '../parts/TaxRecalcModal';
import LeaveProcessModal from '../parts/LeaveProcessModal';
import AppraisalModal from '../parts/AppraisalModal';

export default function HrModals({ remarkModal, showJobPostModal, editingSalaryEmployee, previewPayslip, showNoticeModal, viewTicketDrawer,
    candidateModal, reportPreview, taxRecalcModal, leaveProcessModal, appraisalModal }) {
    return (
        <>
            {remarkModal && <RemarkModal />}
            {showJobPostModal && <JobPostModal />}
            {editingSalaryEmployee && <SalaryEmployeeSection />}
            {previewPayslip && <PreviewPayslipSection />}
            {createPortal(
                <>
                    {showNoticeModal && <NoticeModal />}
                    {viewTicketDrawer && <ViewTicketDrawer />}
                    {candidateModal && <CandidateModal />}
                    {reportPreview && <ReportPreviewSection />}
                    {taxRecalcModal && <TaxRecalcModal />}
                    {leaveProcessModal && <LeaveProcessModal />}
                    {appraisalModal && <AppraisalModal />}
                </>,
                document.body
            )}
        </>
    );
}
