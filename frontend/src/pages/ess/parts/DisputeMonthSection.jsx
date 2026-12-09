// DisputeMonthSection of EmployeePortal (shown while "disputeMonth" is set).
// Split out of EmployeePortal.jsx so no single file grows too large. Behaviour is unchanged.
import { X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useEmployeePortal } from '../context';

export default function DisputeMonthSection() {
    const {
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
        <><div onClick={() => setDisputeMonth(null)} className="tw:fixed tw:top-[70px] tw:left-0 tw:right-0 tw:bottom-0 tw:bg-[rgba(15,23,42,0.4)] tw:z-[9998] tw:[backdrop-filter:blur(2px)]" />
            <div className="tw:p-[24px] tw:fixed tw:top-[70px] tw:right-0 tw:bottom-0 tw:w-[400px] tw:bg-white tw:z-[9999] tw:[box-shadow:-4px_0_24px_rgba(0,0,0,0.1)] tw:flex tw:flex-col tw:[transition:transform_0.3s]">
                <div className="tw:mb-[24px] tw:flex tw:justify-between tw:items-center">
                    <div>
                        <h3 className="tw:m-0 tw:text-[13px] tw:font-medium tw:tracking-[0.5px] tw:text-[#ef4444]">Raise Salary Dispute</h3>
                        <div className="tw:mt-[4px] tw:text-[12px] tw:text-[#64748b]">Payslip: {disputeMonth}</div>
                    </div>
                    <button onClick={() => setDisputeMonth(null)} className="tw:[background:none] tw:cursor-pointer tw:text-[#64748b] tw:[border:none]"><X size={20}/></button>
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
                        <div className="tw:mb-[16px]">
                            <label className="tw:block">Reason</label>
                            <select className="tw:py-[8px] tw:px-[12px] tw:w-full tw:rounded-[4px] tw:text-[12px] tw:text-[#334155] tw:box-border tw:[outline:none] tw:border tw:border-solid tw:border-[#cbd5e1] tw:focus:[border-color:var(--primary-color-start,#3b82f6)]" required value={ticketReason} onChange={e => setTicketReason(e.target.value)}>
                                <option>Forgot to punch in/out</option>
                                <option>System error / biometric failure</option>
                                <option>On duty outside office</option>
                                <option>Leave balance issue</option>
                            </select>
                        </div>
                        <div className="tw:mb-[16px] tw:grid tw:grid-cols-[1fr_1fr] tw:gap-[12px]">
                            <div>
                                <label className="tw:block">Actual In Time</label>
                                <input type="time" className="tw:py-[8px] tw:px-[12px] tw:w-full tw:rounded-[4px] tw:text-[12px] tw:text-[#334155] tw:box-border tw:[outline:none] tw:border tw:border-solid tw:border-[#cbd5e1] tw:focus:[border-color:var(--primary-color-start,#3b82f6)]" value={ticketInTime} onChange={e => setTicketInTime(e.target.value)} />
                            </div>
                            <div>
                                <label className="tw:block">Actual Out Time</label>
                                <input type="time" className="tw:py-[8px] tw:px-[12px] tw:w-full tw:rounded-[4px] tw:text-[12px] tw:text-[#334155] tw:box-border tw:[outline:none] tw:border tw:border-solid tw:border-[#cbd5e1] tw:focus:[border-color:var(--primary-color-start,#3b82f6)]" value={ticketOutTime} onChange={e => setTicketOutTime(e.target.value)} />
                            </div>
                        </div>
                        <div className="tw:mb-[24px]">
                            <label className="tw:block">Additional Remarks</label>
                            <textarea rows={4} className="tw:py-[8px] tw:px-[12px] tw:w-full tw:rounded-[4px] tw:text-[12px] tw:text-[#334155] tw:box-border tw:[outline:none] tw:border tw:border-solid tw:border-[#cbd5e1] tw:focus:[border-color:var(--primary-color-start,#3b82f6)]" placeholder="Explain the exact issue..." required value={ticketRemarks} onChange={e => setTicketRemarks(e.target.value)}></textarea>
                        </div>
                        <button type="submit" className="tw:py-[8px] tw:px-[16px] tw:bg-[#db2777] tw:text-white tw:rounded-[4px] tw:text-[12px] tw:font-medium tw:cursor-pointer tw:flex tw:items-center tw:gap-[6px] tw:w-full tw:justify-center tw:[border:none]">Raise Ticket</button>
                    </form>
            </div>
        </>
    );
}
