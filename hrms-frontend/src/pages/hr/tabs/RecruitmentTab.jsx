// "recruitment" tab of HRModule.
// Split out of HRModule.jsx so no single file grows too large. Behaviour is unchanged.
import { Calendar, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { Card, T } from '../shared';
import { useHRModule } from '../context';

export default function RecruitmentTab() {
    const {
        candidates,
        setCandidateModal,
        setShowJobPostModal,
    } = useHRModule();

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', animation: 'fadeIn 0.3s ease' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', padding: '16px 24px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
                <div>
                    <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 500, color: T.text }}>Active Requisitions</h2>
                    <div style={{ fontSize: '12px', color: T.textLight, marginTop: '4px' }}>4 Open Positions • 32 Total Candidates</div>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                    <button onClick={() => toast("Opening Archives...")} style={{ padding: '8px 16px', background: '#f1f5f9', color: T.text, border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: 500, cursor: 'pointer' }}>View Archives</button>
                    <button onClick={() => setShowJobPostModal(true)} style={{ padding: '8px 16px', background: T.primary, color: '#fff', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}><Plus size={16}/> New Job Post</button>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', overflowX: 'auto', paddingBottom: '12px' }}>
                {/* APPLIED COLUMN */}
                <div style={{ background: '#f8fafc', borderRadius: '12px', padding: '16px', minHeight: '500px', border: '1px solid #e2e8f0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <div style={{ fontSize: '13px', fontWeight: 500, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Applied</div>
                        <div style={{ background: '#e2e8f0', color: '#475569', fontSize: '11px', fontWeight: 500, padding: '2px 8px', borderRadius: '12px' }}>12</div>
                    </div>
                    {[
                        { name: 'Karan Sharma', role: 'Frontend Dev', exp: '2 Yrs', src: 'LinkedIn' },
                        { name: 'Neha Gupta', role: 'Sales Exec', exp: 'Fresh', src: 'Website' }
                    ].map((cand, i) => (
                        <Card key={i} style={{ padding: '12px', marginBottom: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 2px rgba(0,0,0,0.02)', cursor: 'grab' }}>
                            <div style={{ fontSize: '14px', fontWeight: 500, color: T.text, marginBottom: '4px' }}>{cand.name}</div>
                            <div style={{ fontSize: '11px', color: T.textMid, marginBottom: '12px' }}>{cand.role} • {cand.exp}</div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px dashed #cbd5e1', paddingTop: '8px' }}>
                                <span style={{ fontSize: '10px', color: T.textLight, fontWeight: 500 }}>Src: {cand.src}</span>
                                <button onClick={() => setCandidateModal({ name: 'Candidate', action: 'Review', stage: 'Applied' })} style={{ fontSize: '11px', background: '#f1f5f9', border: 'none', padding: '4px 8px', borderRadius: '4px', color: T.primary, fontWeight: 500, cursor: 'pointer' }}>Review</button>
                            </div>
                        </Card>
                    ))}
                </div>

                {/* SCREENING COLUMN */}
                <div style={{ background: '#fefce8', borderRadius: '12px', padding: '16px', minHeight: '500px', border: '1px solid #fef08a' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <div style={{ fontSize: '13px', fontWeight: 500, color: '#a16207', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Screening</div>
                        <div style={{ background: '#fef08a', color: '#a16207', fontSize: '11px', fontWeight: 500, padding: '2px 8px', borderRadius: '12px' }}>{candidates.filter(c => c.stage === 'Screening').length}</div>
                    </div>
                    {candidates.filter(c => c.stage === 'Screening').length === 0 ? (
                        <div style={{ padding: '20px', textAlign: 'center', color: '#94a3b8', fontSize: '12px' }}>No candidates yet</div>
                    ) : candidates.filter(c => c.stage === 'Screening').map((cand, i) => (
                        <Card key={i} style={{ padding: '12px', marginBottom: '12px', border: '1px solid #fde047', boxShadow: '0 1px 2px rgba(0,0,0,0.02)', cursor: 'grab' }}>
                            <div style={{ fontSize: '14px', fontWeight: 500, color: T.text, marginBottom: '4px' }}>{cand.name}</div>
                            <div style={{ fontSize: '11px', color: T.textMid, marginBottom: '12px' }}>{cand.role} • {cand.exp}</div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px dashed #fde047', paddingTop: '8px' }}>
                                <span style={{ fontSize: '10px', color: '#ca8a04', fontWeight: 500 }}>Test Sent</span>
                                <button onClick={() => setCandidateModal({ name: cand.name, action: 'Details', stage: 'Screening' })} style={{ fontSize: '11px', background: '#fef08a', border: 'none', padding: '4px 8px', borderRadius: '4px', color: '#854d0e', fontWeight: 500, cursor: 'pointer' }}>Details</button>
                            </div>
                        </Card>
                    ))}
                </div>

                {/* INTERVIEWING COLUMN */}
                <div style={{ background: '#eff6ff', borderRadius: '12px', padding: '16px', minHeight: '500px', border: '1px solid #bfdbfe' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <div style={{ fontSize: '13px', fontWeight: 500, color: '#1d4ed8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Interviewing</div>
                        <div style={{ background: '#bfdbfe', color: '#1d4ed8', fontSize: '11px', fontWeight: 500, padding: '2px 8px', borderRadius: '12px' }}>{candidates.filter(c => c.stage === 'Interviewing').length}</div>
                    </div>
                    {candidates.filter(c => c.stage === 'Interviewing').length === 0 ? (
                        <div style={{ padding: '20px', textAlign: 'center', color: '#94a3b8', fontSize: '12px' }}>No candidates yet</div>
                    ) : candidates.filter(c => c.stage === 'Interviewing').map((cand, i) => (
                        <Card key={i} style={{ padding: '12px', marginBottom: '12px', border: '1px solid #93c5fd', boxShadow: '0 1px 2px rgba(0,0,0,0.02)', cursor: 'grab' }}>
                            <div style={{ fontSize: '14px', fontWeight: 500, color: T.text, marginBottom: '4px' }}>{cand.name}</div>
                            <div style={{ fontSize: '11px', color: T.textMid, marginBottom: '12px' }}>{cand.role} • {cand.exp}</div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px dashed #93c5fd', paddingTop: '8px' }}>
                                <span style={{ fontSize: '10px', color: '#2563eb', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}><Calendar size={12}/> Today, 4 PM</span>
                                <button onClick={() => setCandidateModal({ name: cand.name, action: 'Interview', stage: 'Interviewing' })} style={{ fontSize: '11px', background: '#bfdbfe', border: 'none', padding: '4px 8px', borderRadius: '4px', color: '#1e40af', fontWeight: 500, cursor: 'pointer' }}>Join</button>
                            </div>
                        </Card>
                    ))}
                </div>

                {/* OFFERED / HIRED COLUMN */}
                <div style={{ background: '#f0fdf4', borderRadius: '12px', padding: '16px', minHeight: '500px', border: '1px solid #bbf7d0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <div style={{ fontSize: '13px', fontWeight: 500, color: '#15803d', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Offered</div>
                        <div style={{ background: '#bbf7d0', color: '#15803d', fontSize: '11px', fontWeight: 500, padding: '2px 8px', borderRadius: '12px' }}>{candidates.filter(c => c.stage === 'Offered').length}</div>
                    </div>
                    {candidates.filter(c => c.stage === 'Offered').length === 0 ? (
                        <div style={{ padding: '20px', textAlign: 'center', color: '#94a3b8', fontSize: '12px' }}>No candidates yet</div>
                    ) : candidates.filter(c => c.stage === 'Offered').map((cand, i) => (
                        <Card key={i} style={{ padding: '12px', marginBottom: '12px', border: '1px solid #86efac', boxShadow: '0 1px 2px rgba(0,0,0,0.02)', cursor: 'grab' }}>
                            <div style={{ fontSize: '14px', fontWeight: 500, color: T.text, marginBottom: '4px' }}>{cand.name}</div>
                            <div style={{ fontSize: '11px', color: T.textMid, marginBottom: '12px' }}>{cand.role} • {cand.exp}</div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px dashed #86efac', paddingTop: '8px' }}>
                                <span style={{ fontSize: '10px', color: '#16a34a', fontWeight: 500 }}>Accepted!</span>
                                <button onClick={() => setCandidateModal({ name: cand.name, action: 'Onboard', stage: 'Offered' })} style={{ fontSize: '11px', background: '#16a34a', border: 'none', padding: '4px 8px', borderRadius: '4px', color: '#fff', fontWeight: 500, cursor: 'pointer' }}>Onboard</button>
                            </div>
                        </Card>
                    ))}
                </div>
            </div>
        </div>
    );
}
