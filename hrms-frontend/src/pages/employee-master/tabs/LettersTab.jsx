// "letters" tab of EmployeeMaster.
// Split out of EmployeeMaster.jsx so no single file grows too large. Behaviour is unchanged.
import { Download, FileText, History, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import { useEmployeeMaster } from '../context';

export default function LettersTab() {
    return (
        <div style={{ display: 'flex', gap: '20px', animation: 'fadeIn 0.3s ease' }}>
            {/* Issue Letter Form */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ background: '#fff', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px', paddingBottom: '16px', borderBottom: '1px solid #f1f5f9' }}>
                        <div style={{ padding: '8px', background: '#fee2e2', borderRadius: '8px', color: '#ef4444' }}>
                            <FileText size={20} />
                        </div>
                        <div>
                            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '500', color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Issue Formal Letter</h3>
                            <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase' }}>Generate & Email Document</div>
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Letter Type</label>
                            <select style={{ width: '100%', padding: '12px 16px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '13px', outline: 'none', fontWeight: '500', color: '#0f172a' }}>
                                <option>Warning Letter</option>
                                <option>Show Cause Notice</option>
                                <option>Appreciation Letter</option>
                                <option>Transfer Letter</option>
                                <option>Deputation Letter</option>
                                <option>Offer/Appointment Letter</option>
                            </select>
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Subject / Reason</label>
                            <input type="text" placeholder="e.g., Warning for frequent unauthorized absence" style={{ width: '100%', padding: '12px 16px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '13px', outline: 'none', fontWeight: '500', color: '#0f172a', boxSizing: 'border-box' }} />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Additional Remarks / Details</label>
                            <textarea rows="3" placeholder="Enter details to be included in the letter body..." style={{ width: '100%', padding: '12px 16px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '13px', outline: 'none', fontWeight: '500', color: '#0f172a', boxSizing: 'border-box', resize: 'none', fontFamily: 'inherit' }}></textarea>
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#475569', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Manual Upload (Signed & Stamped Copy)</label>
                            <div style={{ position: 'relative', width: '100%', padding: '16px', background: '#f8fafc', border: '1px dashed #cbd5e1', borderRadius: '8px', textAlign: 'center', cursor: 'pointer', transition: 'all 0.2s' }} onMouseOver={e => e.currentTarget.style.borderColor = '#3b82f6'} onMouseOut={e => e.currentTarget.style.borderColor = '#cbd5e1'}>
                                <input type="file" onChange={(e) => { if(e.target.files[0]) { toast.success(e.target.files[0].name + " selected for upload"); e.currentTarget.nextElementSibling.children[1].innerText = e.target.files[0].name; e.currentTarget.nextElementSibling.children[0].style.background = '#dcfce7'; e.currentTarget.nextElementSibling.children[0].style.color = '#16a34a'; } }} accept=".pdf,.jpg,.jpeg,.png" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }} />
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                                    <div style={{ padding: '8px', background: '#eff6ff', color: '#2563eb', borderRadius: '50%', transition: 'all 0.2s' }}><Download size={16} style={{ transform: 'rotate(180deg)' }}/></div>
                                    <div style={{ fontSize: '13px', fontWeight: '500', color: '#0f172a' }}>Click to Browse or Drag & Drop File</div>
                                    <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '500' }}>Supports PDF, JPG, PNG up to 5MB</div>
                                </div>
                            </div>
                        </div>
                        <div style={{ marginTop: '8px' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: '500', color: '#334155', cursor: 'pointer', marginBottom: '16px' }}>
                                <input type="checkbox" defaultChecked style={{ width: '16px', height: '16px', accentColor: '#2563eb' }} />
                                Email a copy to employee's registered email
                            </label>
                        </div>
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <button onClick={() => { const tid = toast.loading('Uploading document & dispatching email...'); setTimeout(() => toast.success('Document issued & emailed to employee successfully!', { id: tid }), 2500); }} style={{ flex: 1, padding: '12px', background: '#0f172a', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '500', textTransform: 'uppercase', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', transition: 'all 0.2s' }} onMouseOver={e => e.currentTarget.style.background = '#1e293b'} onMouseOut={e => e.currentTarget.style.background = '#0f172a'}>
                                <Send size={16}/> Submit & Issue Document
                            </button>
                            <button onClick={() => toast('Previewing document...', { icon: '👁️' })} style={{ padding: '12px 24px', background: '#fff', color: '#0f172a', border: '1px solid #cbd5e1', borderRadius: '8px', fontWeight: '500', textTransform: 'uppercase', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                                <FileText size={16}/> Preview
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Issued Letters History */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ background: '#fff', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', height: '100%' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px', paddingBottom: '16px', borderBottom: '1px solid #f1f5f9' }}>
                        <div style={{ padding: '8px', background: '#f0fdf4', borderRadius: '8px', color: '#16a34a' }}>
                            <History size={20} />
                        </div>
                        <div>
                            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '500', color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Issued Documents</h3>
                            <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase' }}>Document issuance history</div>
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        {[
                            { title: 'Warning Letter', desc: 'Frequent unauthorized absence', date: '24 Sep 2026', color: '#dc2626', bg: '#fef2f2' },
                            { title: 'Increment Letter', desc: 'Annual Appraisal (FY 25-26)', date: '01 Apr 2026', color: '#16a34a', bg: '#dcfce7' },
                            { title: 'Offer Letter', desc: 'Initial Appointment', date: '15 Apr 2022', color: '#2563eb', bg: '#eff6ff' }
                        ].map((doc, idx) => (
                            <div key={idx} style={{ padding: '16px', border: '1px solid #e2e8f0', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: doc.bg, color: doc.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <FileText size={20} />
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '14px', fontWeight: '500', color: '#0f172a' }}>{doc.title}</div>
                                        <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '500', marginTop: '2px' }}>{doc.desc}</div>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px' }}>
                                    <div style={{ fontSize: '11px', fontWeight: '500', color: '#94a3b8', textTransform: 'uppercase' }}>{doc.date}</div>
                                    <button style={{ background: 'none', border: 'none', color: '#3b82f6', fontSize: '12px', fontWeight: '500', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <Download size={12}/> PDF
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
