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
        <div style={{ position: 'fixed', top: '64px', left: 0, width: '100vw', height: 'calc(100vh - 64px)', zIndex: 99999999, display: 'flex', justifyContent: 'flex-end' }}>
            {/* Backdrop */}
            <div onClick={() => setShowOverview(false)} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(2px)', animation: 'fadeIn 0.3s ease' }}></div>

            {/* Drawer Panel */}
            <div style={{ position: 'relative', width: '380px', height: '100%', background: '#fff', boxShadow: '-10px 0 30px rgba(0,0,0,0.1)', display: 'flex', flexDirection: 'column', animation: 'slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1)' }}>

                {/* Header */}
                <div style={{ padding: '24px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '32px', height: '32px', background: '#2563eb', borderRadius: '8px', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><User size={16}/></div>
                        <div>
                            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '500', color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.5px' }}>360 Profile View</h3>
                            <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase' }}>At a glance summary</div>
                        </div>
                    </div>
                    <button onClick={() => setShowOverview(false)} style={{ width: '28px', height: '28px', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}><X size={14}/></button>
                </div>

                {/* Content List */}
                <div style={{ flex: 1, padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>

                    {/* Status & Contact Row */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ padding: '6px 12px', background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: '20px', fontSize: '11px', fontWeight: '500', color: '#059669', display: 'flex', alignItems: 'center', gap: '6px', textTransform: 'uppercase', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                            <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981' }}></div>
                            Active Staff
                        </div>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <button onClick={() => toast("Initiating call...")} style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#f1f5f9', border: 'none', color: '#475569', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }} title="Call"><Phone size={14}/></button>
                            <button onClick={() => toast("Opening email client...")} style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#f1f5f9', border: 'none', color: '#475569', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }} title="Email"><Mail size={14}/></button>
                            <button onClick={() => toast("Opening chat...")} style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#f1f5f9', border: 'none', color: '#475569', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }} title="Message"><MessageSquare size={14}/></button>
                        </div>
                    </div>

                    {/* CTC & Employee ID */}
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <div style={{ flex: 1, background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)', padding: '20px', borderRadius: '16px', color: '#fff', boxShadow: '0 10px 25px -5px rgba(37,99,235, 0.4)' }}>
                            <div style={{ fontSize: '11px', color: '#c7d2fe', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Annual CTC</div>
                            <div style={{ fontSize: '28px', fontWeight: '500', color: '#fff', marginTop: '4px', letterSpacing: '-0.5px' }}>&#8377; {overview360Loading ? '...' : overview360?.ctcAnnual ? (overview360.ctcAnnual/100000).toFixed(1) + 'L' : ctcAnnual ? (ctcAnnual/100000).toFixed(1) + 'L' : 'N/A'}</div>
                            <div style={{ fontSize: '11px', color: '#eff6ff', marginTop: '8px', display: 'flex', alignItems: 'center', gap: '4px' }}><CheckCircle2 size={12}/> Verified</div>
                        </div>
                        <div style={{ flex: 1, background: '#f8fafc', padding: '20px', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                            <div>
                                <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Employee ID</div>
                                <div style={{ fontSize: '22px', fontWeight: '500', color: '#0f172a', marginTop: '4px' }}>{empCode || employee?.emp_code || 'N/A'}</div>
                            </div>
                            <div style={{ fontSize: '11px', color: '#475569', fontWeight: '500' }}>{designations.find(d => d.desig_id === Number(desigId))?.desig_name || 'N/A'}</div>
                        </div>
                    </div>

                    {/* Key Metrics Grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div style={{ background: '#fff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                <div style={{ fontSize: '10px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Tenure</div>
                                <Award size={14} color="#d97706" />
                            </div>
                            {(() => {
                                const doj = employee?.doj || joinDate;
                                if (!doj) return <div style={{ fontSize: '18px', fontWeight: '500', color: '#0f172a' }}>N/A</div>;
                                const joined = new Date(doj);
                                const now = new Date();
                                const years = ((now - joined) / (1000 * 60 * 60 * 24 * 365.25)).toFixed(1);
                                const joinedStr = joined.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
                                return (<>
                                    <div style={{ fontSize: '18px', fontWeight: '500', color: '#0f172a' }}>{years} Yrs</div>
                                    <div style={{ fontSize: '10px', color: '#16a34a', fontWeight: '500', marginTop: '4px' }}>Joined {joinedStr}</div>
                                </>);
                            })()}
                        </div>

                        <div style={{ background: '#fff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                <div style={{ fontSize: '10px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Leave Balance</div>
                                <Calendar size={14} color="#3b82f6" />
                            </div>
                            <div style={{ fontSize: '18px', fontWeight: '500', color: '#0f172a' }}>
                                {overview360Loading ? '...' : `${overview360?.totalLeave ?? 0} Days`}
                            </div>
                            <div style={{ width: '100%', height: '4px', background: '#e2e8f0', borderRadius: '4px', marginTop: '8px' }}>
                                <div style={{ width: `${Math.min(100, ((overview360?.totalLeave || 0) / (overview360?.maxLeave || 42)) * 100)}%`, height: '100%', background: '#3b82f6', borderRadius: '4px' }}></div>
                            </div>
                        </div>

                        <div style={{ background: '#fff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                <div style={{ fontSize: '10px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Pending Loan</div>
                                <Wallet size={14} color="#e11d48" />
                            </div>
                            <div style={{ fontSize: '18px', fontWeight: '500', color: '#0f172a' }}>
                                {overview360Loading ? '...' : overview360?.totalPendingLoan > 0 ? `₹ ${overview360.totalPendingLoan.toLocaleString('en-IN')}` : 'No Loans'}
                            </div>
                            {overview360?.totalEMI > 0 && <div style={{ fontSize: '10px', color: '#dc2626', fontWeight: '500', marginTop: '4px' }}>EMI: ₹{(overview360.totalEMI/1000).toFixed(0)}k/mo</div>}
                        </div>

                        <div style={{ background: '#fff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                <div style={{ fontSize: '10px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Assets</div>
                                <Laptop size={14} color="#9333ea" />
                            </div>
                            <div style={{ fontSize: '18px', fontWeight: '500', color: '#0f172a' }}>
                                {overview360Loading ? '...' : `${overview360?.assets?.length ?? 0} Asset${(overview360?.assets?.length ?? 0) !== 1 ? 's' : ''}`}
                            </div>
                            {overview360?.assets?.length > 0 && (
                                <div style={{ fontSize: '10px', color: '#475569', fontWeight: '500', marginTop: '4px' }}>
                                    {overview360.assets[0].asset_name || overview360.assets[0].asset_type || 'Device'}
                                </div>
                            )}
                            {(!overview360?.assets?.length && !overview360Loading) && (
                                <div style={{ fontSize: '10px', color: '#94a3b8', fontWeight: '500', marginTop: '4px' }}>No assets assigned</div>
                            )}
                        </div>
                    </div>

                    {/* Recent Activity Timeline */}
                    <div>
                        <div style={{ fontSize: '12px', color: '#0f172a', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '16px' }}>Recent Activity</div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', position: 'relative', paddingLeft: '12px', borderLeft: '2px solid #e2e8f0' }}>
                            {/* Recent loans */}
                            {overview360?.activeLoans?.slice(0,1).map(l => (
                                <div key={l.loan_id} style={{ position: 'relative' }}>
                                    <div style={{ position: 'absolute', left: '-17px', top: '2px', width: '10px', height: '10px', borderRadius: '50%', background: '#e11d48', border: '2px solid #fff' }}></div>
                                    <div style={{ fontSize: '13px', fontWeight: '500', color: '#334155' }}>Active Loan: {l.loan_type || 'Salary Advance'}</div>
                                    <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>Balance: ₹{(l.balance_amount||0).toLocaleString('en-IN')}</div>
                                </div>
                            ))}
                            {/* Recent assets */}
                            {overview360?.assets?.slice(0,1).map(a => (
                                <div key={a.asset_id} style={{ position: 'relative' }}>
                                    <div style={{ position: 'absolute', left: '-17px', top: '2px', width: '10px', height: '10px', borderRadius: '50%', background: '#9333ea', border: '2px solid #fff' }}></div>
                                    <div style={{ fontSize: '13px', fontWeight: '500', color: '#334155' }}>Asset Assigned: {a.asset_name || a.asset_type}</div>
                                    <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>{a.issue_date ? new Date(a.issue_date).toLocaleDateString('en-IN', {day:'2-digit', month:'short', year:'numeric'}) : 'N/A'}</div>
                                </div>
                            ))}
                            {/* Joining event */}
                            {(employee?.doj || joinDate) && (
                                <div style={{ position: 'relative' }}>
                                    <div style={{ position: 'absolute', left: '-17px', top: '2px', width: '10px', height: '10px', borderRadius: '50%', background: '#10b981', border: '2px solid #fff' }}></div>
                                    <div style={{ fontSize: '13px', fontWeight: '500', color: '#334155' }}>Joined Organisation</div>
                                    <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>{new Date(employee?.doj || joinDate).toLocaleDateString('en-IN', {day:'2-digit', month:'short', year:'numeric'})}</div>
                                </div>
                            )}
                            {/* Empty state */}
                            {!overview360Loading && !overview360?.activeLoans?.length && !overview360?.assets?.length && !(employee?.doj || joinDate) && (
                                <div style={{ fontSize: '12px', color: '#94a3b8', textAlign: 'center', padding: '12px' }}>No recent activity found</div>
                            )}
                            {overview360Loading && (
                                <div style={{ fontSize: '12px', color: '#94a3b8' }}>Loading activity...</div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
