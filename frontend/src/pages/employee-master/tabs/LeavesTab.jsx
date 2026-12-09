// "leaves" tab of EmployeeMaster.
// Split out of EmployeeMaster.jsx so no single file grows too large. Behaviour is unchanged.
import { Calendar, RefreshCw, Settings2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useEmployeeMaster } from '../context';
import { cn } from '@/lib/utils';

export default function LeavesTab() {
    const {
        leaveTypes,
    } = useEmployeeMaster();

    return (
        <div className="tw:flex tw:flex-col tw:gap-[24px] tw:[animation:fadeIn_0.3s_ease]">

            {/* Header */}
            <div className="tw:pb-[8px] tw:flex tw:justify-between tw:items-end tw:[border-bottom:1px_solid_#e2e8f0]">
                <div>
                    <h3 className="tw:mx-0 tw:mt-0 tw:mb-[2px] tw:text-[14px] tw:font-medium tw:text-[#0f172a] tw:tracking-[normal]">Leave Allocations</h3>
                    <p className="tw:m-0 tw:text-[11px] tw:text-[#64748b] tw:font-medium tw:tracking-[normal]">Manage annual leave quotas for this employee.</p>
                </div>
                <button onClick={() => toast("Opening File Uploader...")} className="tw:py-[6px] tw:px-[12px] tw:bg-[#eff6ff] tw:text-[#3b82f6] tw:rounded-[6px] tw:text-[12px] tw:font-medium tw:cursor-pointer tw:flex tw:items-center tw:gap-[4px] tw:border tw:border-solid tw:border-[#bfdbfe]">
                    <RefreshCw size={14} /> Reset to policy
                </button>
            </div>

            {/* Quota Inputs Grid */}
              <div className="tw:grid tw:grid-cols-[repeat(4,1fr)] tw:gap-[16px]">
                  {leaveTypes.map((lt, i) => {
                      const colors = ['#3b82f6', '#f59e0b', '#10b981', '#8b5cf6', '#ec4899'];
                      const color = colors[i % colors.length];
                      return (
                          <div key={lt.leave_type_id || i} className="tw:p-[16px] tw:bg-white tw:rounded-card tw:flex tw:flex-col tw:gap-[12px] tw:relative tw:overflow-hidden tw:border tw:border-solid tw:border-line tw:[box-shadow:var(--fl-shadow4)]">
                              <div className="tw:absolute tw:top-0 tw:left-0 tw:w-[4px] tw:h-full" style={{ background: color }}></div>
                              <div className="tw:flex tw:justify-between tw:items-center">
                                  <div className="tw:text-[12px] tw:font-medium tw:text-[#0f172a] tw:flex tw:items-center tw:gap-[6px]">
                                      <Calendar size={14} color={color}/> {lt.leave_name} ({lt.leave_code})
                                  </div>
                                  <div className={cn('tw:py-[2px] tw:px-[6px] tw:text-[11px] tw:font-medium tw:rounded-[4px]', lt.is_paid ? 'tw:bg-[#eff6ff]' : 'tw:bg-[#f1f5f9]')} style={{ color: lt.is_paid ? color : '#64748b' }}>
                                      {lt.is_paid ? 'PAID' : 'UNPAID'}
                                  </div>
                              </div>
                              <div className="tw:flex tw:items-center tw:gap-[8px]">
                                  <input type="number" defaultValue={lt.max_annual_days} className="tw:p-[8px] tw:w-[80px] tw:text-[16px] tw:font-medium tw:[outline:none]" />
                                  <span className="tw:text-[12px] tw:text-[#64748b] tw:font-medium">Days / Year</span>
                              </div>
                          </div>
                      );
                  })}
                  {leaveTypes.length === 0 && <div className="tw:p-[20px] tw:text-[13px] tw:text-[#64748b]">Loading leave policies...</div>}
              </div>

              {/* Quick Settings / Rules */}
            <div className="tw:p-[20px] tw:bg-[#f8fafc] tw:rounded-card tw:border tw:border-solid tw:border-[#e2e8f0]">
                <h4 className="tw:mx-0 tw:mt-0 tw:mb-[16px] tw:text-[12px] tw:font-medium tw:text-[#0f172a] tw:tracking-[normal] tw:flex tw:items-center tw:gap-[6px]">
                    <Settings2 size={16} color="#64748b" /> Leave Rules & Approvals
                </h4>
                <div className="tw:grid tw:grid-cols-[1fr_1fr] tw:gap-[24px]">
                    <div className="tw:flex tw:flex-col tw:gap-[12px]">
                        <label className="tw:flex tw:items-center tw:gap-[10px] tw:cursor-pointer">
                            <input type="checkbox" defaultChecked className="tw:w-[16px] tw:h-[16px]" />
                            <span className="tw:text-[12px] tw:font-medium tw:text-[#334155]">Allow Leave Encashment at Year End (PL only)</span>
                        </label>
                        <label className="tw:flex tw:items-center tw:gap-[10px] tw:cursor-pointer">
                            <input type="checkbox" defaultChecked className="tw:w-[16px] tw:h-[16px]" />
                            <span className="tw:text-[12px] tw:font-medium tw:text-[#334155]">Carry forward unutilized PL to next year</span>
                        </label>
                    </div>
                    <div className="tw:flex tw:flex-col tw:gap-[12px]">
                        <label className="tw:flex tw:items-center tw:gap-[10px] tw:cursor-pointer">
                            <input type="checkbox" className="tw:w-[16px] tw:h-[16px]" />
                            <span className="tw:text-[12px] tw:font-medium tw:text-[#334155]">Auto-Approve Casual Leaves {'<='} 2 Days</span>
                        </label>
                        <div className="tw:flex tw:items-center tw:gap-[10px]">
                            <span className="tw:text-[12px] tw:font-medium tw:text-[#334155]">Reporting Manager for Approval:</span>
                            <select className="tw:py-[6px] tw:px-[12px] tw:text-[12px] tw:[outline:none] tw:bg-white tw:focus:bg-white">
                                <option>Suresh Das (Manager)</option>
                                <option>Anil Kapoor (Director)</option>
                                <option>Default Branch Manager</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>

        </div>
    );
}
