// AttendanceDateSection of EmployeePortal (shown while "selectedAttendanceDate" is set).
// Split out of EmployeePortal.jsx so no single file grows too large. Behaviour is unchanged.
import { X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useEmployeePortal } from '../context';

export default function AttendanceDateSection() {
    const {
        T,
        correctionTickets,
        selectedAttendanceDate,
        setCorrectionTickets,
        setSelectedAttendanceDate,
    } = useEmployeePortal();

    return (
        <><div onClick={() => setSelectedAttendanceDate(null)} style={{ position: 'fixed', top: '70px', left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.4)', zIndex: 9998, backdropFilter: 'blur(2px)' }} />
            <div style={{ position: 'fixed', top: '70px', right: 0, bottom: 0, width: '400px', background: '#fff', zIndex: 9999, boxShadow: '-4px 0 24px rgba(0,0,0,0.1)', padding: '24px', display: 'flex', flexDirection: 'column', transition: 'transform 0.3s' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                    <div>
                        <h3 style={{...T.header, margin: 0, color: '#db2777'}}>Attendance Ticket</h3>
                        <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>Date: {selectedAttendanceDate}</div>
                    </div>
                    <button onClick={() => setSelectedAttendanceDate(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}><X size={20}/></button>
                </div>

                {correctionTickets[selectedAttendanceDate] === 'Resolved' ? (
                    <div style={{ background: '#dcfce7', color: '#166534', padding: '16px', borderRadius: '8px', fontSize: '12px', textAlign: 'center', border: '1px solid #bbf7d0' }}>
                        <strong style={{fontSize: '14px', display: 'block', marginBottom: '4px'}}>✔ Issue Resolved</strong>
                        Your attendance for this date has been successfully corrected by HR.
                    </div>
                ) : correctionTickets[selectedAttendanceDate] === 'Pending' ? (
                    <div style={{ background: '#fef3c7', color: '#92400e', padding: '16px', borderRadius: '8px', fontSize: '12px', textAlign: 'center', border: '1px solid #fde68a' }}>
                        <strong style={{fontSize: '14px', display: 'block', marginBottom: '4px'}}>⌛ Ticket Pending</strong>
                        A correction request for this date is currently under review by your manager.
                    </div>
                ) : (
                    <form onSubmit={(e) => {
                        e.preventDefault();
                        setCorrectionTickets({...correctionTickets, [selectedAttendanceDate]: 'Pending'});
                        toast.success('Attendance correction ticket raised!');
                        setSelectedAttendanceDate(null);
                    }}>
                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: T.textLight, marginBottom: '6px', textTransform: 'uppercase' }}>Reason</label>
                            <select style={T.input} required>
                                <option value="">Select a reason...</option>
                                <option>Forgot to punch in/out</option>
                                <option>System error / biometric failure</option>
                                <option>On duty outside office</option>
                                <option>Leave balance issue</option>
                            </select>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: T.textLight, marginBottom: '6px', textTransform: 'uppercase' }}>Actual In Time</label>
                                <input type="time" style={T.input} required />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: T.textLight, marginBottom: '6px', textTransform: 'uppercase' }}>Actual Out Time</label>
                                <input type="time" style={T.input} required />
                            </div>
                        </div>
                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: T.textLight, marginBottom: '6px', textTransform: 'uppercase' }}>Additional Remarks</label>
                            <textarea rows={4} style={T.input} placeholder="Explain the exact issue..." required></textarea>
                        </div>
                        <button type="submit" style={{...T.btnPrimary, width: '100%', justifyContent: 'center'}}>Raise Ticket</button>
                    </form>
                )}
            </div>
        </>
    );
}
