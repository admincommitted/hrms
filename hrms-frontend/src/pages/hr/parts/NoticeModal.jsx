// NoticeModal of HRModule (shown while "showNoticeModal" is set).
// Split out of HRModule.jsx so no single file grows too large. Behaviour is unchanged.
import { Megaphone, X } from 'lucide-react';
import { useHRModule } from '../context';

export default function NoticeModal() {
    const {
        handlePublishNotice,
        noticeForm,
        setNoticeForm,
        setShowNoticeModal,
    } = useHRModule();

    return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'stretch', justifyContent: 'flex-end', background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(4px)', animation: 'fadeIn 0.2s ease', padding: 0 }}>
            <div style={{ width: '100%', maxWidth: '480px', background: '#fff', borderRadius: 0, boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', overflow: 'hidden', animation: 'slideInRight 0.3s ease', display: 'flex', flexDirection: 'column', height: '100%' }}>
                <div style={{ padding: '20px 24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ background: '#eff6ff', padding: '8px', borderRadius: '8px', color: '#2563eb' }}><Megaphone size={18} /></div>
                        <div>
                            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 500, color: '#0f172a' }}>Circulate Notice</h3>
                            <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 500, marginTop: '2px' }}>Publish announcements to the notice board</div>
                        </div>
                    </div>
                    <button onClick={() => setShowNoticeModal(false)} style={{ background: '#f1f5f9', border: 'none', cursor: 'pointer', color: '#64748b', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><X size={18}/></button>
                </div>

                <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px', flex: 1, overflowY: 'auto' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}><div>
                          <label style={{ display: 'block', fontSize: '11px', fontWeight: 500, color: '#475569', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Category</label>
                          <select value={noticeForm.category} onChange={e => setNoticeForm({...noticeForm, category: e.target.value})} style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '10px', fontSize: '14px', fontWeight: 500, outline: 'none', color: '#0f172a', background: '#f8fafc', boxSizing: 'border-box' }}>
                              <option>General Announcement</option>
                              <option>HR Notice</option>
                              <option>Appreciation / Award</option>
                              <option>Urgent Alert</option>
                          </select>
                      </div>
                      <div>
                          <label style={{ display: 'block', fontSize: '11px', fontWeight: 500, color: '#475569', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Valid Until (Expiry)</label>
                          <input type="date" value={noticeForm.valid_to} onChange={e => setNoticeForm({...noticeForm, valid_to: e.target.value})} style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '10px', fontSize: '14px', fontWeight: 500, outline: 'none', color: '#0f172a', background: '#f8fafc', boxSizing: 'border-box' }} />
                      </div>
                  </div>

                  <div>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: 500, color: '#475569', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Notice Title</label>
                      <input type="text" value={noticeForm.title} onChange={e => setNoticeForm({...noticeForm, title: e.target.value})} placeholder="e.g., Festival Holiday - 2nd Oct" style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '10px', fontSize: '14px', fontWeight: 500, outline: 'none', color: '#0f172a', boxSizing: 'border-box' }} />
                  </div>

                  <div>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: 500, color: '#475569', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Description / Message</label>
                      <textarea rows="3" value={noticeForm.body} onChange={e => setNoticeForm({...noticeForm, body: e.target.value})} placeholder="Write the details here..." style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '10px', fontSize: '14px', fontWeight: 500, outline: 'none', color: '#0f172a', resize: 'none', boxSizing: 'border-box', fontFamily: 'inherit' }}></textarea>
                  </div>

                  <div>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: 500, color: '#475569', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Notify Audience</label>
                      <div style={{ display: 'flex', gap: '12px' }}>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 500, cursor: 'pointer' }}>
                              <input type="checkbox" defaultChecked style={{ width: '16px', height: '16px', accentColor: '#2563eb' }} /> Notice Board
                          </label>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 500, cursor: 'pointer' }}>
                              <input type="checkbox" defaultChecked style={{ width: '16px', height: '16px', accentColor: '#2563eb' }} /> Email Alert
                          </label>
                      </div>
                  </div>
              </div>

              <div style={{ padding: '20px 24px', borderTop: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                  <button onClick={() => setShowNoticeModal(false)} style={{ padding: '12px 24px', background: '#fff', border: '1px solid #cbd5e1', borderRadius: '10px', fontWeight: 500, color: '#475569', cursor: 'pointer' }}>Cancel</button>
                  <button onClick={handlePublishNotice} style={{ padding: '12px 24px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '10px', fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 12px rgba(37,99,235,0.3)' }}>
                      <Megaphone size={16}/> Publish Notice
                  </button>
                </div>
            </div>
        </div>
    );
}
