// "letters" tab of EmployeeMaster.
// Split out of EmployeeMaster.jsx so no single file grows too large. Behaviour is unchanged.
import { Download, FileText, History, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import { useEmployeeMaster } from '../context';

export default function LettersTab() {
    return (
        <div className="tw:flex tw:gap-[20px] tw:[animation:fadeIn_0.3s_ease]">
            {/* Issue Letter Form */}
            <div className="tw:flex-1 tw:flex tw:flex-col tw:gap-[20px]">
                <div className="tw:p-[24px] tw:bg-white tw:rounded-[16px] tw:[box-shadow:0_4px_6px_-1px_rgba(0,0,0,0.05)] tw:border tw:border-solid tw:border-line">
                    <div className="tw:mb-[24px] tw:pb-[16px] tw:flex tw:items-center tw:gap-[12px] tw:[border-bottom:1px_solid_#f1f5f9]">
                        <div className="tw:p-[8px] tw:bg-[#fee2e2] tw:rounded-card tw:text-[#ef4444]">
                            <FileText size={20} />
                        </div>
                        <div>
                            <h3 className="tw:m-0 tw:text-[16px] tw:font-medium tw:text-[#0f172a] tw:tracking-[normal]">Issue Formal Letter</h3>
                            <div className="tw:text-[12px] tw:text-[#64748b] tw:font-medium">Generate & Email Document</div>
                        </div>
                    </div>

                    <div className="tw:flex tw:flex-col tw:gap-[16px]">
                        <div>
                            <label className="tw:block tw:text-[12px] tw:tracking-[normal]">Letter Type</label>
                            <select className="tw:py-[12px] tw:px-[16px] tw:w-full tw:bg-[#f8fafc] tw:text-[13px] tw:[outline:none] tw:font-medium tw:text-[#0f172a] tw:focus:bg-white">
                                <option>Warning Letter</option>
                                <option>Show Cause Notice</option>
                                <option>Appreciation Letter</option>
                                <option>Transfer Letter</option>
                                <option>Deputation Letter</option>
                                <option>Offer/Appointment Letter</option>
                            </select>
                        </div>
                        <div>
                            <label className="tw:block tw:text-[12px] tw:tracking-[normal]">Subject / Reason</label>
                            <input type="text" placeholder="e.g., Warning for frequent unauthorized absence" className="tw:py-[12px] tw:px-[16px] tw:w-full tw:bg-[#f8fafc] tw:text-[13px] tw:[outline:none] tw:font-medium tw:text-[#0f172a] tw:box-border tw:focus:bg-white" />
                        </div>
                        <div>
                            <label className="tw:block tw:text-[12px] tw:tracking-[normal]">Additional Remarks / Details</label>
                            <textarea rows="3" placeholder="Enter details to be included in the letter body..." className="tw:rounded-card tw:py-[12px] tw:px-[16px] tw:w-full tw:bg-[#f8fafc] tw:text-[13px] tw:[outline:none] tw:font-medium tw:text-[#0f172a] tw:box-border tw:focus:bg-white"></textarea>
                        </div>
                        <div>
                            <label className="tw:block tw:text-[12px] tw:tracking-[normal]">Manual Upload (Signed & Stamped Copy)</label>
                            <div className="tw:p-[16px] tw:relative tw:w-full tw:bg-[#f8fafc] tw:rounded-card tw:text-center tw:cursor-pointer tw:[transition:all_0.2s] tw:border tw:border-dashed tw:border-[#cbd5e1] tw:hover:border-[#3b82f6]">
                                <input type="file" onChange={(e) => { if(e.target.files[0]) { toast.success(e.target.files[0].name + " selected for upload"); e.currentTarget.nextElementSibling.children[1].innerText = e.target.files[0].name; e.currentTarget.nextElementSibling.children[0].style.background = '#dcfce7'; e.currentTarget.nextElementSibling.children[0].style.color = '#16a34a'; } }} accept=".pdf,.jpg,.jpeg,.png" className="tw:absolute tw:top-0 tw:left-0 tw:w-full tw:h-full tw:opacity-[0] tw:cursor-pointer" />
                                <div className="tw:flex tw:flex-col tw:items-center tw:gap-[8px]">
                                    <div className="tw:p-[8px] tw:bg-[#eff6ff] tw:text-[#2563eb] tw:rounded-[50%] tw:[transition:all_0.2s]"><Download size={16} className="tw:[transform:rotate(180deg)]"/></div>
                                    <div className="tw:text-[13px] tw:font-medium tw:text-[#0f172a]">Click to Browse or Drag & Drop File</div>
                                    <div className="tw:text-[12px] tw:text-[#64748b] tw:font-medium">Supports PDF, JPG, PNG up to 5MB</div>
                                </div>
                            </div>
                        </div>
                        <div className="tw:mt-[8px]">
                            <label className="tw:flex tw:items-center tw:gap-[8px] tw:cursor-pointer">
                                <input type="checkbox" defaultChecked className="tw:w-[16px] tw:h-[16px] tw:accent-[#2563eb]" />
                                Email a copy to employee's registered email
                            </label>
                        </div>
                        <div className="tw:flex tw:gap-[12px]">
                            <button onClick={() => { const tid = toast.loading('Uploading document & dispatching email...'); setTimeout(() => toast.success('Document issued & emailed to employee successfully!', { id: tid }), 2500); }} className="tw:p-[12px] tw:flex-1 tw:bg-[#0f172a] tw:text-white tw:rounded-[8px] tw:font-medium tw:cursor-pointer tw:flex tw:justify-center tw:items-center tw:gap-[8px] tw:[border:none] tw:hover:bg-[#1e293b]">
                                <Send size={16}/> Submit & Issue Document
                            </button>
                            <button onClick={() => toast('Previewing document...', { icon: '👁️' })} className="tw:py-[12px] tw:px-[24px] tw:bg-white tw:text-[#0f172a] tw:rounded-[8px] tw:font-medium tw:cursor-pointer tw:flex tw:justify-center tw:items-center tw:gap-[8px] tw:border tw:border-solid tw:border-[#cbd5e1]">
                                <FileText size={16}/> Preview
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Issued Letters History */}
            <div className="tw:flex-1 tw:flex tw:flex-col tw:gap-[20px]">
                <div className="tw:p-[24px] tw:bg-white tw:rounded-[16px] tw:[box-shadow:0_4px_6px_-1px_rgba(0,0,0,0.05)] tw:h-full tw:border tw:border-solid tw:border-line">
                    <div className="tw:mb-[24px] tw:pb-[16px] tw:flex tw:items-center tw:gap-[12px] tw:[border-bottom:1px_solid_#f1f5f9]">
                        <div className="tw:p-[8px] tw:bg-[#f0fdf4] tw:rounded-card tw:text-[#16a34a]">
                            <History size={20} />
                        </div>
                        <div>
                            <h3 className="tw:m-0 tw:text-[16px] tw:font-medium tw:text-[#0f172a] tw:tracking-[normal]">Issued Documents</h3>
                            <div className="tw:text-[12px] tw:text-[#64748b] tw:font-medium">Document issuance history</div>
                        </div>
                    </div>

                    <div className="tw:flex tw:flex-col tw:gap-[16px]">
                        {[
                            { title: 'Warning Letter', desc: 'Frequent unauthorized absence', date: '24 Sep 2026', color: '#dc2626', bg: '#fef2f2' },
                            { title: 'Increment Letter', desc: 'Annual Appraisal (FY 25-26)', date: '01 Apr 2026', color: '#16a34a', bg: '#dcfce7' },
                            { title: 'Offer Letter', desc: 'Initial Appointment', date: '15 Apr 2022', color: '#2563eb', bg: '#eff6ff' }
                        ].map((doc, idx) => (
                            <div key={idx} className="tw:p-[16px] tw:rounded-card tw:flex tw:justify-between tw:items-center tw:bg-[#f8fafc] tw:border tw:border-solid tw:border-[#e2e8f0]">
                                <div className="tw:flex tw:items-center tw:gap-[12px]">
                                    <div className="tw:w-[40px] tw:h-[40px] tw:rounded-card tw:flex tw:items-center tw:justify-center" style={{ background: doc.bg, color: doc.color }}>
                                        <FileText size={20} />
                                    </div>
                                    <div>
                                        <div className="tw:text-[14px] tw:font-medium tw:text-[#0f172a]">{doc.title}</div>
                                        <div className="tw:mt-[2px] tw:text-[12px] tw:text-[#64748b] tw:font-medium">{doc.desc}</div>
                                    </div>
                                </div>
                                <div className="tw:flex tw:flex-col tw:items-end tw:gap-[6px]">
                                    <div className="tw:text-[12px] tw:font-medium tw:text-[#94a3b8]">{doc.date}</div>
                                    <button className="tw:[background:none] tw:text-[#3b82f6] tw:text-[12px] tw:font-medium tw:cursor-pointer tw:flex tw:items-center tw:gap-[4px] tw:[border:none]">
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
