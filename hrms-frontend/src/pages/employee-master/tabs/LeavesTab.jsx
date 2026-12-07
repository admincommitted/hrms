// "leaves" tab of EmployeeMaster.
// Split out of EmployeeMaster.jsx so no single file grows too large. Behaviour is unchanged.
import { Calendar, RefreshCw, Settings2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useEmployeeMaster } from '../context';

export default function LeavesTab() {
    const {
        leaveTypes,
    } = useEmployeeMaster();

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', animation: 'fadeIn 0.3s ease' }}>

            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', paddingBottom: '8px', borderBottom: '1px solid #e2e8f0' }}>
                <div>
                    <h3 style={{ margin: '0 0 2px 0', fontSize: '14px', fontWeight: '500', color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Leave Allocations</h3>
                    <p style={{ margin: 0, fontSize: '10px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Manage annual leave quotas for this employee.</p>
                </div>
                <button onClick={() => toast("Opening File Uploader...")} style={{ background: '#eff6ff', color: '#3b82f6', border: '1px solid #bfdbfe', padding: '6px 12px', borderRadius: '6px', fontSize: '11px', fontWeight: '500', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <RefreshCw size={14} /> Reset to policy
                </button>
            </div>

            {/* Quota Inputs Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
                  {leaveTypes.map((lt, i) => {
                      const colors = ['#3b82f6', '#f59e0b', '#10b981', '#8b5cf6', '#ec4899'];
                      const color = colors[i % colors.length];
                      return (
                          <div key={lt.leave_type_id || i} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px', position: 'relative', overflow: 'hidden' }}>
                              <div style={{ position: 'absolute', top: 0, left: 0, width: '4px', height: '100%', background: color }}></div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <div style={{ fontSize: '12px', fontWeight: '500', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                      <Calendar size={14} color={color}/> {lt.leave_name} ({lt.leave_code})
                                  </div>
                                  <div style={{ background: lt.is_paid ? '#eff6ff' : '#f1f5f9', color: lt.is_paid ? color : '#64748b', fontSize: '10px', fontWeight: '500', padding: '2px 6px', borderRadius: '4px' }}>
                                      {lt.is_paid ? 'PAID' : 'UNPAID'}
                                  </div>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <input type="number" defaultValue={lt.max_annual_days} style={{ width: '80px', padding: '8px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '16px', fontWeight: '500', outline: 'none' }} />
                                  <span style={{ fontSize: '12px', color: '#64748b', fontWeight: '500' }}>Days / Year</span>
                              </div>
                          </div>
                      );
                  })}
                  {leaveTypes.length === 0 && <div style={{ fontSize: '13px', color: '#64748b', padding: '20px' }}>Loading leave policies...</div>}
              </div>

              {/* Quick Settings / Rules */}
            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '20px' }}>
                <h4 style={{ margin: '0 0 16px 0', fontSize: '12px', fontWeight: '500', color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Settings2 size={16} color="#64748b" /> Leave Rules & Approvals
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                            <input type="checkbox" defaultChecked style={{ width: '16px', height: '16px' }} />
                            <span style={{ fontSize: '12px', fontWeight: '500', color: '#334155' }}>Allow Leave Encashment at Year End (PL only)</span>
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                            <input type="checkbox" defaultChecked style={{ width: '16px', height: '16px' }} />
                            <span style={{ fontSize: '12px', fontWeight: '500', color: '#334155' }}>Carry forward unutilized PL to next year</span>
                        </label>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                            <input type="checkbox" style={{ width: '16px', height: '16px' }} />
                            <span style={{ fontSize: '12px', fontWeight: '500', color: '#334155' }}>Auto-Approve Casual Leaves {'<='} 2 Days</span>
                        </label>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span style={{ fontSize: '12px', fontWeight: '500', color: '#334155' }}>Reporting Manager for Approval:</span>
                            <select style={{ padding: '6px 12px', border: '1px solid #e2e8f0', borderRadius: '6px', fontSize: '12px', outline: 'none', background: '#fff' }}>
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
