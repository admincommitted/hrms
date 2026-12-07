// "shifts" tab of PayrollSettings.
// Split out of PayrollSettings.jsx so no single file grows too large. Behaviour is unchanged.
import { Clock, Edit3, Info, Plus, Settings2, SlidersHorizontal } from 'lucide-react';
import toast from 'react-hot-toast';
import { usePayrollSettings } from '../context';

export default function ShiftsTab() {
    const {
        attPolicyShift,
        attPolicyValues,
        setAttPolicyShift,
        setAttPolicyValues,
        setIsShiftModalOpen,
        setShiftEditingItem,
        shifts,
        updateSetting,
    } = usePayrollSettings();

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', animation: 'fadeIn 0.3s ease' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                <div>
                    <h1 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: '500', color: '#0f172a', letterSpacing: '-0.5px' }}>Shifts & Attendance Policy</h1>
                    <p style={{ margin: 0, color: '#64748b', fontSize: '13px', fontWeight: '500' }}>Create shifts and configure time tracking rules, late marks, and overtime per shift.</p>
                </div>
                <button onClick={() => { setShiftEditingItem(null); setIsShiftModalOpen(true); }} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', background: '#f59e0b', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '500', fontSize: '13px', cursor: 'pointer', boxShadow: '0 4px 12px rgba(245,158,11,0.2)' }}>
                    <Plus size={18} /> Create New Shift
                </button>
            </div>

            <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start' }}>
                {/* LEFT: Shifts List */}
                <div style={{ flex: '1', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 500, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Clock size={16} color="#64748b" /> All Shifts
                    </h3>

                    {/* Global Policy Card */}
                    <div onClick={() => setAttPolicyShift('global')} 
                         style={{ background: '#fff', borderRadius: '12px', border: attPolicyShift === 'global' ? '2px solid #3b82f6' : '1px solid #e2e8f0', padding: '20px', cursor: 'pointer', boxShadow: attPolicyShift === 'global' ? '0 10px 25px -5px rgba(59,130,246,0.15)' : '0 1px 3px rgba(0,0,0,0.05)', transition: 'all 0.2s' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                            <div style={{ background: '#eff6ff', color: '#3b82f6', padding: '10px', borderRadius: '10px' }}><Settings2 size={20}/></div>
                            <div>
                                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '500', color: '#0f172a' }}>Global Policy</h3>
                                <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>Default rules for all employees</div>
                            </div>
                        </div>
                    </div>

                    {/* Shift Cards */}
                    {shifts.map(shift => (
                        <div key={shift.id} onClick={() => setAttPolicyShift(String(shift.id))}
                             style={{ background: '#fff', borderRadius: '12px', border: attPolicyShift === String(shift.id) ? '2px solid #3b82f6' : '1px solid #e2e8f0', padding: '20px', cursor: 'pointer', boxShadow: attPolicyShift === String(shift.id) ? '0 10px 25px -5px rgba(59,130,246,0.15)' : '0 1px 3px rgba(0,0,0,0.05)', transition: 'all 0.2s', position: 'relative' }}>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <div style={{ background: shift.isDefault ? '#fef3c7' : '#f8fafc', color: shift.isDefault ? '#d97706' : '#64748b', padding: '10px', borderRadius: '10px' }}><Clock size={20}/></div>
                                    <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '500', color: '#0f172a' }}>{shift.name}</h3>
                                </div>
                                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                    {shift.isDefault && <span style={{ fontSize: '10px', background: '#f59e0b', color: '#fff', padding: '4px 8px', borderRadius: '12px', fontWeight: '500' }}>Default</span>}
                                    <button onClick={(e) => { e.stopPropagation(); setShiftEditingItem(shift); setIsShiftModalOpen(true); }} style={{ background: '#f1f5f9', border: 'none', cursor: 'pointer', color: '#475569', padding: '6px', borderRadius: '6px' }}><Edit3 size={14}/></button>
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '20px', background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #f1f5f9' }}>
                                <div>
                                    <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '500', marginBottom: '4px' }}>In time</div>
                                    <div style={{ fontSize: '15px', color: '#0f172a', fontWeight: '500' }}>{shift.inTime}</div>
                                </div>
                                <div style={{ width: '1px', background: '#e2e8f0' }}></div>
                                <div>
                                    <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '500', marginBottom: '4px' }}>Out time</div>
                                    <div style={{ fontSize: '15px', color: '#0f172a', fontWeight: '500' }}>{shift.outTime}</div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* RIGHT: Policy Configuration for Selected Shift/Global */}
                <div style={{ width: '65%', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', padding: '16px 20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                        <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 500, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Settings2 size={16} color="#64748b" /> 
                            {attPolicyShift === 'global' ? 'Global Policy Rules' : 'Shift-Specific Rules'}
                        </h3>
                        <button style={{ padding: '8px 16px', background: '#10b981', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 500, cursor: 'pointer' }}
                            onClick={() => {
                                const key = attPolicyShift === 'global' ? 'ATT_POLICY_GLOBAL' : `ATT_POLICY_SHIFT_${attPolicyShift}`;
                                updateSetting(key, JSON.stringify(attPolicyValues));
                                toast.success(`Policy saved for ${attPolicyShift === 'global' ? 'All Shifts' : 'selected shift'}`);
                            }}>
                            💾 Save rules
                        </button>
                    </div>

                    {/* THE ATTENDANCE POLICY FORMS */}
                    <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }}>
                        <div style={{ padding: '12px 16px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Clock size={14} color="#2563eb" />
                            <span style={{ fontSize: '13px', fontWeight: 500, color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.4px' }}>Grace Periods</span>
                        </div>
                        <div style={{ padding: '16px 20px', display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: 500, color: '#64748b', marginBottom: '6px', textTransform: 'uppercase' }}>Late In Grace (mins)</label>
                                <input type="number" value={attPolicyValues.lateGrace ?? 15}
                                    onChange={e => setAttPolicyValues(p => ({...p, lateGrace: Number(e.target.value)}))}
                                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontWeight: 500, color: '#0f172a', boxSizing: 'border-box', fontSize: '13px' }} />
                                <div style={{ fontSize: '10px', color: '#94a3b8', marginTop: '4px' }}>Allowed after In-Time</div>
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: 500, color: '#64748b', marginBottom: '6px', textTransform: 'uppercase' }}>Early Out Grace (mins)</label>
                                <input type="number" value={attPolicyValues.earlyOutGrace ?? 15}
                                    onChange={e => setAttPolicyValues(p => ({...p, earlyOutGrace: Number(e.target.value)}))}
                                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontWeight: 500, color: '#0f172a', boxSizing: 'border-box', fontSize: '13px' }} />
                                <div style={{ fontSize: '10px', color: '#94a3b8', marginTop: '4px' }}>Allowed before Out-Time</div>
                            </div>
                        </div>
                    </div>

                    <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }}>
                        <div style={{ padding: '12px 16px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <SlidersHorizontal size={14} color="#f59e0b" />
                            <span style={{ fontSize: '13px', fontWeight: 500, color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.4px' }}>Attendance Rules</span>
                        </div>
                        <div style={{ padding: '16px 20px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: 500, color: '#64748b', marginBottom: '6px', textTransform: 'uppercase' }}>Full Day (hrs)</label>
                                <input type="number" value={attPolicyValues.fullDayHrs ?? 8} step="0.5"
                                    onChange={e => setAttPolicyValues(p => ({...p, fullDayHrs: Number(e.target.value)}))}
                                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontWeight: 500, color: '#0f172a', boxSizing: 'border-box', fontSize: '13px' }} />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: 500, color: '#64748b', marginBottom: '6px', textTransform: 'uppercase' }}>Half Day (hrs)</label>
                                <input type="number" value={attPolicyValues.halfDayHrs ?? 4.5} step="0.5"
                                    onChange={e => setAttPolicyValues(p => ({...p, halfDayHrs: Number(e.target.value)}))}
                                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontWeight: 500, color: '#0f172a', boxSizing: 'border-box', fontSize: '13px' }} />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: 500, color: '#64748b', marginBottom: '6px', textTransform: 'uppercase' }}>Absent if &lt; (hrs)</label>
                                <input type="number" value={attPolicyValues.absentHrs ?? 2} step="0.5"
                                    onChange={e => setAttPolicyValues(p => ({...p, absentHrs: Number(e.target.value)}))}
                                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontWeight: 500, color: '#0f172a', boxSizing: 'border-box', fontSize: '13px' }} />
                            </div>
                        </div>
                    </div>

                    <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }}>
                        <div style={{ padding: '12px 16px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Info size={14} color="#ef4444" />
                            <span style={{ fontSize: '13px', fontWeight: 500, color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.4px' }}>Penalties & Settings</span>
                        </div>
                        <div style={{ padding: '16px 20px', display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: 500, color: '#64748b', marginBottom: '6px', textTransform: 'uppercase' }}>Max Late/Month</label>
                                <select value={attPolicyValues.maxLate ?? 3}
                                    onChange={e => setAttPolicyValues(p => ({...p, maxLate: Number(e.target.value)}))}
                                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontWeight: 500, color: '#0f172a', boxSizing: 'border-box', fontSize: '13px', background: '#fff' }}>
                                    <option value={0}>No Deduction</option>
                                    <option value={1}>1 per month</option>
                                    <option value={2}>2 per month</option>
                                    <option value={3}>3 per month</option>
                                    <option value={5}>5 per month</option>
                                </select>
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: 500, color: '#64748b', marginBottom: '6px', textTransform: 'uppercase' }}>Late Mark Deduction</label>
                                <select value={attPolicyValues.lateDed ?? 'halfday'}
                                    onChange={e => setAttPolicyValues(p => ({...p, lateDed: e.target.value}))}
                                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontWeight: 500, color: '#0f172a', boxSizing: 'border-box', fontSize: '13px', background: '#fff' }}>
                                    <option value="none">No Deduction</option>
                                    <option value="halfday">Deduct Half Day</option>
                                    <option value="fullday">Deduct Full Day</option>
                                    <option value="leave">Deduct from Leave Balance</option>
                                </select>
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: 500, color: '#64748b', marginBottom: '6px', textTransform: 'uppercase' }}>Sandwich Rule</label>
                                <div style={{ display: 'flex', gap: '10px', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', alignItems: 'center', cursor: 'pointer', background: '#fff' }}
                                    onClick={() => setAttPolicyValues(p => ({...p, sandwichRule: !p.sandwichRule}))}>
                                    <div style={{ width: '36px', height: '20px', background: attPolicyValues.sandwichRule ? '#10b981' : '#cbd5e1', borderRadius: '10px', transition: 'background 0.3s', position: 'relative', flexShrink: 0 }}>
                                        <div style={{ position: 'absolute', top: '2px', left: attPolicyValues.sandwichRule ? '18px' : '2px', width: '16px', height: '16px', background: '#fff', borderRadius: '50%', transition: 'left 0.3s' }}></div>
                                    </div>
                                    <span style={{ fontSize: '12px', fontWeight: 500, color: '#334155' }}>
                                        {attPolicyValues.sandwichRule ? '✅ Enabled' : 'Disabled'}
                                    </span>
                                </div>
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: 500, color: '#64748b', marginBottom: '6px', textTransform: 'uppercase' }}>Weekly Off</label>
                                <select value={attPolicyValues.weeklyOff ?? 'Sun'}
                                    onChange={e => setAttPolicyValues(p => ({...p, weeklyOff: e.target.value}))}
                                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontWeight: 500, color: '#0f172a', boxSizing: 'border-box', fontSize: '13px', background: '#fff' }}>
                                    <option value="Sun">Sunday Only</option>
                                    <option value="SatSun">Saturday & Sunday</option>
                                    <option value="AltSat">Alternate Saturdays</option>
                                    <option value="None">No Weekly Off</option>
                                </select>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
