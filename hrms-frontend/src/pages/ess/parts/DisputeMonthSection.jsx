// DisputeMonthSection of EmployeePortal (shown while "disputeMonth" is set).
// Split out of EmployeePortal.jsx so no single file grows too large. Behaviour is unchanged.
import { X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useEmployeePortal } from '../context';

export default function DisputeMonthSection() {
    const {
        T,
        correctionTickets,
        disputeMonth,
        selectedAttendanceDate,
        setCorrectionTickets,
        setDisputeMonth,
        setTicketInTime,
        setTicketOutTime,
        setTicketReason,
        setTicketRemarks,
        ticketInTime,
        ticketOutTime,
        ticketReason,
        ticketRemarks,
    } = useEmployeePortal();

    return (
        <><div onClick={() => setDisputeMonth(null)} style={{ position: 'fixed', top: '70px', left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.4)', zIndex: 9998, backdropFilter: 'blur(2px)' }} />
            <div style={{ position: 'fixed', top: '70px', right: 0, bottom: 0, width: '400px', background: '#fff', zIndex: 9999, boxShadow: '-4px 0 24px rgba(0,0,0,0.1)', padding: '24px', display: 'flex', flexDirection: 'column', transition: 'transform 0.3s' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                    <div>
                        <h3 style={{...T.header, margin: 0, color: '#ef4444'}}>Raise Salary Dispute</h3>
                        <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>Payslip: {disputeMonth}</div>
                    </div>
                    <button onClick={() => setDisputeMonth(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}><X size={20}/></button>
                </div>

                <form onSubmit={async (e) => {
                        e.preventDefault();
                        const token = localStorage.getItem('token');
                        try {
                            const payload = {
                                date: selectedAttendanceDate,
                                requestedIn: ticketInTime || null,
                                requestedOut: ticketOutTime || null,
                                reason: ticketReason + (ticketRemarks ? ' - ' + ticketRemarks : '')
                            };

                            const res = await fetch('/api/attendance/regularization', {
                                method: 'POST',
                                headers: { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' },
                                body: JSON.stringify(payload)
                            }).then(r => r.json());

                            if (res.success) {
                                toast.success('Attendance correction ticket raised!');
                                setCorrectionTickets({...correctionTickets, [selectedAttendanceDate]: 'Pending'});
                                setTicketInTime('');
                                setTicketOutTime('');
                                setTicketRemarks('');
                            } else {
                                toast.error(res.message || 'Failed to raise ticket');
                            }
                        } catch (error) {
                            toast.error('Network error. Try again.');
                        }
                    }}>
                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: T.textLight, marginBottom: '6px', textTransform: 'uppercase' }}>Reason</label>
                            <select style={T.input} required value={ticketReason} onChange={e => setTicketReason(e.target.value)}>
                                <option>Forgot to punch in/out</option>
                                <option>System error / biometric failure</option>
                                <option>On duty outside office</option>
                                <option>Leave balance issue</option>
                            </select>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: T.textLight, marginBottom: '6px', textTransform: 'uppercase' }}>Actual In Time</label>
                                <input type="time" style={T.input} value={ticketInTime} onChange={e => setTicketInTime(e.target.value)} />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: T.textLight, marginBottom: '6px', textTransform: 'uppercase' }}>Actual Out Time</label>
                                <input type="time" style={T.input} value={ticketOutTime} onChange={e => setTicketOutTime(e.target.value)} />
                            </div>
                        </div>
                        <div style={{ marginBottom: '24px' }}>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: T.textLight, marginBottom: '6px', textTransform: 'uppercase' }}>Additional Remarks</label>
                            <textarea rows={4} style={T.input} placeholder="Explain the exact issue..." required value={ticketRemarks} onChange={e => setTicketRemarks(e.target.value)}></textarea>
                        </div>
                        <button type="submit" style={{...T.btnPrimary, width: '100%', justifyContent: 'center'}}>Raise Ticket</button>
                    </form>
            </div>
        </>
    );
}
