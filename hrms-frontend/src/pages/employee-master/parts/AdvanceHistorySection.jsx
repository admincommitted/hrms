// AdvanceHistorySection of EmployeeMaster (shown while "showAdvanceHistory" is set).
// Split out of EmployeeMaster.jsx so no single file grows too large. Behaviour is unchanged.
import { History, X } from 'lucide-react';
import { useEmployeeMaster } from '../context';

export default function AdvanceHistorySection() {
    const {
        setShowAdvanceHistory,
    } = useEmployeeMaster();

    return (
        <div style={{ position: 'fixed', top: '64px', left: 0, width: '100vw', height: 'calc(100vh - 64px)', zIndex: 99999999, display: 'flex', justifyContent: 'flex-end' }}>
            <div onClick={() => setShowAdvanceHistory(false)} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(2px)', animation: 'fadeIn 0.3s ease' }}></div>

            <div style={{ position: 'relative', width: '400px', height: '100%', background: '#fff', boxShadow: '-10px 0 30px rgba(0,0,0,0.1)', display: 'flex', flexDirection: 'column', animation: 'slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1)' }}>

                <div style={{ padding: '24px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '32px', height: '32px', background: '#dcfce7', borderRadius: '8px', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><History size={16}/></div>
                        <div>
                            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '500', color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Recovery History</h3>
                            <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase' }}>Medical Emergency - &#8377; 50,000</div>
                        </div>
                    </div>
                    <button onClick={() => setShowAdvanceHistory(false)} style={{ width: '28px', height: '28px', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}><X size={14}/></button>
                </div>

                <div style={{ flex: 1, padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>

                    <div style={{ padding: '16px', border: '1px solid #e2e8f0', borderRadius: '12px', background: '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <div style={{ fontSize: '12px', fontWeight: '500', color: '#0f172a' }}>OCTOBER 2023</div>
                            <div style={{ fontSize: '10px', color: '#64748b', fontWeight: '500', marginTop: '4px', textTransform: 'uppercase' }}>Deducted automatically</div>
                        </div>
                        <div style={{ fontSize: '14px', fontWeight: '500', color: '#16a34a' }}>+ &#8377; 5,000</div>
                    </div>
                    <div style={{ padding: '16px', border: '1px solid #e2e8f0', borderRadius: '12px', background: '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <div style={{ fontSize: '12px', fontWeight: '500', color: '#0f172a' }}>SEPTEMBER 2023</div>
                            <div style={{ fontSize: '10px', color: '#64748b', fontWeight: '500', marginTop: '4px', textTransform: 'uppercase' }}>Deducted automatically</div>
                        </div>
                        <div style={{ fontSize: '14px', fontWeight: '500', color: '#16a34a' }}>+ &#8377; 5,000</div>
                    </div>
                    <div style={{ padding: '16px', border: '1px solid #e2e8f0', borderRadius: '12px', background: '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <div style={{ fontSize: '12px', fontWeight: '500', color: '#0f172a' }}>AUGUST 2023</div>
                            <div style={{ fontSize: '10px', color: '#64748b', fontWeight: '500', marginTop: '4px', textTransform: 'uppercase' }}>Deducted automatically</div>
                        </div>
                        <div style={{ fontSize: '14px', fontWeight: '500', color: '#16a34a' }}>+ &#8377; 5,000</div>
                    </div>

                    <div style={{ marginTop: '16px', padding: '16px', background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ fontSize: '12px', fontWeight: '500', color: '#065f46', textTransform: 'uppercase' }}>Total Recovered</div>
                        <div style={{ fontSize: '16px', fontWeight: '500', color: '#059669' }}>&#8377; 15,000</div>
                    </div>
                </div>
            </div>
        </div>
    );
}
