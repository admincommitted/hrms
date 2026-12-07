// TaxDrawer of EmployeePortal (shown while "showTaxDrawer" is set).
// Split out of EmployeePortal.jsx so no single file grows too large. Behaviour is unchanged.
import { Download, FileText, X } from 'lucide-react';
import { useEmployeePortal } from '../context';

export default function TaxDrawer() {
    const {
        T,
        setShowTaxDrawer,
    } = useEmployeePortal();

    return (
        <><div onClick={() => setShowTaxDrawer(false)} style={{ position: 'fixed', top: '70px', left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.4)', zIndex: 9998, backdropFilter: 'blur(2px)' }} />
            <div style={{ position: 'fixed', top: '70px', right: 0, bottom: 0, width: '450px', background: '#fff', zIndex: 9999, boxShadow: '-4px 0 24px rgba(0,0,0,0.1)', display: 'flex', flexDirection: 'column', transition: 'transform 0.3s' }}>
                <div style={{ padding: '24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fdf2f8' }}>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '500', color: '#9d174d' }}>TDS & Investment Declaration</h3>
                        <div style={{ fontSize: '11px', color: '#db2777', marginTop: '4px', fontWeight: '500' }}>Financial Year 2026-27</div>
                    </div>
                    <button onClick={() => setShowTaxDrawer(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9d174d' }}><X size={20}/></button>
                </div>

                <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
                    <div style={{ background: '#fef9c3', border: '1px solid #fde047', borderRadius: '6px', padding: '12px', marginBottom: '24px', fontSize: '12px', color: '#854d0e', lineHeight: '1.4' }}>
                        <strong>Note:</strong> Upload valid proofs for all declared amounts. Invalid documents may result in higher TDS deduction.
                    </div>

                    <div style={{ padding: '12px', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '6px', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ flex: 1 }}>
                            <div style={{ fontSize: '12px', fontWeight: '500', color: '#2563eb', marginBottom: '2px' }}>Standard Form 12BB (Govt. Format)</div>
                            <div style={{ fontSize: '11px', color: '#1e40af' }}>Download the official Income Tax format, sign it, and upload with proofs.</div>
                        </div>
                        <button type="button" style={{ padding: '6px 12px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: '4px', fontSize: '11px', fontWeight: '500', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }} onClick={() => alert('Downloading Form 12BB (PDF)...')}>
                            <Download size={12}/> Form 12BB
                        </button>
                    </div>

                    <form onSubmit={(e) => { e.preventDefault(); alert('Declaration Submitted Successfully!'); setShowTaxDrawer(false); }}>
                        {/* Section 80C */}
                        <h4 style={{ fontSize: '13px', fontWeight: '500', color: '#0f172a', marginBottom: '12px', paddingBottom: '8px', borderBottom: '1px solid #e2e8f0' }}>Section 80C Investments (Max ₹1.5L)</h4>
                        <div style={{ marginBottom: '12px' }}>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#64748b', marginBottom: '6px' }}>LIC Premium / PPF / ELSS</label>
                            <input type="number" style={{...T.input, background: '#f8fafc'}} placeholder="Enter total amount" />
                        </div>
                        <div style={{ marginBottom: '24px' }}>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#64748b', marginBottom: '6px' }}>Tuition Fees (up to 2 children)</label>
                            <input type="number" style={{...T.input, background: '#f8fafc'}} placeholder="Enter total amount" />
                        </div>

                        {/* Section 80D */}
                        <h4 style={{ fontSize: '13px', fontWeight: '500', color: '#0f172a', marginBottom: '12px', paddingBottom: '8px', borderBottom: '1px solid #e2e8f0' }}>Section 80D (Health Insurance)</h4>
                        <div style={{ marginBottom: '24px' }}>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#64748b', marginBottom: '6px' }}>Medical Insurance Premium (Self & Family)</label>
                            <input type="number" style={{...T.input, background: '#f8fafc'}} placeholder="Enter premium paid" />
                        </div>

                        {/* HRA */}
                        <h4 style={{ fontSize: '13px', fontWeight: '500', color: '#0f172a', marginBottom: '12px', paddingBottom: '8px', borderBottom: '1px solid #e2e8f0' }}>House Rent Allowance (HRA)</h4>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#64748b', marginBottom: '6px' }}>Rent Paid (Per Month)</label>
                                <input type="number" style={{...T.input, background: '#f8fafc'}} placeholder="₹ 0" />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#64748b', marginBottom: '6px' }}>Landlord PAN (If &gt;1L/yr)</label>
                                <input type="text" style={{...T.input, background: '#f8fafc', textTransform: 'uppercase'}} placeholder="ABCDE1234F" />
                            </div>
                        </div>

                        {/* Previous Employment */}
                        <h4 style={{ fontSize: '13px', fontWeight: '500', color: '#0f172a', marginTop: '24px', marginBottom: '12px', paddingBottom: '8px', borderBottom: '1px solid #e2e8f0' }}>Previous Employer Income</h4>
                        <div style={{ marginBottom: '24px' }}>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#64748b', marginBottom: '6px' }}>Income after exemptions (before joining here)</label>
                            <input type="number" style={{...T.input, background: '#f8fafc'}} placeholder="₹ 0" />
                        </div>

                        {/* Attachments */}
                        <div style={{ background: '#f8fafc', border: '1px dashed #cbd5e1', borderRadius: '6px', padding: '16px', textAlign: 'center', marginBottom: '24px' }}>
                            <FileText size={24} color="#94a3b8" style={{ marginBottom: '8px', margin: '0 auto' }}/>
                            <div style={{ fontSize: '12px', fontWeight: '500', color: '#0f172a', marginBottom: '4px' }}>Upload Supporting Proofs</div>
                            <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '12px' }}>Upload all receipts in a single PDF or ZIP file.</div>
                            <input type="file" style={{ fontSize: '11px' }} />
                        </div>

                        <button type="submit" style={{...T.btnPrimary, width: '100%', justifyContent: 'center', padding: '12px'}}>Submit Declaration</button>
                    </form>
                </div>
            </div>
        </>
    );
}
