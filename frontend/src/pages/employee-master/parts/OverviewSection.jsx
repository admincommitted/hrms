// OverviewSection of EmployeeMaster (shown while "showOverview" is set).
// Split out of EmployeeMaster.jsx so no single file grows too large. Behaviour is unchanged.
import { Award, Calendar, CheckCircle2, Laptop, Mail, MessageSquare, Phone, User, Wallet, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useEmployeeMaster } from '../context';

export default function OverviewSection() {
    const {
        ctcAnnual,
        desigId,
        designations,
        empCode,
        employee,
        joinDate,
        overview360,
        overview360Loading,
        setShowOverview,
    } = useEmployeeMaster();

    return (
        <div className="tw:fixed tw:top-[64px] tw:left-0 tw:w-[100vw] tw:h-[calc(100vh_-_64px)] tw:z-[99999999] tw:flex tw:justify-end">
            {/* Backdrop */}
            <div onClick={() => setShowOverview(false)} className="tw:absolute tw:top-0 tw:left-0 tw:w-full tw:h-full tw:bg-[rgba(15,23,42,0.4)] tw:[backdrop-filter:blur(2px)] tw:[animation:fadeIn_0.3s_ease]"></div>

            {/* Drawer Panel */}
            <div className="tw:relative tw:w-[380px] tw:h-full tw:bg-white tw:[box-shadow:-10px_0_30px_rgba(0,0,0,0.1)] tw:flex tw:flex-col tw:[animation:slideInRight_0.3s_cubic-bezier(0.16,1,0.3,1)]">

                {/* Header */}
                <div className="tw:p-[24px] tw:bg-[#f8fafc] tw:flex tw:justify-between tw:items-center tw:[border-bottom:1px_solid_#e2e8f0]">
                    <div className="tw:flex tw:items-center tw:gap-[10px]">
                        <div className="tw:w-[32px] tw:h-[32px] tw:bg-[#2563eb] tw:rounded-card tw:text-white tw:flex tw:items-center tw:justify-center"><User size={16}/></div>
                        <div>
                            <h3 className="tw:m-0 tw:text-[16px] tw:font-medium tw:text-[#0f172a] tw:tracking-[normal]">360 Profile View</h3>
                            <div className="tw:text-[12px] tw:text-[#64748b] tw:font-medium">At a glance summary</div>
                        </div>
                    </div>
                    <button onClick={() => setShowOverview(false)} className="tw:w-[28px] tw:h-[28px] tw:bg-white tw:rounded-[6px] tw:cursor-pointer tw:flex tw:items-center tw:justify-center tw:text-[#64748b] tw:[box-shadow:0_1px_2px_rgba(0,0,0,0.05)] tw:border tw:border-solid tw:border-[#e2e8f0]"><X size={14}/></button>
                </div>

                {/* Content List */}
                <div className="tw:p-[24px] tw:flex-1 tw:overflow-y-auto tw:flex tw:flex-col tw:gap-[24px]">

                    {/* Status & Contact Row */}
                    <div className="tw:flex tw:justify-between tw:items-center">
                        <div className="tw:py-[6px] tw:px-[12px] tw:bg-[#ecfdf5] tw:rounded-[20px] tw:text-[12px] tw:font-medium tw:text-[#059669] tw:flex tw:items-center tw:gap-[6px] tw:[box-shadow:0_1px_2px_rgba(0,0,0,0.05)] tw:border tw:border-solid tw:border-[#a7f3d0]">
                            <div className="tw:w-[6px] tw:h-[6px] tw:rounded-[50%] tw:bg-[#10b981]"></div>
                            Active Staff
                        </div>
                        <div className="tw:flex tw:gap-[8px]">
                            <button onClick={() => toast("Initiating call...")} className="tw:w-[32px] tw:h-[32px] tw:rounded-[50%] tw:bg-[#f1f5f9] tw:text-[#475569] tw:flex tw:items-center tw:justify-center tw:cursor-pointer tw:[border:none]" title="Call"><Phone size={14}/></button>
                            <button onClick={() => toast("Opening email client...")} className="tw:w-[32px] tw:h-[32px] tw:rounded-[50%] tw:bg-[#f1f5f9] tw:text-[#475569] tw:flex tw:items-center tw:justify-center tw:cursor-pointer tw:[border:none]" title="Email"><Mail size={14}/></button>
                            <button onClick={() => toast("Opening chat...")} className="tw:w-[32px] tw:h-[32px] tw:rounded-[50%] tw:bg-[#f1f5f9] tw:text-[#475569] tw:flex tw:items-center tw:justify-center tw:cursor-pointer tw:[border:none]" title="Message"><MessageSquare size={14}/></button>
                        </div>
                    </div>

                    {/* CTC & Employee ID */}
                    <div className="tw:flex tw:gap-[12px]">
                        <div className="tw:p-[20px] tw:flex-1 tw:[background:linear-gradient(135deg,#2563eb_0%,#1d4ed8_100%)] tw:rounded-[16px] tw:text-white tw:[box-shadow:0_10px_25px_-5px_rgba(37,99,235,0.4)]">
                            <div className="tw:text-[12px] tw:text-[#c7d2fe] tw:font-medium tw:tracking-[normal]">Annual CTC</div>
                            <div className="tw:mt-[4px] tw:text-[28px] tw:font-medium tw:text-white tw:tracking-[normal]">&#8377; {overview360Loading ? '...' : overview360?.ctcAnnual ? (overview360.ctcAnnual/100000).toFixed(1) + 'L' : ctcAnnual ? (ctcAnnual/100000).toFixed(1) + 'L' : 'N/A'}</div>
                            <div className="tw:mt-[8px] tw:text-[12px] tw:text-[#eff6ff] tw:flex tw:items-center tw:gap-[4px]"><CheckCircle2 size={12}/> Verified</div>
                        </div>
                        <div className="tw:p-[20px] tw:flex-1 tw:bg-[#f8fafc] tw:rounded-[16px] tw:flex tw:flex-col tw:justify-between tw:border tw:border-solid tw:border-[#e2e8f0]">
                            <div>
                                <div className="tw:text-[12px] tw:text-[#64748b] tw:font-medium tw:tracking-[normal]">Employee ID</div>
                                <div className="tw:mt-[4px] tw:text-[22px] tw:font-medium tw:text-[#0f172a]">{empCode || employee?.emp_code || 'N/A'}</div>
                            </div>
                            <div className="tw:text-[12px] tw:text-[#475569] tw:font-medium">{designations.find(d => d.desig_id === Number(desigId))?.desig_name || 'N/A'}</div>
                        </div>
                    </div>

                    {/* Key Metrics Grid */}
                    <div className="tw:grid tw:grid-cols-[1fr_1fr] tw:gap-[12px]">
                        <div className="tw:p-[16px] tw:bg-white tw:rounded-card tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:border tw:border-solid tw:border-line">
                            <div className="tw:mb-[8px] tw:flex tw:justify-between tw:items-center">
                                <div className="tw:text-[11px] tw:text-[#64748b] tw:font-medium tw:tracking-[normal]">Tenure</div>
                                <Award size={14} color="#d97706" />
                            </div>
                            {(() => {
                                const doj = employee?.doj || joinDate;
                                if (!doj) return <div className="tw:text-[18px] tw:font-medium tw:text-[#0f172a]">N/A</div>;
                                const joined = new Date(doj);
                                const now = new Date();
                                const years = ((now - joined) / (1000 * 60 * 60 * 24 * 365.25)).toFixed(1);
                                const joinedStr = joined.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
                                return (<>
                                    <div className="tw:text-[18px] tw:font-medium tw:text-[#0f172a]">{years} Yrs</div>
                                    <div className="tw:mt-[4px] tw:text-[11px] tw:text-[#16a34a] tw:font-medium">Joined {joinedStr}</div>
                                </>);
                            })()}
                        </div>

                        <div className="tw:p-[16px] tw:bg-white tw:rounded-card tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:border tw:border-solid tw:border-line">
                            <div className="tw:mb-[8px] tw:flex tw:justify-between tw:items-center">
                                <div className="tw:text-[11px] tw:text-[#64748b] tw:font-medium tw:tracking-[normal]">Leave Balance</div>
                                <Calendar size={14} color="#3b82f6" />
                            </div>
                            <div className="tw:text-[18px] tw:font-medium tw:text-[#0f172a]">
                                {overview360Loading ? '...' : `${overview360?.totalLeave ?? 0} Days`}
                            </div>
                            <div className="tw:mt-[8px] tw:w-full tw:h-[4px] tw:bg-[#e2e8f0] tw:rounded-[4px]">
                                <div className="tw:h-full tw:bg-[#3b82f6] tw:rounded-[4px]" style={{ width: `${Math.min(100, ((overview360?.totalLeave || 0) / (overview360?.maxLeave || 42)) * 100)}%` }}></div>
                            </div>
                        </div>

                        <div className="tw:p-[16px] tw:bg-white tw:rounded-card tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:border tw:border-solid tw:border-line">
                            <div className="tw:mb-[8px] tw:flex tw:justify-between tw:items-center">
                                <div className="tw:text-[11px] tw:text-[#64748b] tw:font-medium tw:tracking-[normal]">Pending Loan</div>
                                <Wallet size={14} color="#e11d48" />
                            </div>
                            <div className="tw:text-[18px] tw:font-medium tw:text-[#0f172a]">
                                {overview360Loading ? '...' : overview360?.totalPendingLoan > 0 ? `₹ ${overview360.totalPendingLoan.toLocaleString('en-IN')}` : 'No Loans'}
                            </div>
                            {overview360?.totalEMI > 0 && <div className="tw:mt-[4px] tw:text-[11px] tw:text-[#dc2626] tw:font-medium">EMI: ₹{(overview360.totalEMI/1000).toFixed(0)}k/mo</div>}
                        </div>

                        <div className="tw:p-[16px] tw:bg-white tw:rounded-card tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:border tw:border-solid tw:border-line">
                            <div className="tw:mb-[8px] tw:flex tw:justify-between tw:items-center">
                                <div className="tw:text-[11px] tw:text-[#64748b] tw:font-medium tw:tracking-[normal]">Assets</div>
                                <Laptop size={14} color="#9333ea" />
                            </div>
                            <div className="tw:text-[18px] tw:font-medium tw:text-[#0f172a]">
                                {overview360Loading ? '...' : `${overview360?.assets?.length ?? 0} Asset${(overview360?.assets?.length ?? 0) !== 1 ? 's' : ''}`}
                            </div>
                            {overview360?.assets?.length > 0 && (
                                <div className="tw:mt-[4px] tw:text-[11px] tw:text-[#475569] tw:font-medium">
                                    {overview360.assets[0].asset_name || overview360.assets[0].asset_type || 'Device'}
                                </div>
                            )}
                            {(!overview360?.assets?.length && !overview360Loading) && (
                                <div className="tw:mt-[4px] tw:text-[11px] tw:text-[#94a3b8] tw:font-medium">No assets assigned</div>
                            )}
                        </div>
                    </div>

                    {/* Recent Activity Timeline */}
                    <div>
                        <div className="tw:mb-[16px] tw:text-[12px] tw:text-[#0f172a] tw:font-medium tw:tracking-[normal]">Recent Activity</div>
                        <div className="tw:pl-[12px] tw:flex tw:flex-col tw:gap-[16px] tw:relative tw:[border-left:2px_solid_#e2e8f0]">
                            {/* Recent loans */}
                            {overview360?.activeLoans?.slice(0,1).map(l => (
                                <div key={l.loan_id} className="tw:relative">
                                    <div className="tw:absolute tw:left-[-17px] tw:top-[2px] tw:w-[10px] tw:h-[10px] tw:rounded-[50%] tw:bg-[#e11d48] tw:[border:2px_solid_#fff]"></div>
                                    <div className="tw:text-[13px] tw:font-medium tw:text-[#334155]">Active Loan: {l.loan_type || 'Salary Advance'}</div>
                                    <div className="tw:mt-[2px] tw:text-[12px] tw:text-[#94a3b8]">Balance: ₹{(l.balance_amount||0).toLocaleString('en-IN')}</div>
                                </div>
                            ))}
                            {/* Recent assets */}
                            {overview360?.assets?.slice(0,1).map(a => (
                                <div key={a.asset_id} className="tw:relative">
                                    <div className="tw:absolute tw:left-[-17px] tw:top-[2px] tw:w-[10px] tw:h-[10px] tw:rounded-[50%] tw:bg-[#9333ea] tw:[border:2px_solid_#fff]"></div>
                                    <div className="tw:text-[13px] tw:font-medium tw:text-[#334155]">Asset Assigned: {a.asset_name || a.asset_type}</div>
                                    <div className="tw:mt-[2px] tw:text-[12px] tw:text-[#94a3b8]">{a.issue_date ? new Date(a.issue_date).toLocaleDateString('en-IN', {day:'2-digit', month:'short', year:'numeric'}) : 'N/A'}</div>
                                </div>
                            ))}
                            {/* Joining event */}
                            {(employee?.doj || joinDate) && (
                                <div className="tw:relative">
                                    <div className="tw:absolute tw:left-[-17px] tw:top-[2px] tw:w-[10px] tw:h-[10px] tw:rounded-[50%] tw:bg-[#10b981] tw:[border:2px_solid_#fff]"></div>
                                    <div className="tw:text-[13px] tw:font-medium tw:text-[#334155]">Joined Organisation</div>
                                    <div className="tw:mt-[2px] tw:text-[12px] tw:text-[#94a3b8]">{new Date(employee?.doj || joinDate).toLocaleDateString('en-IN', {day:'2-digit', month:'short', year:'numeric'})}</div>
                                </div>
                            )}
                            {/* Empty state */}
                            {!overview360Loading && !overview360?.activeLoans?.length && !overview360?.assets?.length && !(employee?.doj || joinDate) && (
                                <div className="tw:p-[12px] tw:text-[12px] tw:text-[#94a3b8] tw:text-center">No recent activity found</div>
                            )}
                            {overview360Loading && (
                                <div className="tw:text-[12px] tw:text-[#94a3b8]">Loading activity...</div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
