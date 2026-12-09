// "shifts" tab of PayrollSettings.
// Split out of PayrollSettings.jsx so no single file grows too large. Behaviour is unchanged.
import { Clock, Edit3, Info, Plus, Settings2, SlidersHorizontal } from 'lucide-react';
import toast from 'react-hot-toast';
import { usePayrollSettings } from '../context';
import PageHeader from '../parts/PageHeader';
import { FIELD_LABEL } from '../parts/styles';

// a shift card (and the "Global Policy" card): blue 2 px border and glow while selected
const cardClass = (on) => `tw:p-[20px] tw:bg-white tw:rounded-card tw:cursor-pointer tw:[transition:all_0.2s] ${on
    ? 'tw:[border:2px_solid_#3b82f6] tw:[box-shadow:0_10px_25px_-5px_rgba(59,130,246,0.15)]'
    : 'tw:border tw:border-solid tw:border-line tw:[box-shadow:0_1px_3px_rgba(0,0,0,0.05)]'}`;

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
        <div className="tw:flex tw:flex-col tw:gap-[24px] tw:[animation:fadeIn_0.3s_ease]">
            {/* Header */}
            <PageHeader className="tw:mb-0" title="Shifts & Attendance Policy" sub="Create shifts and configure time tracking rules, late marks, and overtime per shift.">
                <button onClick={() => { setShiftEditingItem(null); setIsShiftModalOpen(true); }} className="tw:flex tw:py-[10px] tw:px-[20px] tw:[border:none] tw:rounded-[8px] tw:bg-[#f59e0b] tw:text-white tw:text-[13px] tw:font-medium tw:[box-shadow:0_4px_12px_rgba(245,158,11,0.2)] tw:cursor-pointer tw:items-center tw:gap-[8px]">
                    <Plus size={18} /> Create New Shift
                </button>
            </PageHeader>

            <div className="tw:flex tw:items-start tw:gap-[24px]">
                {/* LEFT: Shifts List */}
                <div className="tw:flex tw:flex-col tw:flex-1 tw:gap-[16px]">
                    <h3 className="tw:flex tw:text-[15px] tw:font-medium tw:items-center tw:gap-[8px]">
                        <Clock size={16} color="#64748b" /> All Shifts
                    </h3>

                    {/* Global Policy Card */}
                    <div onClick={() => setAttPolicyShift('global')} 
                         className={cardClass(attPolicyShift === 'global')}>
                        <div className="tw:flex tw:mb-[12px] tw:items-center tw:gap-[12px]">
                            <div className="tw:p-[10px] tw:rounded-card tw:bg-[#eff6ff] tw:text-[#3b82f6]"><Settings2 size={20}/></div>
                            <div>
                                <h3 className="tw:text-[16px] tw:font-medium">Global Policy</h3>
                                <div className="tw:mt-[2px] tw:text-[#64748b] tw:text-[12px]">Default rules for all employees</div>
                            </div>
                        </div>
                    </div>

                    {/* Shift Cards */}
                    {shifts.map(shift => (
                        <div key={shift.id} onClick={() => setAttPolicyShift(String(shift.id))}
                             className={`tw:relative ${cardClass(attPolicyShift === String(shift.id))}`}>

                            <div className="tw:flex tw:mb-[16px] tw:items-center tw:justify-between">
                                <div className="tw:flex tw:items-center tw:gap-[12px]">
                                    <div className={`tw:p-[10px] tw:rounded-card ${shift.isDefault ? 'tw:bg-[#fef3c7] tw:text-[#d97706]' : 'tw:bg-[#f8fafc] tw:text-[#64748b]'}`}><Clock size={20}/></div>
                                    <h3 className="tw:text-[16px] tw:font-medium">{shift.name}</h3>
                                </div>
                                <div className="tw:flex tw:items-center tw:gap-[8px]">
                                    {shift.isDefault && <span className="tw:py-[4px] tw:px-[8px] tw:rounded-[12px] tw:bg-[#f59e0b] tw:text-white tw:text-[11px] tw:font-medium">Default</span>}
                                    <button onClick={(e) => { e.stopPropagation(); setShiftEditingItem(shift); setIsShiftModalOpen(true); }} className="tw:p-[6px] tw:[border:none] tw:rounded-[6px] tw:bg-[#f1f5f9] tw:text-[#475569] tw:cursor-pointer"><Edit3 size={14}/></button>
                                </div>
                            </div>

                            <div className="tw:flex tw:p-[12px] tw:[border:1px_solid_#f1f5f9] tw:rounded-card tw:bg-[#f8fafc] tw:gap-[20px]">
                                <div>
                                    <div className="tw:mb-[4px] tw:text-[#64748b] tw:text-[12px] tw:font-medium">In time</div>
                                    <div className="tw:text-[#0f172a] tw:text-[15px] tw:font-medium">{shift.inTime}</div>
                                </div>
                                <div className="tw:w-[1px] tw:bg-[#e2e8f0]"></div>
                                <div>
                                    <div className="tw:mb-[4px] tw:text-[#64748b] tw:text-[12px] tw:font-medium">Out time</div>
                                    <div className="tw:text-[#0f172a] tw:text-[15px] tw:font-medium">{shift.outTime}</div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* RIGHT: Policy Configuration for Selected Shift/Global */}
                <div className="tw:flex tw:w-[65%] tw:flex-col tw:gap-[16px]">
                    <div className="tw:flex tw:py-[16px] tw:px-[20px] tw:border tw:border-solid tw:border-line tw:rounded-card tw:bg-white tw:[box-shadow:var(--fl-shadow4)] tw:items-center tw:justify-between">
                        <h3 className="tw:flex tw:text-[15px] tw:font-medium tw:items-center tw:gap-[8px]">
                            <Settings2 size={16} color="#64748b" /> 
                            {attPolicyShift === 'global' ? 'Global Policy Rules' : 'Shift-Specific Rules'}
                        </h3>
                        <button className="tw:py-[8px] tw:px-[16px] tw:[border:none] tw:rounded-[6px] tw:bg-[#10b981] tw:text-white tw:text-[12px] tw:font-medium tw:cursor-pointer"
                            onClick={() => {
                                const key = attPolicyShift === 'global' ? 'ATT_POLICY_GLOBAL' : `ATT_POLICY_SHIFT_${attPolicyShift}`;
                                updateSetting(key, JSON.stringify(attPolicyValues));
                                toast.success(`Policy saved for ${attPolicyShift === 'global' ? 'All Shifts' : 'selected shift'}`);
                            }}>
                            💾 Save rules
                        </button>
                    </div>

                    {/* THE ATTENDANCE POLICY FORMS */}
                    <div className="tw:border tw:border-solid tw:border-line tw:rounded-card tw:bg-white tw:overflow-hidden tw:[box-shadow:var(--fl-shadow4)]">
                        <div className="tw:flex tw:py-[12px] tw:px-[16px] tw:[border-bottom:1px_solid_#e2e8f0] tw:bg-[#f8fafc] tw:items-center tw:gap-[8px]">
                            <Clock size={14} color="#2563eb" />
                            <span className="tw:text-[#0f172a] tw:font-medium">Grace Periods</span>
                        </div>
                        <div className="tw:grid tw:py-[16px] tw:px-[20px] tw:gap-[16px] tw:grid-cols-[repeat(2,1fr)]">
                            <div>
                                <label className={FIELD_LABEL}>Late In Grace (mins)</label>
                                <input type="number" value={attPolicyValues.lateGrace ?? 15}
                                    onChange={e => setAttPolicyValues(p => ({...p, lateGrace: Number(e.target.value)}))}
                                    className="tw:w-full tw:py-[9px] tw:px-[12px] tw:text-[#0f172a] tw:text-[13px] tw:font-medium tw:outline-none" />
                                <div className="tw:mt-[4px] tw:text-[#94a3b8] tw:text-[11px]">Allowed after In-Time</div>
                            </div>
                            <div>
                                <label className={FIELD_LABEL}>Early Out Grace (mins)</label>
                                <input type="number" value={attPolicyValues.earlyOutGrace ?? 15}
                                    onChange={e => setAttPolicyValues(p => ({...p, earlyOutGrace: Number(e.target.value)}))}
                                    className="tw:w-full tw:py-[9px] tw:px-[12px] tw:text-[#0f172a] tw:text-[13px] tw:font-medium tw:outline-none" />
                                <div className="tw:mt-[4px] tw:text-[#94a3b8] tw:text-[11px]">Allowed before Out-Time</div>
                            </div>
                        </div>
                    </div>

                    <div className="tw:border tw:border-solid tw:border-line tw:rounded-card tw:bg-white tw:overflow-hidden tw:[box-shadow:var(--fl-shadow4)]">
                        <div className="tw:flex tw:py-[12px] tw:px-[16px] tw:[border-bottom:1px_solid_#e2e8f0] tw:bg-[#f8fafc] tw:items-center tw:gap-[8px]">
                            <SlidersHorizontal size={14} color="#f59e0b" />
                            <span className="tw:text-[#0f172a] tw:font-medium">Attendance Rules</span>
                        </div>
                        <div className="tw:grid tw:py-[16px] tw:px-[20px] tw:gap-[16px] tw:grid-cols-[repeat(3,1fr)]">
                            <div>
                                <label className={FIELD_LABEL}>Full Day (hrs)</label>
                                <input type="number" value={attPolicyValues.fullDayHrs ?? 8} step="0.5"
                                    onChange={e => setAttPolicyValues(p => ({...p, fullDayHrs: Number(e.target.value)}))}
                                    className="tw:w-full tw:py-[9px] tw:px-[12px] tw:text-[#0f172a] tw:text-[13px] tw:font-medium tw:outline-none" />
                            </div>
                            <div>
                                <label className={FIELD_LABEL}>Half Day (hrs)</label>
                                <input type="number" value={attPolicyValues.halfDayHrs ?? 4.5} step="0.5"
                                    onChange={e => setAttPolicyValues(p => ({...p, halfDayHrs: Number(e.target.value)}))}
                                    className="tw:w-full tw:py-[9px] tw:px-[12px] tw:text-[#0f172a] tw:text-[13px] tw:font-medium tw:outline-none" />
                            </div>
                            <div>
                                <label className={FIELD_LABEL}>Absent if &lt; (hrs)</label>
                                <input type="number" value={attPolicyValues.absentHrs ?? 2} step="0.5"
                                    onChange={e => setAttPolicyValues(p => ({...p, absentHrs: Number(e.target.value)}))}
                                    className="tw:w-full tw:py-[9px] tw:px-[12px] tw:text-[#0f172a] tw:text-[13px] tw:font-medium tw:outline-none" />
                            </div>
                        </div>
                    </div>

                    <div className="tw:border tw:border-solid tw:border-line tw:rounded-card tw:bg-white tw:overflow-hidden tw:[box-shadow:var(--fl-shadow4)]">
                        <div className="tw:flex tw:py-[12px] tw:px-[16px] tw:[border-bottom:1px_solid_#e2e8f0] tw:bg-[#f8fafc] tw:items-center tw:gap-[8px]">
                            <Info size={14} color="#ef4444" />
                            <span className="tw:text-[#0f172a] tw:font-medium">Penalties & Settings</span>
                        </div>
                        <div className="tw:grid tw:py-[16px] tw:px-[20px] tw:gap-[16px] tw:grid-cols-[repeat(2,1fr)]">
                            <div>
                                <label className={FIELD_LABEL}>Max Late/Month</label>
                                <select value={attPolicyValues.maxLate ?? 3}
                                    onChange={e => setAttPolicyValues(p => ({...p, maxLate: Number(e.target.value)}))}
                                    className="tw:w-full tw:py-[9px] tw:px-[12px] tw:text-[#0f172a] tw:text-[13px] tw:font-medium tw:outline-none">
                                    <option value={0}>No Deduction</option>
                                    <option value={1}>1 per month</option>
                                    <option value={2}>2 per month</option>
                                    <option value={3}>3 per month</option>
                                    <option value={5}>5 per month</option>
                                </select>
                            </div>
                            <div>
                                <label className={FIELD_LABEL}>Late Mark Deduction</label>
                                <select value={attPolicyValues.lateDed ?? 'halfday'}
                                    onChange={e => setAttPolicyValues(p => ({...p, lateDed: e.target.value}))}
                                    className="tw:w-full tw:py-[9px] tw:px-[12px] tw:text-[#0f172a] tw:text-[13px] tw:font-medium tw:outline-none">
                                    <option value="none">No Deduction</option>
                                    <option value="halfday">Deduct Half Day</option>
                                    <option value="fullday">Deduct Full Day</option>
                                    <option value="leave">Deduct from Leave Balance</option>
                                </select>
                            </div>
                            <div>
                                <label className={FIELD_LABEL}>Sandwich Rule</label>
                                <div className="tw:flex tw:py-[9px] tw:px-[12px] tw:border tw:border-solid tw:border-line tw:rounded-card tw:bg-white tw:[box-shadow:var(--fl-shadow4)] tw:cursor-pointer tw:items-center tw:gap-[10px]"
                                    onClick={() => setAttPolicyValues(p => ({...p, sandwichRule: !p.sandwichRule}))}>
                                    <div className={`tw:relative tw:w-[36px] tw:h-[20px] tw:shrink-0 tw:rounded-card tw:[transition:background_0.3s] ${attPolicyValues.sandwichRule ? 'tw:bg-[#10b981]' : 'tw:bg-[#cbd5e1]'}`}>
                                        <div className={`tw:absolute tw:top-[2px] tw:w-[16px] tw:h-[16px] tw:bg-white tw:rounded-[50%] tw:[transition:left_0.3s] ${attPolicyValues.sandwichRule ? 'tw:left-[18px]' : 'tw:left-[2px]'}`}></div>
                                    </div>
                                    <span className="tw:text-[#334155] tw:text-[12px] tw:font-medium">
                                        {attPolicyValues.sandwichRule ? '✅ Enabled' : 'Disabled'}
                                    </span>
                                </div>
                            </div>
                            <div>
                                <label className={FIELD_LABEL}>Weekly Off</label>
                                <select value={attPolicyValues.weeklyOff ?? 'Sun'}
                                    onChange={e => setAttPolicyValues(p => ({...p, weeklyOff: e.target.value}))}
                                    className="tw:w-full tw:py-[9px] tw:px-[12px] tw:text-[#0f172a] tw:text-[13px] tw:font-medium tw:outline-none">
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
