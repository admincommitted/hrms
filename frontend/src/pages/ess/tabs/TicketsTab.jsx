// "tickets" tab of EmployeePortal.
// Split out of EmployeePortal.jsx so no single file grows too large. Behaviour is unchanged.
import { Clock, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { useEmployeePortal } from '../context';

export default function TicketsTab() {
    const {
        setTicketForm,
        setTicketSearch,
        supportTickets,
        ticketForm,
        ticketSearch,
    } = useEmployeePortal();

    return (
        <div className="tw:flex tw:flex-col tw:gap-[20px]">
            <div className="tw:flex tw:justify-between tw:items-center">
                <h3 className="tw:m-0 tw:text-[13px] tw:font-medium tw:text-[#1e293b] tw:tracking-[0.5px]">Support Tickets</h3>
            </div>

            <div className="tw:grid tw:grid-cols-[320px_1fr] tw:gap-[20px]">
                {/* Request Form */}
                <div className="tw:p-[16px] tw:bg-white tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:flex tw:flex-col tw:h-fit tw:border tw:border-solid tw:border-[#e2e8f0]">
                    <div className="tw:mb-[20px] tw:text-[12px] tw:font-medium tw:text-[#0f172a]">Raise a Support Ticket</div>
                    <form onSubmit={(e) => { e.preventDefault(); toast.success('Support ticket raised successfully!'); }}>
                        <div className="tw:mb-[16px]">
                            <label className="tw:block">Category</label>
                            <select required className="tw:py-[8px] tw:px-[12px] tw:w-full tw:rounded-[4px] tw:text-[#334155] tw:box-border tw:[outline:none] tw:text-[12px] tw:border tw:border-solid tw:border-[#cbd5e1] tw:focus:[border-color:var(--primary-color-start,#3b82f6)]" value={ticketForm.category} onChange={e => setTicketForm({...ticketForm, category: e.target.value})}>
                                <option value="">-- SELECT CATEGORY --</option>
                                <option value="ATTENDANCE CORRECTION">ATTENDANCE CORRECTION</option>
                                <option value="PAYROLL ISSUE">PAYROLL ISSUE</option>
                                <option value="IT / HARDWARE REQUEST">IT / HARDWARE REQUEST</option>
                                <option value="SHIFT CHANGE REQUEST">SHIFT CHANGE REQUEST</option>
                                <option value="OTHER">OTHER HR INQUIRY</option>
                            </select>
                        </div>
                        <div className="tw:mb-[16px]">
                            <label className="tw:block">Date of Attendance <span className="tw:font-normal">(Optional)</span></label>
                            <input type="date" className="tw:py-[8px] tw:px-[12px] tw:w-full tw:rounded-[4px] tw:text-[#334155] tw:box-border tw:[outline:none] tw:text-[12px] tw:border tw:border-solid tw:border-[#cbd5e1] tw:focus:[border-color:var(--primary-color-start,#3b82f6)]" value={ticketForm.referenceDate} onChange={e => setTicketForm({...ticketForm, referenceDate: e.target.value})} />
                        </div>
                        <div className="tw:mb-[20px]">
                            <label className="tw:block">Issue Details</label>
                            <textarea required placeholder="PLEASE PROVIDE SPECIFIC DETAILS..." rows="4" className="tw:py-[8px] tw:px-[12px] tw:w-full tw:rounded-[4px] tw:text-[#334155] tw:box-border tw:[outline:none] tw:text-[12px] tw:border tw:border-solid tw:border-[#cbd5e1] tw:focus:[border-color:var(--primary-color-start,#3b82f6)]" value={ticketForm.description} onChange={e => setTicketForm({...ticketForm, description: e.target.value})}></textarea>
                        </div>
                        <button type="submit" className="tw:p-[10px] tw:text-white tw:rounded-[4px] tw:text-[12px] tw:font-medium tw:cursor-pointer tw:flex tw:items-center tw:gap-[6px] tw:bg-[#db2777] tw:w-full tw:justify-center tw:[border:none]">SUBMIT TICKET</button>
                    </form>
                </div>

                {/* Ticket History */}
                <div className="tw:p-[16px] tw:bg-white tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:flex tw:flex-col tw:border tw:border-solid tw:border-[#e2e8f0]">
                    <div className="tw:mb-[20px] tw:flex tw:justify-between tw:items-center">
                        <div className="tw:text-[12px] tw:font-medium tw:text-[#0f172a]">Ticket History</div>
                        <div className="tw:relative">
                            <Search size={14} className="tw:absolute tw:left-[10px] tw:top-[50%] tw:[transform:translateY(-50%)] tw:text-[#94a3b8]" />
                            <input type="text" placeholder="Search tickets..." value={ticketSearch} onChange={e => setTicketSearch(e.target.value)} className="tw:mb-0 tw:py-[8px] tw:pr-[12px] tw:pl-[32px] tw:rounded-[4px] tw:text-[#334155] tw:box-border tw:[outline:none] tw:w-[200px] tw:text-[12px] tw:border tw:border-solid tw:border-[#cbd5e1] tw:focus:[border-color:var(--primary-color-start,#3b82f6)]" />
                        </div>
                    </div>

                    <div className="tw:overflow-x-auto">
                        <table className="tw:w-full tw:[border-collapse:collapse]">
                            <thead>
                                <tr>
                                    <th className="tw:text-left tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">TICKET ID</th>
                                    <th className="tw:text-left tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">CATEGORY</th>
                                    <th className="tw:text-left tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">DATE RAISED</th>
                                    <th className="tw:text-left tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">STATUS & DETAILS</th>
                                    <th className="tw:bg-[#f8fafc] tw:text-center tw:[border-bottom:1px_solid_#e2e8f0]">ACTION</th>
                                </tr>
                            </thead>
                            <tbody>
                                {supportTickets.filter(t => !ticketSearch || t.ticket_no?.toLowerCase().includes(ticketSearch.toLowerCase()) || t.category?.toLowerCase().includes(ticketSearch.toLowerCase())).length > 0 ? supportTickets.filter(t => !ticketSearch || t.ticket_no?.toLowerCase().includes(ticketSearch.toLowerCase()) || t.category?.toLowerCase().includes(ticketSearch.toLowerCase())).map((ticket, i) => {
                                    const statColor = ticket.status === 'RESOLVED' || ticket.status === 'Resolved' ? '#166534' : '#92400e';
                                    const statBg = ticket.status === 'RESOLVED' || ticket.status === 'Resolved' ? '#dcfce7' : '#fef3c7';
                                    const appliedDate = new Date(ticket.applied_on || ticket.created_at || new Date()).toLocaleString('en-IN', {day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit'}).toUpperCase();
                                    const resolvedDate = ticket.resolved_on ? new Date(ticket.resolved_on).toLocaleString('en-IN', {day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit'}).toUpperCase() : null;

                                    return (
                                        <tr key={i} className="tw:[border-bottom:1px_solid_#f1f5f9]">
                                            <td className="tw:font-medium tw:text-[#db2777] tw:[border-bottom:1px_solid_#f1f5f9]">{ticket.ticket_no || `TKT-10${i+1}`}</td>
                                            <td className="tw:font-medium tw:text-[#64748b] tw:[border-bottom:1px_solid_#f1f5f9]">{ticket.category?.toUpperCase() || 'SUPPORT REQUEST'}</td>
                                            <td className="tw:text-[#64748b] tw:[border-bottom:1px_solid_#f1f5f9]">{appliedDate}</td>
                                            <td className="tw:text-[#334155] tw:[border-bottom:1px_solid_#f1f5f9]">
                                                <div className="tw:flex tw:flex-col tw:gap-[4px] tw:items-start">
                                                    <span className="tw:py-[2px] tw:px-[8px] tw:rounded-[12px] tw:text-[10px] tw:font-medium" style={{ background: statBg, color: statColor }}>{ticket.status?.toUpperCase() || 'IN PROGRESS'}</span>
                                                    {(ticket.status === 'RESOLVED' || ticket.status === 'Resolved') && resolvedDate && (
                                                        <span className="tw:text-[9px] tw:text-[#166534] tw:font-medium">RESOLVED: {resolvedDate}</span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="tw:text-[#334155] tw:text-center tw:[border-bottom:1px_solid_#f1f5f9]">
                                                {(ticket.status !== 'RESOLVED' && ticket.status !== 'Resolved') ? (
                                                    <button className="tw:py-[4px] tw:px-[12px] tw:bg-white tw:rounded-[4px] tw:text-[#0f172a] tw:text-[10px] tw:font-medium tw:inline-flex tw:items-center tw:gap-[4px] tw:cursor-pointer tw:border tw:border-solid tw:border-[#e2e8f0]">
                                                        <Clock size={12} /> SEND REMINDER
                                                    </button>
                                                ) : '-'}
                                            </td>
                                        </tr>
                                    );
                                }) : (
                                    <tr><td colSpan="5" className="tw:text-center tw:text-[#64748b]">No support tickets found.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
