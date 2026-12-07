// CandidateModal of HRModule (shown while "candidateModal" is set).
// Split out of HRModule.jsx so no single file grows too large. Behaviour is unchanged.
import { X } from 'lucide-react';
import toast from 'react-hot-toast';
import { T } from '../shared';
import { useHRModule } from '../context';

export default function CandidateModal() {
    const {
        candidateModal,
        setCandidateModal,
    } = useHRModule();

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(4px)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'fadeIn 0.2s ease' }}>
            <div style={{ background: '#fff', borderRadius: '16px', width: '500px', maxWidth: '90%', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', overflow: 'hidden' }}>
                <div style={{ padding: '20px 24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 500, color: '#0f172a' }}>{candidateModal.action} - {candidateModal.name}</h3>
                    <button onClick={() => setCandidateModal(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}><X size={20}/></button>
                </div>
                <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                        <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', fontWeight: 500 }}>
                            {candidateModal.name.charAt(0)}
                        </div>
                        <div>
                            <div style={{ fontSize: '16px', fontWeight: 500, color: '#0f172a' }}>{candidateModal.name}</div>
                            <div style={{ fontSize: '12px', color: '#64748b' }}>Current Stage: <strong>{candidateModal.stage}</strong></div>
                        </div>
                    </div>

                    {candidateModal.action === 'Onboard' ? (
                        <div style={{ padding: '12px', background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: '8px', color: '#065f46', fontSize: '13px', fontWeight: 500 }}>
                            Candidate has accepted the offer. Initiating onboarding will create an Employee Master record and send a welcome email.
                        </div>
                    ) : (
                        <div>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: 500, color: '#64748b', marginBottom: '6px', textTransform: 'uppercase' }}>Feedback / Notes</label>
                            <textarea rows="4" placeholder="Enter interview notes or feedback..." style={{ width: '100%', padding: '10px 14px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px', outline: 'none', resize: 'vertical' }}></textarea>
                        </div>
                    )}
                </div>
                <div style={{ padding: '16px 24px', background: '#f8fafc', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                    <button onClick={() => setCandidateModal(null)} style={{ padding: '8px 16px', background: '#fff', border: '1px solid #cbd5e1', borderRadius: '8px', fontWeight: 500, color: '#475569', cursor: 'pointer' }}>Cancel</button>
                    <button onClick={() => { 
                        toast.success(candidateModal.action === 'Onboard' ? 'Employee Onboarded!' : 'Feedback Saved!');
                        setCandidateModal(null);
                    }} style={{ padding: '8px 24px', background: candidateModal.action === 'Onboard' ? '#16a34a' : T.primary, border: 'none', borderRadius: '8px', fontWeight: 500, color: '#fff', cursor: 'pointer' }}>
                        {candidateModal.action === 'Onboard' ? 'Confirm Onboarding' : 'Save & Continue'}
                    </button>
                </div>
            </div>
        </div>
    );
}
