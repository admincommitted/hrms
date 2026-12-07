// "tds" tab of EmployeeMaster.
// Split out of EmployeeMaster.jsx so no single file grows too large. Behaviour is unchanged.
import { FileText, ShieldCheck } from 'lucide-react';
import { useEmployeeMaster } from '../context';

export default function TdsTab() {
    const {
        tdsData,
    } = useEmployeeMaster();

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', animation: 'fadeIn 0.3s ease' }}>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', paddingBottom: '8px', borderBottom: '1px solid #e2e8f0' }}>
                <div>
                    <h3 style={{ margin: '0 0 4px 0', fontSize: '18px', fontWeight: '500', color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.5px' }}>TDS & Investment Declarations</h3>
                    <p style={{ margin: 0, fontSize: '11px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Financial Year 2026-27 Declarations submitted by employee</p>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <button style={{ padding: '6px 16px', background: '#eff6ff', color: '#1d4ed8', border: '1px solid #c7d2fe', borderRadius: '6px', fontSize: '11px', fontWeight: '500', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }} onClick={() => alert('Opening attached proofs...')}>
                        <FileText size={14} /> View Attached Proofs
                    </button>
                    <button style={{ padding: '6px 16px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '11px', fontWeight: '500', cursor: 'pointer' }} onClick={() => alert('Declarations approved successfully!')}>
                        Approve Declarations
                    </button>
                </div>
            </div>

            {/* Summary Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
                <div style={{ background: '#fff', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase' }}>Section 80C Total</div>
                    <div style={{ fontSize: '20px', fontWeight: '500', color: '#0f172a', marginTop: '4px' }}>₹ {tdsData?.sec_80c || 0}</div>
                </div>
                <div style={{ background: '#fff', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase' }}>Section 80D (Health)</div>
                    <div style={{ fontSize: '20px', fontWeight: '500', color: '#0f172a', marginTop: '4px' }}>₹ {tdsData?.sec_80d || 0}</div>
                </div>
                <div style={{ background: '#fff', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase' }}>Declared Rent (HRA)</div>
                    <div style={{ fontSize: '20px', fontWeight: '500', color: '#0f172a', marginTop: '4px' }}>₹ {tdsData?.hra_rent || 0} <span style={{fontSize:'12px', fontWeight:'500', color:'#64748b'}}>/ mo</span></div>
                </div>
                <div style={{ background: '#fef3c7', padding: '16px', borderRadius: '8px', border: '1px solid #fde68a' }}>
                    <div style={{ fontSize: '11px', color: '#92400e', fontWeight: '500', textTransform: 'uppercase' }}>Status</div>
                    <div style={{ fontSize: '20px', fontWeight: '500', color: '#b45309', marginTop: '4px' }}>{tdsData?.status || 'No Data'}</div>
                </div>
            </div>

            {/* Detailed Grid */}
            <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '24px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>

                    <div>
                        <h4 style={{ fontSize: '13px', fontWeight: '500', color: '#334155', marginBottom: '16px', paddingBottom: '8px', borderBottom: '2px solid #f1f5f9' }}>80C & 80D Investments</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '12px', color: '#64748b', fontWeight: '500' }}>LIC Premium / PPF / ELSS (80C)</span>
                                <span style={{ fontSize: '13px', color: '#0f172a', fontWeight: '500' }}>₹ {tdsData?.sec_80c || 0}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '12px', color: '#64748b', fontWeight: '500' }}>Medical Insurance (80D)</span>
                                <span style={{ fontSize: '13px', color: '#0f172a', fontWeight: '500' }}>₹ {tdsData?.sec_80d || 0}</span>
                            </div>
                        </div>
                    </div>

                    <div>
                        <h4 style={{ fontSize: '13px', fontWeight: '500', color: '#334155', marginBottom: '16px', paddingBottom: '8px', borderBottom: '2px solid #f1f5f9' }}>HRA & Previous Employer</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '12px', color: '#64748b', fontWeight: '500' }}>Rent Paid (Per Month)</span>
                                <span style={{ fontSize: '13px', color: '#0f172a', fontWeight: '500' }}>₹ {tdsData?.hra_rent || 0}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '12px', color: '#64748b', fontWeight: '500' }}>Landlord PAN</span>
                                <span style={{ fontSize: '13px', color: '#0f172a', fontWeight: '500' }}>{tdsData?.landlord_pan || 'N/A'}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '12px', color: '#64748b', fontWeight: '500' }}>Previous Employer Income</span>
                                <span style={{ fontSize: '13px', color: '#0f172a', fontWeight: '500' }}>₹ {tdsData?.prev_income || 0}</span>
                            </div>
                        </div>
                    </div>

                </div>
                <div style={{ marginTop: '24px', padding: '16px', background: '#f8fafc', borderRadius: '8px', border: '1px dashed #cbd5e1', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <div style={{ fontSize: '12px', fontWeight: '500', color: '#334155', marginBottom: '4px' }}>Form 12BB Status</div>
                        <div style={{ fontSize: '11px', color: '#64748b' }}>Employee has uploaded the signed Govt. Form 12BB along with proofs. Ready for verification.</div>
                    </div>
                    <ShieldCheck size={24} color="#10b981" />
                </div>
            </div>

        </div>
    );
}
