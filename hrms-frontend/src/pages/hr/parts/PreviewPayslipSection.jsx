// PreviewPayslipSection of HRModule (shown while "previewPayslip" is set).
// Split out of HRModule.jsx so no single file grows too large. Behaviour is unchanged.
import { Download, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { T } from '../shared';
import { useHRModule } from '../context';

export default function PreviewPayslipSection() {
    const {
        previewPayslip,
        setPreviewPayslip,
    } = useHRModule();

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(4px)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'fadeIn 0.2s ease' }}>
            <div style={{ background: '#fff', borderRadius: '16px', width: '600px', maxWidth: '90%', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', overflow: 'hidden', display: 'flex', flexDirection: 'column', maxHeight: '90vh' }}>
                <div style={{ padding: '20px 24px', borderBottom: '1px dashed #cbd5e1', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc' }}>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 500, color: '#0f172a' }}>PAYSLIP</h3>
                        <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>September 2026</div>
                    </div>
                    <button onClick={() => setPreviewPayslip(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}><X size={24}/></button>
                </div>
                <div style={{ padding: '24px', overflowY: 'auto' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
                        <div>
                            <div style={{ fontSize: '16px', fontWeight: 500 }}>{previewPayslip.name}</div>
                            <div style={{ fontSize: '12px', color: '#475569' }}>{previewPayslip.role} | {previewPayslip.dept}</div>
                            <div style={{ fontSize: '12px', color: '#475569' }}>Emp ID: {previewPayslip.id}</div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <div style={{ fontSize: '12px', color: '#475569' }}>Paid Days: <strong>{previewPayslip.paid}</strong></div>
                            <div style={{ fontSize: '12px', color: '#475569' }}>Leaves: <strong>{previewPayslip.leave}</strong></div>
                            <div style={{ fontSize: '12px', color: '#475569' }}>LWP: <strong>{previewPayslip.abs}</strong></div>
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
                        <div>
                            <div style={{ fontSize: '11px', fontWeight: 500, color: '#64748b', borderBottom: '1px solid #e2e8f0', paddingBottom: '6px', marginBottom: '8px' }}>EARNINGS</div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}><span>Basic</span><span>₹{previewPayslip.basic}</span></div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}><span>HRA</span><span>₹{previewPayslip.hra}</span></div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}><span>Conveyance</span><span>₹{previewPayslip.conv}</span></div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}><span>Special Allowance</span><span>₹{previewPayslip.spl}</span></div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: 500, color: '#16a34a', marginTop: '12px', borderTop: '1px dashed #e2e8f0', paddingTop: '8px' }}><span>Gross Earnings</span><span>₹{previewPayslip.earn}</span></div>
                        </div>
                        <div>
                            <div style={{ fontSize: '11px', fontWeight: 500, color: '#64748b', borderBottom: '1px solid #e2e8f0', paddingBottom: '6px', marginBottom: '8px' }}>DEDUCTIONS</div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}><span>PF</span><span>₹{previewPayslip.pf}</span></div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}><span>ESI</span><span>₹{previewPayslip.esi}</span></div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}><span>Prof. Tax</span><span>₹{previewPayslip.pt}</span></div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}><span>TDS</span><span>₹{previewPayslip.tds}</span></div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: 500, color: '#dc2626', marginTop: '12px', borderTop: '1px dashed #e2e8f0', paddingTop: '8px' }}><span>Total Deductions</span><span>₹{previewPayslip.ded}</span></div>
                        </div>
                    </div>

                    <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', padding: '16px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '16px', fontWeight: 500, color: '#166534' }}>NET PAYABLE</span>
                        <span style={{ fontSize: '24px', fontWeight: 500, color: '#166534' }}>₹{previewPayslip.net}</span>
                    </div>
                </div>
                <div style={{ padding: '16px 24px', background: '#f8fafc', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                    <button onClick={() => setPreviewPayslip(null)} style={{ padding: '8px 16px', background: '#fff', border: '1px solid #cbd5e1', borderRadius: '8px', fontWeight: 500, color: '#475569', cursor: 'pointer' }}>Close</button>
                    <button onClick={() => { toast.success('Payslip downloaded!'); setPreviewPayslip(null); }} style={{ padding: '8px 24px', background: T.primary, border: 'none', borderRadius: '8px', fontWeight: 500, color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Download size={16}/> Download PDF
                    </button>
                </div>
            </div>
        </div>
    );
}
