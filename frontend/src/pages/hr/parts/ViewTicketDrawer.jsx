// ViewTicketDrawer of HRModule (shown while "viewTicketDrawer" is set).
// Split out of HRModule.jsx so no single file grows too large. Behaviour is unchanged.
import { X } from 'lucide-react';
import { useHRModule } from '../context';
import { cn } from '@/lib/utils';

export default function ViewTicketDrawer() {
    const {
        resolvePayload,
        setResolvePayload,
        setViewTicketDrawer,
        shifts,
        viewTicketDrawer,
    } = useHRModule();

    return (
        <div className="tw:fixed tw:top-0 tw:left-0 tw:right-0 tw:bottom-0 tw:z-[9999] tw:flex tw:justify-end tw:bg-[rgba(15,23,42,0.3)] tw:[backdrop-filter:blur(3px)] tw:[animation:fadeIn_0.2s_ease]">
            <div className="tw:w-[500px] tw:bg-[#fff] tw:h-full tw:flex tw:flex-col tw:[box-shadow:-10px_0_40px_rgba(0,0,0,0.15)] tw:[animation:slideInRight_0.3s_ease]">
                {/* Drawer Header */}
                <div className="tw:p-[24px] tw:[border-bottom:1px_solid_#e2e8f0] tw:flex tw:justify-between tw:items-center tw:bg-[#fff] tw:z-[2] tw:[box-shadow:0_4px_6px_-1px_rgba(0,0,0,0.02)]">
                    <div className="tw:flex tw:flex-col tw:gap-[4px]">
                        <div className="tw:flex tw:items-center tw:gap-[10px]">
                            <h3 className="tw:m-0 tw:text-[18px] tw:font-medium tw:text-[#0f172a] tw:tracking-[-0.5px]">TKT-{viewTicketDrawer.ticket_id}</h3>
                            <span className={cn('tw:text-[10px] tw:py-[2px] tw:px-[8px] tw:rounded-[12px] tw:font-medium', viewTicketDrawer.status === 'Resolved' ? 'tw:bg-[#dcfce7] tw:text-[#166534]' : 'tw:bg-[#fef3c7] tw:text-[#b45309]')}>
                                {viewTicketDrawer.status}
                            </span>
                        </div>
                        <div className="tw:text-[13px] tw:text-[#64748b] tw:font-medium">{viewTicketDrawer.category}</div>
                    </div>
                    <button onClick={() => setViewTicketDrawer(null)} className="tw:[border:none] tw:cursor-pointer tw:text-[#64748b] tw:w-[32px] tw:h-[32px] tw:rounded-[50%] tw:flex tw:items-center tw:justify-center" style={{ background: '#f1f5f9' }} onMouseEnter={e => e.currentTarget.style.background = '#e2e8f0'} onMouseLeave={e => e.currentTarget.style.background = '#f1f5f9'}><X size={18}/></button>
                </div>

                {/* Drawer Body (Chat History) */}
                <div className="tw:flex-1 tw:overflow-y-auto tw:py-[32px] tw:px-[24px] tw:flex tw:flex-col tw:gap-[24px] tw:bg-[#f8fafc]">
                    <div className="tw:flex tw:gap-[16px]">
                        <div className="tw:w-[40px] tw:h-[40px] tw:rounded-[50%] tw:[background:linear-gradient(135deg,_#c7d2fe,_#eff6ff)] tw:text-[#1d4ed8] tw:flex tw:items-center tw:justify-center tw:text-[16px] tw:font-medium tw:shrink-0 tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.05)]">
                            {viewTicketDrawer.full_name.charAt(0)}
                        </div>
                        <div className="tw:flex tw:flex-col tw:gap-[6px]">
                            <div className="tw:flex tw:items-baseline tw:gap-[8px]">
                                <span className="tw:text-[14px] tw:font-medium tw:text-[#0f172a]">{viewTicketDrawer.full_name}</span>
                                <span className="tw:text-[11px] tw:text-[#94a3b8] tw:font-medium">{new Date(viewTicketDrawer.created_at).toLocaleDateString()}</span>
                            </div>
                            <div className="tw:text-[14px] tw:text-[#334155] tw:leading-[1.6] tw:bg-[#fff] tw:p-[16px] tw:[border-radius:0_16px_16px_16px] tw:[border:1px_solid_#e2e8f0] tw:[box-shadow:0_2px_8px_rgba(0,0,0,0.02)]">
                                <strong>{viewTicketDrawer.subject}</strong><br/>
                                {viewTicketDrawer.description}
                            </div>
                        </div>
                    </div>

                    {viewTicketDrawer.status === 'Open' && (
                        <div className="tw:bg-[#fff] tw:[border:1px_solid_#e2e8f0] tw:rounded-[12px] tw:p-[16px]">
                            {viewTicketDrawer.category === 'Shift Change' && (
                                <div className="tw:mb-[16px]">
                                    <label className="tw:block">Select New Shift:</label>
                                    <select 
                                        value={resolvePayload.newShiftId || ''} 
                                        onChange={e => setResolvePayload({ ...resolvePayload, newShiftId: e.target.value })} className="tw:w-full tw:p-[8px] tw:rounded-[6px]" style={{ border: '1px solid #cbd5e1' }}
                                    >
                                        <option value="">-- Choose Shift --</option>
                                        {shifts.map(s => (
                                            <option key={s.shift_id} value={s.shift_id}>{s.shift_name} ({s.start_time} - {s.end_time})</option>
                                        ))}
                                    </select>
                                </div>
                            )}
                            {viewTicketDrawer.category === 'Attendance Regularization' && (
                                <div className="tw:mb-[16px]">
                                    <label className="tw:block">Date to Regularize:</label>
                                    <input 
                                        type="date" 
                                        value={resolvePayload.attDate || ''}
                                        onChange={e => setResolvePayload({ ...resolvePayload, attDate: e.target.value })} className="tw:w-full tw:p-[8px] tw:rounded-[6px]" style={{ border: '1px solid #cbd5e1' }}
                                    />
                                </div>
                            )}
                            <div>
                                <label className="tw:block">Resolution Notes:</label>
                                <textarea 
                                    rows="3" 
                                    value={resolvePayload.resolution_notes || ''}
                                    onChange={e => setResolvePayload({ ...resolvePayload, resolution_notes: e.target.value })}
                                    placeholder="Write resolution notes..."  className="tw:w-full tw:p-[8px] tw:rounded-[6px]" style={{ border: '1px solid #cbd5e1' }}
                                />
                            </div>
                            <div className="tw:mt-[16px] tw:text-right">
                                <button onClick={handleResolveTicket} className="tw:bg-[#2563eb] tw:text-[#fff] tw:py-[8px] tw:px-[16px] tw:rounded-[6px] tw:[border:none] tw:font-medium tw:cursor-pointer">
                                    Resolve Ticket
                                </button>
                            </div>
                        </div>
                    )}

                    {viewTicketDrawer.status === 'Resolved' && (
                        <div className="tw:flex tw:gap-[16px] tw:flex-row-reverse">
                            <div className="tw:w-[40px] tw:h-[40px] tw:rounded-[50%] tw:[background:linear-gradient(135deg,_#10b981,_#34d399)] tw:text-[#fff] tw:flex tw:items-center tw:justify-center tw:text-[14px] tw:font-medium tw:shrink-0 tw:[box-shadow:0_4px_6px_rgba(16,185,129,0.2)]">
                                HR
                            </div>
                            <div className="tw:flex tw:flex-col tw:gap-[6px] tw:items-end">
                                <div className="tw:flex tw:items-baseline tw:gap-[8px] tw:flex-row-reverse">
                                    <span className="tw:text-[14px] tw:font-medium tw:text-[#0f172a]">HR Team</span>
                                    <span className="tw:text-[11px] tw:text-[#94a3b8] tw:font-medium">{new Date(viewTicketDrawer.updated_at).toLocaleDateString()}</span>
                                </div>
                                <div className="tw:text-[14px] tw:text-[#fff] tw:leading-[1.6] tw:[background:linear-gradient(135deg,_#2563eb,_#2563eb)] tw:p-[16px] tw:[border-radius:16px_0_16px_16px] tw:[border:none] tw:[box-shadow:0_4px_10px_rgba(37,99,235,0.15)]">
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
