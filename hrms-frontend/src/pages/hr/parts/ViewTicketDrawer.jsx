// ViewTicketDrawer of HRModule (shown while "viewTicketDrawer" is set).
// Split out of HRModule.jsx so no single file grows too large. Behaviour is unchanged.
import { X } from 'lucide-react';
import { useHRModule } from '../context';

export default function ViewTicketDrawer() {
    const {
        resolvePayload,
        setResolvePayload,
        setViewTicketDrawer,
        shifts,
        viewTicketDrawer,
    } = useHRModule();

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 9999, display: 'flex', justifyContent: 'flex-end', background: 'rgba(15,23,42,0.3)', backdropFilter: 'blur(3px)', animation: 'fadeIn 0.2s ease' }}>
            <div style={{ width: '500px', background: '#fff', height: '100%', display: 'flex', flexDirection: 'column', boxShadow: '-10px 0 40px rgba(0,0,0,0.15)', animation: 'slideInRight 0.3s ease' }}>
                {/* Drawer Header */}
                <div style={{ padding: '24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', zIndex: 2, boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 500, color: '#0f172a', letterSpacing: '-0.5px' }}>TKT-{viewTicketDrawer.ticket_id}</h3>
                            <span style={{ background: viewTicketDrawer.status === 'Resolved' ? '#dcfce7' : '#fef3c7', color: viewTicketDrawer.status === 'Resolved' ? '#166534' : '#b45309', fontSize: '10px', padding: '2px 8px', borderRadius: '12px', fontWeight: 500 }}>
                                {viewTicketDrawer.status}
                            </span>
                        </div>
                        <div style={{ fontSize: '13px', color: '#64748b', fontWeight: 500 }}>{viewTicketDrawer.category}</div>
                    </div>
                    <button onClick={() => setViewTicketDrawer(null)} style={{ background: '#f1f5f9', border: 'none', cursor: 'pointer', color: '#64748b', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = '#e2e8f0'} onMouseLeave={e => e.currentTarget.style.background = '#f1f5f9'}><X size={18}/></button>
                </div>

                {/* Drawer Body (Chat History) */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '32px 24px', display: 'flex', flexDirection: 'column', gap: '24px', background: '#f8fafc' }}>
                    <div style={{ display: 'flex', gap: '16px' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, #c7d2fe, #eff6ff)', color: '#1d4ed8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', fontWeight: 500, flexShrink: 0, boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                            {viewTicketDrawer.full_name.charAt(0)}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                                <span style={{ fontSize: '14px', fontWeight: 500, color: '#0f172a' }}>{viewTicketDrawer.full_name}</span>
                                <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 500 }}>{new Date(viewTicketDrawer.created_at).toLocaleDateString()}</span>
                            </div>
                            <div style={{ fontSize: '14px', color: '#334155', lineHeight: '1.6', background: '#fff', padding: '16px', borderRadius: '0 16px 16px 16px', border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                                <strong>{viewTicketDrawer.subject}</strong><br/>
                                {viewTicketDrawer.description}
                            </div>
                        </div>
                    </div>

                    {viewTicketDrawer.status === 'Open' && (
                        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px' }}>
                            {viewTicketDrawer.category === 'Shift Change' && (
                                <div style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, marginBottom: '8px' }}>Select New Shift:</label>
                                    <select 
                                        value={resolvePayload.newShiftId || ''} 
                                        onChange={e => setResolvePayload({ ...resolvePayload, newShiftId: e.target.value })}
                                        style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                                    >
                                        <option value="">-- Choose Shift --</option>
                                        {shifts.map(s => (
                                            <option key={s.shift_id} value={s.shift_id}>{s.shift_name} ({s.start_time} - {s.end_time})</option>
                                        ))}
                                    </select>
                                </div>
                            )}
                            {viewTicketDrawer.category === 'Attendance Regularization' && (
                                <div style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, marginBottom: '8px' }}>Date to Regularize:</label>
                                    <input 
                                        type="date" 
                                        value={resolvePayload.attDate || ''}
                                        onChange={e => setResolvePayload({ ...resolvePayload, attDate: e.target.value })}
                                        style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                                    />
                                </div>
                            )}
                            <div>
                                <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, marginBottom: '8px' }}>Resolution Notes:</label>
                                <textarea 
                                    rows="3" 
                                    value={resolvePayload.resolution_notes || ''}
                                    onChange={e => setResolvePayload({ ...resolvePayload, resolution_notes: e.target.value })}
                                    placeholder="Write resolution notes..." 
                                    style={{ width: '100%', padding: '8px', border: '1px solid #cbd5e1', borderRadius: '6px', resize: 'none' }}
                                />
                            </div>
                            <div style={{ marginTop: '16px', textAlign: 'right' }}>
                                <button onClick={handleResolveTicket} style={{ background: '#2563eb', color: '#fff', padding: '8px 16px', borderRadius: '6px', border: 'none', fontWeight: 500, cursor: 'pointer' }}>
                                    Resolve Ticket
                                </button>
                            </div>
                        </div>
                    )}

                    {viewTicketDrawer.status === 'Resolved' && (
                        <div style={{ display: 'flex', gap: '16px', flexDirection: 'row-reverse' }}>
                            <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, #10b981, #34d399)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 500, flexShrink: 0, boxShadow: '0 4px 6px rgba(16,185,129,0.2)' }}>
                                HR
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', alignItems: 'flex-end' }}>
                                <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', flexDirection: 'row-reverse' }}>
                                    <span style={{ fontSize: '14px', fontWeight: 500, color: '#0f172a' }}>HR Team</span>
                                    <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 500 }}>{new Date(viewTicketDrawer.updated_at).toLocaleDateString()}</span>
                                </div>
                                <div style={{ fontSize: '14px', color: '#fff', lineHeight: '1.6', background: 'linear-gradient(135deg, #2563eb, #2563eb)', padding: '16px', borderRadius: '16px 0 16px 16px', border: 'none', boxShadow: '0 4px 10px rgba(37,99,235,0.15)' }}>
                                    {viewTicketDrawer.resolution_notes || 'Ticket has been resolved.'}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
