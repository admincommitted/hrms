// AppraisalModal of HRModule (shown while "appraisalModal" is set).
// Split out of HRModule.jsx so no single file grows too large. Behaviour is unchanged.
import { CheckCircle, Star, TrendingUp, X } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useHRModule } from '../context';

export default function AppraisalModal() {
    const {
        appraisalModal,
        avgPerf,
        bottomPerf,
        employees,
        fetchAppraisals,
        setAppraisalModal,
        topPerf,
    } = useHRModule();

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(15,23,42,0.6)', zIndex: 99999, display: 'flex', alignItems: 'stretch', justifyContent: 'flex-end', padding: 0 }}>

            {/* BELL CURVE MODAL */}
            {appraisalModal.type === 'bellCurve' && (
                <div style={{ width: '500px', background: '#fff', borderRadius: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)', animation: 'slideInRight 0.3s forwards' }}>
                    <div style={{ padding: '20px 24px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 500, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}><TrendingUp size={18} color="#2563eb"/> Generate Bell Curve</h2>
                        <button onClick={() => setAppraisalModal(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}><X size={20} /></button>
                    </div>
                    <div style={{ padding: '24px', flex: 1, overflowY: 'auto' }}>
                        <div style={{ fontSize: '13px', color: '#475569', marginBottom: '20px', lineHeight: '1.5' }}>The system will analyze current ratings (Self & Manager) across all departments and automatically suggest forced rankings based on the standard 20-70-10 distribution model.</div>

                        <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
                            <div style={{ flex: 1, padding: '16px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', textAlign: 'center' }}>
                                <div style={{ fontSize: '12px', fontWeight: 500, color: '#166534', marginBottom: '4px' }}>Top Performers (20%)</div>
                                <div style={{ fontSize: '24px', fontWeight: 500, color: '#15803d' }}>{topPerf} <span style={{ fontSize: '12px', fontWeight: 500 }}>Emp</span></div>
                            </div>
                            <div style={{ flex: 1, padding: '16px', background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '8px', textAlign: 'center' }}>
                                <div style={{ fontSize: '12px', fontWeight: 500, color: '#b45309', marginBottom: '4px' }}>Average (70%)</div>
                                <div style={{ fontSize: '24px', fontWeight: 500, color: '#92400e' }}>{avgPerf} <span style={{ fontSize: '12px', fontWeight: 500 }}>Emp</span></div>
                            </div>
                            <div style={{ flex: 1, padding: '16px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', textAlign: 'center' }}>
                                <div style={{ fontSize: '12px', fontWeight: 500, color: '#991b1b', marginBottom: '4px' }}>Bottom (10%)</div>
                                <div style={{ fontSize: '24px', fontWeight: 500, color: '#7f1d1d' }}>{bottomPerf} <span style={{ fontSize: '12px', fontWeight: 500 }}>Emp</span></div>
                            </div>
                        </div>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', fontWeight: 500, color: '#475569' }}>
                            <input type="checkbox" defaultChecked style={{ width: '16px', height: '16px' }} /> Auto-adjust increments based on this curve
                        </label>
                    </div>
                    <div style={{ padding: '16px 24px', background: '#f8fafc', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                        <button onClick={() => setAppraisalModal(null)} style={{ padding: '8px 16px', background: '#fff', border: '1px solid #cbd5e1', borderRadius: '8px', fontWeight: 500, color: '#475569', cursor: 'pointer' }}>Cancel</button>
                        <button onClick={() => { 
                            const tid = toast.loading('Calculating Curve Distribution...');
                            setTimeout(() => { toast.success('Bell Curve Generated Successfully!', { id: tid }); setAppraisalModal(null); }, 2000);
                        }} style={{ padding: '8px 24px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 500, cursor: 'pointer' }}>Generate Curve</button>
                    </div>
                </div>
            )}

            {/* PUBLISH LETTERS MODAL */}
            {appraisalModal.type === 'publish' && (
                <div style={{ width: '500px', background: '#fff', borderRadius: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)', animation: 'slideInRight 0.3s forwards' }}>
                    <div style={{ padding: '20px 24px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 500, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}><CheckCircle size={18} color="#16a34a"/> Publish Appraisal Letters</h2>
                        <button onClick={() => setAppraisalModal(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}><X size={20} /></button>
                    </div>
                    <div style={{ padding: '24px', flex: 1, overflowY: 'auto' }}>
                        <div style={{ padding: '16px', background: '#eff6ff', borderRadius: '8px', border: '1px solid #bfdbfe', marginBottom: '20px', color: '#2563eb', fontSize: '13px', fontWeight: 500 }}>
                            You are about to publish Increment & Promotion letters for <strong>{employees.filter(e => e.status === 'Active').length} employees</strong> who have completed the appraisal workflow.
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', fontWeight: 500, color: '#475569' }}>
                                <input type="checkbox" defaultChecked style={{ width: '16px', height: '16px' }} /> Send email notifications to employees
                            </label>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', fontWeight: 500, color: '#475569' }}>
                                <input type="checkbox" defaultChecked style={{ width: '16px', height: '16px' }} /> Update Salary Components in Payroll automatically
                            </label>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', fontWeight: 500, color: '#475569' }}>
                                <input type="checkbox" style={{ width: '16px', height: '16px' }} /> CC Reporting Managers
                            </label>
                        </div>
                    </div>
                    <div style={{ padding: '16px 24px', background: '#f8fafc', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                        <button onClick={() => setAppraisalModal(null)} style={{ padding: '8px 16px', background: '#fff', border: '1px solid #cbd5e1', borderRadius: '8px', fontWeight: 500, color: '#475569', cursor: 'pointer' }}>Cancel</button>
                        <button onClick={() => { 
                            const tid = toast.loading('Publishing letters & updating salaries in database...');
        fetch('/api/hr/appraisals/publish', {
        method: 'POST',
        headers: { 'Authorization': 'Bearer '+localStorage.getItem('token') }
        })
        .then(res => res.json())
        .then(data => {
        toast.success(data.msg || 'Letters published and salaries updated successfully!', { id: tid });
        setAppraisalModal(null);
        fetchAppraisals(); // refresh list
        })
        .catch(err => {
        toast.error('Failed to publish appraisals', { id: tid });
        });
                        }} style={{ padding: '8px 24px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}><CheckCircle size={16}/> Confirm Publish</button>
                    </div>
                </div>
            )}

            {/* VIEW FORM MODAL */}
            {appraisalModal?.type === 'view' && appraisalModal.data && (
                <div style={{ width: '600px', height: '100%', background: '#fff', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '-5px 0 25px rgba(0,0,0,0.2)', animation: 'slideInRight 0.3s forwards' }}>
                    <div style={{ padding: '20px 24px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 500, color: '#0f172a' }}>{appraisalModal.data.emp} - Appraisal Form</h2>
                            <div style={{ fontSize: '13px', color: '#64748b', fontWeight: 500, marginTop: '4px' }}>{appraisalModal.data.dept} | FY 2026-2027 Mid-Year</div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                            <span style={{ fontSize: '11px', fontWeight: 500, padding: '4px 10px', borderRadius: '12px', border: `1px solid ${appraisalModal.data.statusColor}40`, color: appraisalModal.data.statusColor }}>{appraisalModal.data.status}</span>
                            <button onClick={() => setAppraisalModal(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', display: 'flex' }}><X size={20} /></button>
                        </div>
                    </div>
                    <div style={{ padding: '24px', flex: 1, overflowY: 'auto' }}>
                        <div style={{ display: 'flex', gap: '24px', marginBottom: '24px' }}>
                            <div style={{ flex: 1, padding: '16px', background: '#fefce8', border: '1px solid #fef08a', borderRadius: '8px' }}>
                                <div style={{ fontSize: '12px', fontWeight: 500, color: '#a16207', marginBottom: '8px' }}>Self Rating</div>
                                <div style={{ fontSize: '32px', fontWeight: 500, color: '#854d0e', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    {appraisalModal.data.self} <Star size={24} fill="#eab308" color="#eab308"/>
                                </div>
                            </div>
                            <div style={{ flex: 1, padding: '16px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px' }}>
                                <div style={{ fontSize: '12px', fontWeight: 500, color: '#166534', marginBottom: '8px' }}>Manager Rating</div>
                                <div style={{ fontSize: '32px', fontWeight: 500, color: '#15803d', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    {appraisalModal.data.mgr} {appraisalModal.data.mgr !== '-' && <Star size={24} fill="#22c55e" color="#22c55e"/>}
                                </div>
                            </div>
                        </div>

                        <div style={{ marginBottom: '24px' }}>
                            <h3 style={{ fontSize: '14px', fontWeight: 500, color: '#0f172a', marginBottom: '12px', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>Self Appraisal Comments</h3>
                            <div style={{ fontSize: '13px', color: '#475569', lineHeight: '1.6', background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                                Completed all assigned Q1 and Q2 targets successfully. Led the migration project which resulted in 20% faster loading times. Looking forward to taking on more architectural responsibilities in the upcoming cycle.
                            </div>
                        </div>

                        <div style={{ marginBottom: '24px' }}>
                            <h3 style={{ fontSize: '14px', fontWeight: 500, color: '#0f172a', marginBottom: '12px', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>Manager Comments & Recommendation</h3>
                            <div style={{ fontSize: '13px', color: '#475569', lineHeight: '1.6', background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                                {appraisalModal.data.mgr !== '-' ? `Excellent performance throughout the half-year. Solid technical skills and good team collaboration. Recommended increment: ${appraisalModal.data.inc}.` : 'Manager review is pending.'}
                            </div>
                        </div>
                    </div>
                    <div style={{ padding: '16px 24px', background: '#f8fafc', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                        <button onClick={() => setAppraisalModal(null)} style={{ padding: '8px 24px', background: '#fff', border: '1px solid #cbd5e1', borderRadius: '8px', fontWeight: 500, color: '#475569', cursor: 'pointer' }}>Close</button>
                        {appraisalModal.data.status !== 'HR APPROVED' && appraisalModal.data.status !== 'PUBLISHED' && (
                            <button onClick={() => { 
                                axios.put('/api/hr/appraisals/' + appraisalModal.data.appraisal_id, { status: 'HR APPROVED' }, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
                                    .then(() => {
                                        toast.success('Appraisal Approved!');
                                        fetchAppraisals();
                                        setAppraisalModal(null);
                                    })
                                    .catch(e => toast.error('Error approving appraisal'));
                            }} style={{ padding: '8px 24px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 500, cursor: 'pointer' }}>Approve as HR</button>
                        )}
                    </div>
                </div>
            )}

        </div>
    );
}
