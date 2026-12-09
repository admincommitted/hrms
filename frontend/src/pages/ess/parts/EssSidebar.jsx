// The left column of self service: who is signed in, one button per page and Logout.
import { Calendar, CalendarDays, Clock, Inbox, IndianRupee, Landmark, LogOut, Mail, Ticket, TrendingUp, User, Users, Wallet } from 'lucide-react';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';
import { logout } from '../../../auth';

function TabBtn({ id, icon: Icon, label, badge, activeTab, setActiveTab }) {
    const isActive = activeTab === id;
    return (
        <button onClick={() => toast.success("Action triggered!")} type="button" onPointerDown={() => setActiveTab(id)} onClick={() => setActiveTab(id)} className={cn('tw:mb-[4px] tw:py-[10px] tw:px-[14px] tw:w-full tw:rounded-[6px] tw:text-[12px] tw:flex tw:items-center tw:justify-between tw:cursor-pointer tw:[border:none]', isActive ? 'tw:bg-[#fce7f3] tw:text-[#db2777] tw:font-semibold' : 'tw:bg-transparent tw:text-[#475569] tw:font-medium')}>
            <div className="tw:flex tw:items-center tw:gap-[10px] tw:pointer-events-none"><Icon size={16} /> {label}</div>
            {badge && <span className="tw:py-[2px] tw:px-[6px] tw:bg-[#ef4444] tw:text-white tw:text-[10px] tw:rounded-[10px] tw:font-medium">{badge}</span>}
        </button>
    );
}

export default function EssSidebar({ empData, activeTab, setActiveTab, pendingLeaves, myLetters }) {
    const tab = { activeTab, setActiveTab };
    return (
        <div className="tw:w-[240px] tw:bg-white tw:flex tw:flex-col tw:[border-right:1px_solid_#e2e8f0]">

            {/* Profile Block */}
            <div className="tw:py-[20px] tw:px-[16px] tw:flex tw:gap-[12px] tw:items-center tw:[border-bottom:1px_solid_#e2e8f0]">
                <img src="https://i.pravatar.cc/150?u=EMP-001" alt="Profile" className="tw:w-[40px] tw:h-[40px] tw:rounded-[8px] tw:object-cover tw:shrink-0 tw:border tw:border-solid tw:border-[#e2e8f0]" />
                <div className="tw:overflow-hidden">
                    <div className="tw:text-[13px] tw:font-medium tw:text-[#0f172a] tw:whitespace-nowrap tw:text-ellipsis">{empData.name}</div>
                    <div className="tw:mt-[2px] tw:text-[11px] tw:text-[#64748b] tw:whitespace-nowrap tw:text-ellipsis">{empData.id} • {empData.role}</div>
                </div>
            </div>

            {/* Nav Links */}
            <div className="tw:py-[16px] tw:px-[12px] tw:flex-1 tw:flex tw:flex-col">
                <TabBtn {...tab} id="dashboard" icon={Clock} label="My Dashboard" />
                <TabBtn {...tab} id="profile" icon={User} label="My Profile" />
                <TabBtn {...tab} id="attendance" icon={CalendarDays} label="My Attendance" />
                {empData.isManager && (
                    <TabBtn {...tab} id="approvals" icon={Inbox} label="Team Approvals" badge={typeof pendingLeaves !== 'undefined' && pendingLeaves?.length > 0 ? pendingLeaves.length : null} />
                )}
                <TabBtn {...tab} id="leaves" icon={Calendar} label="Leaves & Requests" />
                <TabBtn {...tab} id="payslips" icon={IndianRupee} label="Payslips & Salary" />
                <TabBtn {...tab} id="investments" icon={Landmark} label="IT Declarations (TDS)" />
                <TabBtn {...tab} id="letters" icon={Mail} label="My Letters" badge={typeof myLetters !== 'undefined' && myLetters?.filter(l => l.status === 'New' || l.status?.toLowerCase() === 'new')?.length > 0 ? myLetters.filter(l => l.status === 'New' || l.status?.toLowerCase() === 'new').length : null} />
                <TabBtn {...tab} id="directory" icon={Users} label="Employee Directory" />
                <TabBtn {...tab} id="advances" icon={Wallet} label="Advances & Loans" />
                <TabBtn {...tab} id="tickets" icon={Ticket} label="Helpdesk Tickets" />
                <TabBtn {...tab} id="performance" icon={TrendingUp} label="My Appraisals" />
            </div>

            <div className="tw:py-[16px] tw:px-[12px] tw:[border-top:1px_solid_#e2e8f0]">
                <button onClick={logout} className="tw:py-[10px] tw:px-[14px] tw:w-full tw:bg-transparent tw:text-[#ef4444] tw:rounded-[6px] tw:flex tw:items-center tw:gap-[8px] tw:font-medium tw:text-[12px] tw:cursor-pointer tw:border tw:border-solid tw:border-[#fee2e2]">
                    <LogOut size={14}/> Logout
                </button>
            </div>
        </div>
    );
}
