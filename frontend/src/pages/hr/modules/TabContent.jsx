// The open tab of the HR portal (inside .hr-page-body, which scrolls with the page).
import AttendanceTab from '../../AttendanceTab';
import PayrollSettings from '../../PayrollSettings';
import DashboardTab from '../tabs/DashboardTab';
import SettingsHome from '../tabs/SettingsHome';
import EmployeesTab from '../tabs/EmployeesTab';
import PeopleTab from '../tabs/PeopleTab';
import ApprovalsTab from '../tabs/ApprovalsTab';
import PayrollTab from '../tabs/PayrollTab';
import ComplianceTab from '../tabs/ComplianceTab';
import RecruitmentTab from '../tabs/RecruitmentTab';
import PerformanceTab from '../tabs/PerformanceTab';
import JourneysTab from '../tabs/JourneysTab';
import EngageTab from '../tabs/EngageTab';
import HiringTab from '../tabs/HiringTab';
import LearningTab from '../tabs/LearningTab';
import TimesheetsTab from '../tabs/TimesheetsTab';
import ReportsHub from '../tabs/ReportsHub';
import ClaimsTab from '../tabs/ClaimsTab';
import HelpdeskTab from '../tabs/HelpdeskTab';

export default function TabContent({ activeTab, employees, setAttendanceStats, settingsSection, setSettingsSection }) {
    return (
        <div className="hr-page-body">
            {activeTab === 'dashboard' && <DashboardTab />}
            {activeTab === 'people' && <PeopleTab />}
            {activeTab === 'journeys' && <JourneysTab />}
            {activeTab === 'engage' && <EngageTab />}
            {activeTab === 'hiring' && <HiringTab />}
            {activeTab === 'learning' && <LearningTab />}
            {activeTab === 'timesheets' && <TimesheetsTab />}
            {activeTab === 'employees' && <EmployeesTab />}
            {activeTab === 'attendance' && <AttendanceTab employees={employees} onStatsUpdate={setAttendanceStats} />}
            {activeTab === 'approvals' && <ApprovalsTab />}
            {activeTab === 'payroll' && <PayrollTab />}
            {activeTab === 'compliance' && <ComplianceTab />}
            {activeTab === 'reports' && <ReportsHub />}
            {activeTab === 'settings' && (
                settingsSection
                    ? <div className="tw:min-h-[600px]"><PayrollSettings section={settingsSection} onSectionChange={setSettingsSection} /></div>
                    : <SettingsHome employees={employees} onOpen={setSettingsSection} />
            )}
            {activeTab === 'recruitment' && <RecruitmentTab />}
            {activeTab === 'performance' && <PerformanceTab />}
            {activeTab === 'claims' && <ClaimsTab />}
            {activeTab === 'helpdesk' && <HelpdeskTab />}
        </div>
    );
}
