// The title line of a self-service page, with the employee's location at the right.
import { MapPin } from 'lucide-react';

const TITLES = {
    dashboard: 'My Dashboard', profile: 'My Profile', attendance: 'My Attendance', approvals: 'Team Approvals', leaves: 'Leaves & Requests',
    payslips: 'Payslips', investments: 'IT Declarations & TDS', letters: 'My Letters', directory: 'Employee Directory', advances: 'Advances & Loans',
    performance: 'My Appraisals',
};

export default function EssHeader({ activeTab, location }) {
    return (
        <div className="tw:mb-[24px] tw:flex tw:justify-between tw:items-center">
            <h2 className="tw:m-0 tw:text-[18px] tw:text-[#0f172a] tw:font-medium">
                {TITLES[activeTab] || 'Support Tickets'}
            </h2>
            <div className="tw:py-[6px] tw:px-[12px] tw:text-[12px] tw:text-[#64748b] tw:flex tw:items-center tw:gap-[6px] tw:bg-white tw:rounded-[4px] tw:border tw:border-solid tw:border-[#e2e8f0]">
                <MapPin size={12}/> {location}
            </div>
        </div>
    );
}
