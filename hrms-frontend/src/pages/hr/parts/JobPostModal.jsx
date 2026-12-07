// JobPostModal of HRModule (shown while "showJobPostModal" is set).
// Split out of HRModule.jsx so no single file grows too large. Behaviour is unchanged.
import { X } from 'lucide-react';
import toast from 'react-hot-toast';
import { T } from '../shared';
import { useHRModule } from '../context';

export default function JobPostModal() {
    const {
        setShowJobPostModal,
    } = useHRModule();

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(4px)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'fadeIn 0.2s ease' }}>
            <div style={{ background: '#fff', borderRadius: '16px', width: '500px', maxWidth: '90%', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', overflow: 'hidden' }}>
                <div style={{ padding: '20px 24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 500, color: '#0f172a' }}>Create Job Post</h3>
                    <button onClick={() => setShowJobPostModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}><X size={20}/></button>
                </div>
                <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: 500, color: '#64748b', marginBottom: '6px', textTransform: 'uppercase' }}>Job Title</label>
                        <input type="text" placeholder="e.g. Senior Frontend Developer" style={{ width: '100%', padding: '10px 14px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px', outline: 'none' }} />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: 500, color: '#64748b', marginBottom: '6px', textTransform: 'uppercase' }}>Department</label>
                            <select style={{ width: '100%', padding: '10px 14px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px', outline: 'none' }}>
                                <option>Engineering</option><option>Sales</option><option>HR</option>
                            </select>
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: 500, color: '#64748b', marginBottom: '6px', textTransform: 'uppercase' }}>Location</label>
                            <select style={{ width: '100%', padding: '10px 14px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px', outline: 'none' }}>
                                <option>Remote</option><option>Mumbai</option><option>Delhi</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: 500, color: '#64748b', marginBottom: '6px', textTransform: 'uppercase' }}>Job Description</label>
                        <textarea rows="4" placeholder="Brief description of the role..." style={{ width: '100%', padding: '10px 14px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px', outline: 'none', resize: 'vertical' }}></textarea>
                    </div>
                </div>
                <div style={{ padding: '16px 24px', background: '#f8fafc', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                    <button onClick={() => setShowJobPostModal(false)} style={{ padding: '8px 16px', background: '#fff', border: '1px solid #cbd5e1', borderRadius: '8px', fontWeight: 500, color: '#475569', cursor: 'pointer' }}>Cancel</button>
                    <button onClick={() => { setShowJobPostModal(false); toast.success('Job Post Published!'); }} style={{ padding: '8px 24px', background: T.primary, border: 'none', borderRadius: '8px', fontWeight: 500, color: '#fff', cursor: 'pointer' }}>Publish Job</button>
                </div>
            </div>
        </div>
    );
}
