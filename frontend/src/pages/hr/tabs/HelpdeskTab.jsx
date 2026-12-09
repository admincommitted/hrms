// "helpdesk" tab of HRModule.
// Split out of HRModule.jsx so no single file grows too large. Behaviour is unchanged.
import { MessageSquare, Search } from 'lucide-react';
import { Card, T } from '../shared';
import { useHRModule } from '../context';

export default function HelpdeskTab() {
    const {
        setTicketSearch,
        setTicketStatusFilter,
        setViewTicketDrawer,
        ticketSearch,
        ticketStatusFilter,
        tickets,
    } = useHRModule();

    return (
        <div className="tw:flex tw:flex-col tw:gap-[20px] tw:[animation:fadeIn_0.3s_ease]">
            <div className="tw:flex tw:justify-between tw:items-center tw:bg-[#fff] tw:py-[16px] tw:px-[24px] tw:rounded-card tw:[box-shadow:0_1px_3px_rgba(0,0,0,0.05)] tw:[border:1px_solid_var(--fl-line)]">
                <div>
                    <h2 className="tw:m-0 tw:text-[18px] tw:font-medium tw:text-[#101828] tw:flex tw:items-center tw:gap-[8px]">
                        <MessageSquare size={20} color={T.primary}/> Helpdesk / Ticketing
                    </h2>
                    <div className="tw:text-[12px] tw:text-[#667085] tw:mt-[4px]">Resolve employee issues and requests</div>
                </div>
                <div className="tw:flex tw:gap-[12px]">
                    <div className="tw:relative">
                        <Search size={14} className="tw:absolute tw:left-[10px] tw:top-[50%] tw:[transform:translateY(-50%)] tw:text-[#667085]" />
                        <input type="text" placeholder="Search Tickets..." value={ticketSearch} onChange={e => setTicketSearch(e.target.value)} className="tw:pt-[8px] tw:pr-[12px] tw:pb-[8px] tw:pl-[32px] tw:text-[12px] tw:[outline:none]"/>
                    </div>
                    <select value={ticketStatusFilter} onChange={e => setTicketStatusFilter(e.target.value)} className="tw:py-[8px] tw:px-[16px] tw:bg-[#f1f5f9] tw:text-[#101828] tw:text-[12px] tw:font-medium tw:cursor-pointer tw:[outline:none]">
                    <option value="All">All Status</option>
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Closed">Closed</option>
                </select>
                </div>
            </div>

            <Card className="tw:bg-[#ffffff] tw:[border:1px_solid_var(--fl-line)] tw:rounded-[16px] tw:[box-shadow:0_1px_2px_rgba(16,24,40,0.05)] tw:overflow-hidden tw:p-0">
                <table className="tw:w-full tw:text-left">
                    <thead>
                        <tr className="tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#eaecf0]">
                            <th className="tw:text-[12px]">Ticket ID</th>
                            <th className="tw:text-[12px]">Employee</th>
                            <th className="tw:text-[12px]">Category</th>
                            <th className="tw:text-[12px]">Date Raised</th>
                            <th className="tw:text-[12px]">Status</th>
                            <th className="tw:text-[12px] tw:text-center">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {tickets.filter(row => {
                    const q = ticketSearch.toLowerCase();
                    const matchSearch = !q || (row.full_name && row.full_name.toLowerCase().includes(q)) || (row.emp_code && row.emp_code.toLowerCase().includes(q)) || (row.category && row.category.toLowerCase().includes(q));
                    const matchStatus = ticketStatusFilter === 'All' || row.status === ticketStatusFilter;
                    return matchSearch && matchStatus;
                }).map((row, i) => (
                            <tr key={i} className="tw:[border-bottom:1px_solid_#f2f4f7] tw:[transition:background_0.2s] tw:hover:bg-[#f8fafc]">
                                <td className="tw:font-medium tw:text-[#2563eb]">TKT-{row.ticket_id}</td>
                                <td className="tw:font-medium tw:text-[#101828]">{row.full_name} ({row.emp_code})</td>
                                <td className="tw:text-[#344054] tw:font-medium">{row.category}</td>
                                <td className="tw:text-[#667085] tw:font-medium">{new Date(row.created_at).toLocaleDateString()}</td>
                                <td>
                                    <span className="tw:text-[12px] tw:font-medium tw:py-[4px] tw:px-[10px] tw:rounded-[12px]" style={{ color: row.status === 'Resolved' ? '#16a34a' : row.status === 'Open' ? '#dc2626' : '#d97706', background: row.status === 'Resolved' ? '#dcfce7' : row.status === 'Open' ? '#fef2f2' : '#fef3c7' }}>{row.status}</span>
                                </td>
                                <td align="center">
                                    <button onClick={() => setViewTicketDrawer(row)} className="tw:bg-[#fff] tw:[border:1px_solid_#eaecf0] tw:py-[6px] tw:px-[12px] tw:rounded-[6px] tw:text-[12px] tw:font-medium tw:text-[#344054] tw:cursor-pointer">Reply / View</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </Card>
        </div>
    );
}
