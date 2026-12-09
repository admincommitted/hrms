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
        <div className="tw:fixed tw:inset-0 tw:z-[9999] tw:flex tw:items-stretch tw:justify-end tw:bg-[rgba(15,23,42,0.6)] tw:[backdrop-filter:blur(4px)] tw:[animation:fadeIn_0.2s_ease] tw:p-0">
            <div className="tw:w-full tw:max-w-[480px] tw:bg-[#fff] tw:rounded-none tw:[box-shadow:0_25px_50px_-12px_rgba(0,0,0,0.25)] tw:overflow-hidden tw:[animation:slideInRight_0.3s_ease] tw:flex tw:flex-col tw:h-full">
                <div className="tw:py-[20px] tw:px-[24px] tw:[border-bottom:1px_solid_#e2e8f0] tw:flex tw:justify-between tw:items-center tw:bg-[#f8fafc]">
                    <div className="tw:flex tw:items-center tw:gap-[10px]">
                        <div className="tw:bg-[#eff6ff] tw:p-[8px] tw:rounded-[8px] tw:text-[#2563eb]"><Megaphone size={18} /></div>
                        <div>
                            <h3 className="tw:m-0 tw:text-[16px] tw:font-medium tw:text-[#0f172a]">Circulate Notice</h3>
                            <div className="tw:text-[12px] tw:text-[#64748b] tw:font-medium tw:mt-[2px]">Publish announcements to the notice board</div>
                        </div>
                    </div>
                    <button onClick={() => setShowNoticeModal(false)} className="tw:bg-[#f1f5f9] tw:[border:none] tw:cursor-pointer tw:text-[#64748b] tw:w-[32px] tw:h-[32px] tw:rounded-[50%] tw:flex tw:items-center tw:justify-center"><X size={18}/></button>
                </div>

                <div className="tw:p-[24px] tw:flex tw:flex-col tw:gap-[20px] tw:flex-1 tw:overflow-y-auto">
                    <div className="tw:grid tw:grid-cols-[1fr_1fr] tw:gap-[16px]"><div>
                          <label className="tw:block tw:tracking-[0.5px]">Category</label>
                          <select value={noticeForm.category} onChange={e => setNoticeForm({...noticeForm, category: e.target.value})} className="tw:w-full tw:py-[12px] tw:px-[16px] tw:rounded-[10px] tw:text-[14px] tw:font-medium tw:[outline:none] tw:text-[#0f172a] tw:bg-[#f8fafc] tw:box-border" style={{ border: '2px solid #e2e8f0' }}>
                              <option>General Announcement</option>
                              <option>HR Notice</option>
                              <option>Appreciation / Award</option>
                              <option>Urgent Alert</option>
                          </select>
                      </div>
                      <div>
                          <label className="tw:block tw:tracking-[0.5px]">Valid Until (Expiry)</label>
                          <input type="date" value={noticeForm.valid_to} onChange={e => setNoticeForm({...noticeForm, valid_to: e.target.value})} className="tw:w-full tw:py-[12px] tw:px-[16px] tw:rounded-[10px] tw:text-[14px] tw:font-medium tw:[outline:none] tw:text-[#0f172a] tw:bg-[#f8fafc] tw:box-border" style={{ border: '2px solid #e2e8f0' }} />
                      </div>
                  </div>

                  <div>
                      <label className="tw:block tw:tracking-[0.5px]">Notice Title</label>
                      <input type="text" value={noticeForm.title} onChange={e => setNoticeForm({...noticeForm, title: e.target.value})} placeholder="e.g., Festival Holiday - 2nd Oct" className="tw:w-full tw:py-[12px] tw:px-[16px] tw:rounded-[10px] tw:text-[14px] tw:font-medium tw:[outline:none] tw:text-[#0f172a] tw:box-border" style={{ border: '2px solid #e2e8f0' }} />
                  </div>

                  <div>
                      <label className="tw:block tw:tracking-[0.5px]">Description / Message</label>
                      <textarea rows="3" value={noticeForm.body} onChange={e => setNoticeForm({...noticeForm, body: e.target.value})} placeholder="Write the details here..." className="tw:w-full tw:py-[12px] tw:px-[16px] tw:rounded-[10px] tw:text-[14px] tw:font-medium tw:[outline:none] tw:text-[#0f172a] tw:box-border" style={{ border: '2px solid #e2e8f0' }}></textarea>
                  </div>

                  <div>
                      <label className="tw:block tw:tracking-[0.5px]">Notify Audience</label>
                      <div className="tw:flex tw:gap-[12px]">
                          <label className="tw:flex tw:items-center tw:gap-[8px] tw:cursor-pointer">
                              <input type="checkbox" defaultChecked className="tw:w-[16px] tw:h-[16px] tw:accent-[#2563eb]" /> Notice Board
                          </label>
                          <label className="tw:flex tw:items-center tw:gap-[8px] tw:cursor-pointer">
                              <input type="checkbox" defaultChecked className="tw:w-[16px] tw:h-[16px] tw:accent-[#2563eb]" /> Email Alert
                          </label>
                      </div>
                  </div>
              </div>

              <div className="tw:py-[20px] tw:px-[24px] tw:[border-top:1px_solid_#e2e8f0] tw:bg-[#f8fafc] tw:flex tw:gap-[12px] tw:justify-end">
                  <button onClick={() => setShowNoticeModal(false)} className="tw:py-[12px] tw:px-[24px] tw:bg-[#fff] tw:[border:1px_solid_#cbd5e1] tw:rounded-[10px] tw:font-medium tw:text-[#475569] tw:cursor-pointer">Cancel</button>
                  <button onClick={handlePublishNotice} className="tw:py-[12px] tw:px-[24px] tw:bg-[#2563eb] tw:text-[#fff] tw:[border:none] tw:rounded-[10px] tw:font-medium tw:cursor-pointer tw:flex tw:items-center tw:gap-[8px] tw:[box-shadow:0_4px_12px_rgba(37,99,235,0.3)]">
                      <Megaphone size={16}/> Publish Notice
                  </button>
                </div>
            </div>
        </div>
    );
}
