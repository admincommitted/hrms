// "tickets" tab of EmployeePortal.
// Split out of EmployeePortal.jsx so no single file grows too large. Behaviour is unchanged.
import { Clock, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { useEmployeePortal } from '../context';

export default function TicketsTab() {
    const {
        T,
        setTicketForm,
        setTicketSearch,
        supportTickets,
        ticketForm,
        ticketSearch,
    } = useEmployeePortal();

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{...T.header, margin: 0, textTransform: 'uppercase'}}>Support Tickets</h3>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '20px' }}>
                {/* Request Form */}
                <div style={{...T.card, display: 'flex', flexDirection: 'column', height: 'fit-content'}}>
                    <div style={{ fontSize: '12px', fontWeight: '500', color: '#0f172a', textTransform: 'uppercase', marginBottom: '20px' }}>Raise a Support Ticket</div>
                    <form onSubmit={(e) => { e.preventDefault(); toast.success('Support ticket raised successfully!'); }}>
                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', fontSize: '10px', fontWeight: '500', color: '#64748b', marginBottom: '6px', textTransform: 'uppercase' }}>Category</label>
                            <select required style={{...T.input, fontSize: '12px'}} value={ticketForm.category} onChange={e => setTicketForm({...ticketForm, category: e.target.value})}>
                                <option value="">-- SELECT CATEGORY --</option>
                                <option value="ATTENDANCE CORRECTION">ATTENDANCE CORRECTION</option>
                                <option value="PAYROLL ISSUE">PAYROLL ISSUE</option>
                                <option value="IT / HARDWARE REQUEST">IT / HARDWARE REQUEST</option>
                                <option value="SHIFT CHANGE REQUEST">SHIFT CHANGE REQUEST</option>
                                <option value="OTHER">OTHER HR INQUIRY</option>
                            </select>
                        </div>
                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', fontSize: '10px', fontWeight: '500', color: '#64748b', marginBottom: '6px', textTransform: 'uppercase' }}>Date of Attendance <span style={{ textTransform: 'none', fontWeight: 'normal' }}>(Optional)</span></label>
                            <input type="date" style={{...T.input, fontSize: '12px'}} value={ticketForm.referenceDate} onChange={e => setTicketForm({...ticketForm, referenceDate: e.target.value})} />
                        </div>
                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', fontSize: '10px', fontWeight: '500', color: '#64748b', marginBottom: '6px', textTransform: 'uppercase' }}>Issue Details</label>
                            <textarea required placeholder="PLEASE PROVIDE SPECIFIC DETAILS..." rows="4" style={{...T.input, fontSize: '12px', resize: 'none'}} value={ticketForm.description} onChange={e => setTicketForm({...ticketForm, description: e.target.value})}></textarea>
                        </div>
                        <button type="submit" style={{ ...T.btnPrimary, background: '#db2777', width: '100%', justifyContent: 'center', padding: '10px' }}>SUBMIT TICKET</button>
                    </form>
                </div>

                {/* Ticket History */}
                <div style={{ ...T.card, display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                        <div style={{ fontSize: '12px', fontWeight: '500', color: '#0f172a', textTransform: 'uppercase' }}>Ticket History</div>
                        <div style={{ position: 'relative' }}>
                            <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                            <input type="text" placeholder="Search tickets..." value={ticketSearch} onChange={e => setTicketSearch(e.target.value)} style={{...T.input, paddingLeft: '32px', width: '200px', marginBottom: 0, fontSize: '12px'}} />
                        </div>
                    </div>

                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr>
                                    <th style={{ ...T.th, paddingLeft: 0 }}>TICKET ID</th>
                                    <th style={T.th}>CATEGORY</th>
                                    <th style={T.th}>DATE RAISED</th>
                                    <th style={T.th}>STATUS & DETAILS</th>
                                    <th style={{ ...T.th, textAlign: 'center' }}>ACTION</th>
                                </tr>
                            </thead>
                            <tbody>
                                {supportTickets.filter(t => !ticketSearch || t.ticket_no?.toLowerCase().includes(ticketSearch.toLowerCase()) || t.category?.toLowerCase().includes(ticketSearch.toLowerCase())).length > 0 ? supportTickets.filter(t => !ticketSearch || t.ticket_no?.toLowerCase().includes(ticketSearch.toLowerCase()) || t.category?.toLowerCase().includes(ticketSearch.toLowerCase())).map((ticket, i) => {
                                    const statColor = ticket.status === 'RESOLVED' || ticket.status === 'Resolved' ? '#166534' : '#92400e';
                                    const statBg = ticket.status === 'RESOLVED' || ticket.status === 'Resolved' ? '#dcfce7' : '#fef3c7';
                                    const appliedDate = new Date(ticket.applied_on || ticket.created_at || new Date()).toLocaleString('en-IN', {day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit'}).toUpperCase();
                                    const resolvedDate = ticket.resolved_on ? new Date(ticket.resolved_on).toLocaleString('en-IN', {day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit'}).toUpperCase() : null;

                                    return (
                                        <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                            <td style={{ ...T.td, paddingLeft: 0, fontWeight: '500', color: '#db2777', fontSize: '12px' }}>{ticket.ticket_no || `TKT-10${i+1}`}</td>
                                            <td style={{ ...T.td, fontWeight: '500', color: '#64748b', fontSize: '11px' }}>{ticket.category?.toUpperCase() || 'SUPPORT REQUEST'}</td>
                                            <td style={{ ...T.td, color: '#64748b', fontSize: '11px' }}>{appliedDate}</td>
                                            <td style={T.td}>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'flex-start' }}>
                                                    <span style={{ padding: '2px 8px', borderRadius: '12px', fontSize: '10px', fontWeight: 500, background: statBg, color: statColor }}>{ticket.status?.toUpperCase() || 'IN PROGRESS'}</span>
                                                    {(ticket.status === 'RESOLVED' || ticket.status === 'Resolved') && resolvedDate && (
                                                        <span style={{ fontSize: '9px', color: '#166534', fontWeight: '500' }}>RESOLVED: {resolvedDate}</span>
                                                    )}
                                                </div>
                                            </td>
                                            <td style={{ ...T.td, textAlign: 'center' }}>
                                                {(ticket.status !== 'RESOLVED' && ticket.status !== 'Resolved') ? (
                                                    <button style={{ background: '#fff', border: '1px solid #e2e8f0', padding: '4px 12px', borderRadius: '4px', color: '#0f172a', fontSize: '10px', fontWeight: '500', display: 'inline-flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}>
                                                        <Clock size={12} /> SEND REMINDER
                                                    </button>
                                                ) : '-'}
                                            </td>
                                        </tr>
                                    );
                                }) : (
                                    <tr><td colSpan="5" style={{ textAlign: 'center', padding: '32px', color: '#64748b', fontSize: '13px' }}>No support tickets found.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
