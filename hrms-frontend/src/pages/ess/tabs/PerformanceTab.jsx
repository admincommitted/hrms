// "performance" tab of EmployeePortal.
// Split out of EmployeePortal.jsx so no single file grows too large. Behaviour is unchanged.
import { TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';
import { useEmployeePortal } from '../context';

export default function PerformanceTab() {
    const {
        T,
    } = useEmployeePortal();

    return (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px', animation: 'fadeIn 0.3s ease' }}>
            <div style={{ ...T.card, background: 'linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%)', border: '1px solid #bfdbfe' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: '500', color: '#1e40af', display: 'flex', alignItems: 'center', gap: '8px' }}><TrendingUp size={20}/> FY 2026-2027 Mid-Year Appraisal</h3>
                        <div style={{ fontSize: '12px', color: '#475569', fontWeight: '500' }}>Cycle closes on 31st Oct 2026. Please complete your self-rating form.</div>
                    </div>
                    <div>
                        <span style={{ background: '#fef08a', color: '#a16207', padding: '6px 12px', borderRadius: '20px', fontSize: '11px', fontWeight: '500' }}>Action Required</span>
                    </div>
                </div>
            </div>

            <div style={T.card}>
                <h3 style={{ ...T.header, marginBottom: '24px' }}>Self Assessment Form</h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    {/* KRA 1 */}
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                            <div style={{ fontSize: '13px', fontWeight: '500', color: T.text }}>1. Core Deliverables & Targets</div>
                            <div style={{ fontSize: '12px', color: T.primary, fontWeight: '500' }}>Weightage: 40%</div>
                        </div>
                        <div style={{ fontSize: '11px', color: T.textLight, marginBottom: '12px' }}>Did you meet your quarterly sales/project targets as defined in your KRAs?</div>
                        <textarea style={{ ...T.input, minHeight: '60px' }} placeholder="Detail your achievements here..."></textarea>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '12px' }}>
                            <label style={{ fontSize: '12px', fontWeight: '500', color: T.textMid }}>Self Rating (Out of 5):</label>
                            <input type="number" min="1" max="5" step="0.5" style={{ ...T.input, width: '80px', marginBottom: 0, padding: '6px 10px' }} />
                        </div>
                    </div>

                    <hr style={{ border: 'none', borderTop: `1px dashed ${T.border}` }} />

                    {/* KRA 2 */}
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                            <div style={{ fontSize: '13px', fontWeight: '500', color: T.text }}>2. Teamwork & Collaboration</div>
                            <div style={{ fontSize: '12px', color: T.primary, fontWeight: '500' }}>Weightage: 30%</div>
                        </div>
                        <div style={{ fontSize: '11px', color: T.textLight, marginBottom: '12px' }}>How well did you collaborate with cross-functional teams?</div>
                        <textarea style={{ ...T.input, minHeight: '60px' }} placeholder="Provide examples of collaboration..."></textarea>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '12px' }}>
                            <label style={{ fontSize: '12px', fontWeight: '500', color: T.textMid }}>Self Rating (Out of 5):</label>
                            <input type="number" min="1" max="5" step="0.5" style={{ ...T.input, width: '80px', marginBottom: 0, padding: '6px 10px' }} />
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px' }}>
                        <button onClick={() => toast.success('Draft saved successfully!')} style={{ ...T.btnPrimary, background: '#fff', color: T.textMid, border: `1px solid ${T.border}` }}>Save Draft</button>
                        <button onClick={() => toast.success('Self-appraisal submitted to Manager!')} style={T.btnPrimary}>Submit to Manager</button>
                    </div>
                </div>
            </div>
        </div>
    );
}
