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
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', animation: 'fadeIn 0.3s ease' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', padding: '16px 24px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
                <div>
                    <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 500, color: T.text, display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <MessageSquare size={20} color={T.primary}/> Helpdesk / Ticketing
                    </h2>
                    <div style={{ fontSize: '12px', color: T.textLight, marginTop: '4px' }}>Resolve employee issues and requests</div>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                    <div style={{ position: 'relative' }}>
                        <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: T.textLight }} />
                        <input type="text" placeholder="Search Tickets..." value={ticketSearch} onChange={e => setTicketSearch(e.target.value)} style={{ padding: '8px 12px 8px 32px', border: `1px solid ${T.border}`, borderRadius: '8px', fontSize: '12px', outline: 'none' }}/>
                    </div>
                    <select value={ticketStatusFilter} onChange={e => setTicketStatusFilter(e.target.value)} style={{ padding: '8px 16px', background: '#f1f5f9', color: T.text, border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '12px', fontWeight: 500, cursor: 'pointer', outline: 'none' }}>
                    <option value="All">All Status</option>
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Closed">Closed</option>
                </select>
                </div>
            </div>

            <Card style={{ padding: 0, overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ background: '#f8fafc', borderBottom: `1px solid ${T.border}` }}>
                            <th style={{ padding: '12px 24px', fontSize: '11px', color: T.textLight, fontWeight: 500, textTransform: 'uppercase' }}>Ticket ID</th>
                            <th style={{ padding: '12px 24px', fontSize: '11px', color: T.textLight, fontWeight: 500, textTransform: 'uppercase' }}>Employee</th>
                            <th style={{ padding: '12px 24px', fontSize: '11px', color: T.textLight, fontWeight: 500, textTransform: 'uppercase' }}>Category</th>
                            <th style={{ padding: '12px 24px', fontSize: '11px', color: T.textLight, fontWeight: 500, textTransform: 'uppercase' }}>Date Raised</th>
                            <th style={{ padding: '12px 24px', fontSize: '11px', color: T.textLight, fontWeight: 500, textTransform: 'uppercase' }}>Status</th>
                            <th style={{ padding: '12px 24px', fontSize: '11px', color: T.textLight, fontWeight: 500, textTransform: 'uppercase', textAlign: 'center' }}>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {tickets.filter(row => {
                    const q = ticketSearch.toLowerCase();
                    const matchSearch = !q || (row.full_name && row.full_name.toLowerCase().includes(q)) || (row.emp_code && row.emp_code.toLowerCase().includes(q)) || (row.category && row.category.toLowerCase().includes(q));
                    const matchStatus = ticketStatusFilter === 'All' || row.status === ticketStatusFilter;
                    return matchSearch && matchStatus;
                }).map((row, i) => (
                            <tr key={i} style={{ borderBottom: `1px solid ${T.borderLight}`, transition: 'background 0.2s' }} onMouseOver={e=>e.currentTarget.style.background='#f8fafc'} onMouseOut={e=>e.currentTarget.style.background='transparent'}>
                                <td style={{ padding: '16px 24px', fontWeight: 500, color: T.primary, fontSize: '13px' }}>TKT-{row.ticket_id}</td>
                                <td style={{ padding: '16px 24px', fontWeight: 500, color: T.text, fontSize: '13px' }}>{row.full_name} ({row.emp_code})</td>
                                <td style={{ padding: '16px 24px', color: T.textMid, fontSize: '13px', fontWeight: 500 }}>{row.category}</td>
                                <td style={{ padding: '16px 24px', color: T.textLight, fontSize: '12px', fontWeight: 500 }}>{new Date(row.created_at).toLocaleDateString()}</td>
                                <td style={{ padding: '16px 24px' }}>
                                    <span style={{ fontSize: '11px', fontWeight: 500, padding: '4px 10px', borderRadius: '12px', color: row.status === 'Resolved' ? '#16a34a' : row.status === 'Open' ? '#dc2626' : '#d97706', background: row.status === 'Resolved' ? '#dcfce7' : row.status === 'Open' ? '#fef2f2' : '#fef3c7' }}>{row.status}</span>
                                </td>
                                <td align="center" style={{ padding: '16px 24px' }}>
                                    <button onClick={() => setViewTicketDrawer(row)} style={{ background: '#fff', border: `1px solid ${T.border}`, padding: '6px 12px', borderRadius: '6px', fontSize: '11px', fontWeight: 500, color: T.textMid, cursor: 'pointer' }}>Reply / View</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </Card>
        </div>
    );
}
