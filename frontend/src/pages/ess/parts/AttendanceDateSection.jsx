// AttendanceDateSection of EmployeePortal (shown while "selectedAttendanceDate" is set).
// Split out of EmployeePortal.jsx so no single file grows too large. Behaviour is unchanged.
import { X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useEmployeePortal } from '../context';

export default function AttendanceDateSection() {
    const {
        correctionTickets,
        selectedAttendanceDate,
        setCorrectionTickets,
        setSelectedAttendanceDate,
    } = useEmployeePortal();

    return (
        <><div onClick={() => setSelectedAttendanceDate(null)} className="tw:fixed tw:top-[70px] tw:left-0 tw:right-0 tw:bottom-0 tw:bg-[rgba(15,23,42,0.4)] tw:z-[9998] tw:[backdrop-filter:blur(2px)]" />
            <div className="tw:p-[24px] tw:fixed tw:top-[70px] tw:right-0 tw:bottom-0 tw:w-[400px] tw:bg-white tw:z-[9999] tw:[box-shadow:-4px_0_24px_rgba(0,0,0,0.1)] tw:flex tw:flex-col tw:[transition:transform_0.3s]">
                <div className="tw:mb-[24px] tw:flex tw:justify-between tw:items-center">
                    <div>
                        <h3 className="tw:m-0 tw:text-[13px] tw:font-medium tw:tracking-[0.5px] tw:text-[#db2777]">Attendance Ticket</h3>
                        <div className="tw:mt-[4px] tw:text-[12px] tw:text-[#64748b]">Date: {selectedAttendanceDate}</div>
                    </div>
                    <button onClick={() => setSelectedAttendanceDate(null)} className="tw:[background:none] tw:cursor-pointer tw:text-[#64748b] tw:[border:none]"><X size={20}/></button>
                </div>

                {correctionTickets[selectedAttendanceDate] === 'Resolved' ? (
                    <div className="tw:p-[16px] tw:bg-[#dcfce7] tw:text-[#166534] tw:rounded-[8px] tw:text-[12px] tw:text-center tw:border tw:border-solid tw:border-[#bbf7d0]">
                        <strong className="tw:mb-[4px] tw:text-[14px] tw:block">✔ Issue Resolved</strong>
                        Your attendance for this date has been successfully corrected by HR.
                    </div>
                ) : correctionTickets[selectedAttendanceDate] === 'Pending' ? (
                    <div className="tw:p-[16px] tw:bg-[#fef3c7] tw:text-[#92400e] tw:rounded-[8px] tw:text-[12px] tw:text-center tw:border tw:border-solid tw:border-[#fde68a]">
                        <strong className="tw:mb-[4px] tw:text-[14px] tw:block">⌛ Ticket Pending</strong>
                        A correction request for this date is currently under review by your manager.
                    </div>
                ) : (
                    <form onSubmit={(e) => {
                        e.preventDefault();
                        setCorrectionTickets({...correctionTickets, [selectedAttendanceDate]: 'Pending'});
                        toast.success('Attendance correction ticket raised!');
                        setSelectedAttendanceDate(null);
                    }}>
                        <div className="tw:mb-[16px]">
                            <label className="tw:block">Reason</label>
                            <select className="tw:py-[8px] tw:px-[12px] tw:w-full tw:rounded-[4px] tw:text-[12px] tw:text-[#334155] tw:box-border tw:[outline:none] tw:border tw:border-solid tw:border-[#cbd5e1] tw:focus:[border-color:var(--primary-color-start,#3b82f6)]" required>
                                <option value="">Select a reason...</option>
                                <option>Forgot to punch in/out</option>
                                <option>System error / biometric failure</option>
                                <option>On duty outside office</option>
                                <option>Leave balance issue</option>
                            </select>
                        </div>
                        <div className="tw:mb-[16px] tw:grid tw:grid-cols-[1fr_1fr] tw:gap-[12px]">
                            <div>
                                <label className="tw:block">Actual In Time</label>
                                <input type="time" className="tw:py-[8px] tw:px-[12px] tw:w-full tw:rounded-[4px] tw:text-[12px] tw:text-[#334155] tw:box-border tw:[outline:none] tw:border tw:border-solid tw:border-[#cbd5e1] tw:focus:[border-color:var(--primary-color-start,#3b82f6)]" required />
                            </div>
                            <div>
                                <label className="tw:block">Actual Out Time</label>
                                <input type="time" className="tw:py-[8px] tw:px-[12px] tw:w-full tw:rounded-[4px] tw:text-[12px] tw:text-[#334155] tw:box-border tw:[outline:none] tw:border tw:border-solid tw:border-[#cbd5e1] tw:focus:[border-color:var(--primary-color-start,#3b82f6)]" required />
                            </div>
                        </div>
                        <div className="tw:mb-[20px]">
                            <label className="tw:block">Additional Remarks</label>
                            <textarea rows={4} className="tw:py-[8px] tw:px-[12px] tw:w-full tw:rounded-[4px] tw:text-[12px] tw:text-[#334155] tw:box-border tw:[outline:none] tw:border tw:border-solid tw:border-[#cbd5e1] tw:focus:[border-color:var(--primary-color-start,#3b82f6)]" placeholder="Explain the exact issue..." required></textarea>
                        </div>
                        <button type="submit" className="tw:py-[8px] tw:px-[16px] tw:bg-[#db2777] tw:text-white tw:rounded-[4px] tw:text-[12px] tw:font-medium tw:cursor-pointer tw:flex tw:items-center tw:gap-[6px] tw:w-full tw:justify-center tw:[border:none]">Raise Ticket</button>
                    </form>
                )}
            </div>
        </>
    );
}
