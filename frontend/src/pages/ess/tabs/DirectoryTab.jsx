// "directory" tab of EmployeePortal.
// Split out of EmployeePortal.jsx so no single file grows too large. Behaviour is unchanged.
import { Mail, Phone, Search } from 'lucide-react';
import { useEmployeePortal } from '../context';

export default function DirectoryTab() {
    const {
        directoryData,
        directorySearch,
        setDirectorySearch,
    } = useEmployeePortal();

    return (
        <div className="tw:flex tw:flex-col tw:gap-[20px]">
            <div className="tw:p-[16px] tw:bg-white tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:border tw:border-solid tw:border-[#e2e8f0]">
                <div className="tw:flex tw:justify-between tw:items-center">
                    <div>
                        <h3 className="tw:m-0 tw:text-[13px] tw:font-medium tw:text-[#1e293b] tw:tracking-[0.5px]">Employee Directory</h3>
                        <div className="tw:mt-[4px] tw:text-[11px] tw:text-[#64748b]">Find and connect with your colleagues.</div>
                    </div>
                    <div className="tw:relative">
                        <Search size={14} className="tw:absolute tw:left-[10px] tw:top-[50%] tw:[transform:translateY(-50%)] tw:text-[#94a3b8]" />
                        <input 
                            type="text" 
                            placeholder="Search by name, role or dept..." 
                            value={directorySearch}
                            onChange={e => setDirectorySearch(e.target.value)}
 className="tw:mb-0 tw:py-[8px] tw:pr-[12px] tw:pl-[32px] tw:rounded-[4px] tw:text-[12px] tw:text-[#334155] tw:box-border tw:[outline:none] tw:w-[250px] tw:border tw:border-solid tw:border-[#cbd5e1] tw:focus:[border-color:var(--primary-color-start,#3b82f6)]" 
                        />
                    </div>
                </div>
            </div>

            <div className="tw:grid tw:grid-cols-[repeat(auto-fill,minmax(280px,1fr))] tw:gap-[20px]">
                {directoryData
                    .filter(emp => emp.emp_status === 'A') // Only Active
                    .filter(emp => {
                        const term = directorySearch.toLowerCase();
                        const fullName = `${emp.first_name || ''} ${emp.last_name || ''}`.toLowerCase();
                        return fullName.includes(term) || 
                               (emp.desig_name || '').toLowerCase().includes(term) || 
                               (emp.dept_name || '').toLowerCase().includes(term);
                    })
                    .map(emp => {
                        const fullName = `${emp.first_name || ''} ${emp.last_name || ''}`.trim() || 'Unknown Employee';
                        const initials = fullName.split(' ').map(n => n[0]).join('').substring(0,2).toUpperCase();
                        const avatarColor = ['#3b82f6', '#ec4899', '#10b981', '#f59e0b', '#8b5cf6', '#6366f1'][emp.emp_id % 6];

                        return (
                            <div key={emp.emp_id} className="tw:p-[16px] tw:bg-white tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:border tw:border-solid tw:border-[#e2e8f0] tw:flex tw:flex-col tw:gap-[16px] tw:[transition:transform_0.2s] tw:cursor-pointer tw:hover:[transform:translateY(-2px)]">
                                <div className="tw:flex tw:gap-[16px] tw:items-center">
                                    <div className="tw:w-[50px] tw:h-[50px] tw:rounded-[50%] tw:text-white tw:flex tw:justify-center tw:items-center tw:text-[16px] tw:font-medium" style={{ background: avatarColor }}>
                                        {emp.photo_url ? <img src={emp.photo_url} className="tw:w-full tw:h-full tw:rounded-[50%] tw:object-cover" /> : initials}
                                    </div>
                                    <div>
                                        <div className="tw:text-[14px] tw:font-medium tw:text-[#0f172a]">{fullName}</div>
                                        <div className="tw:text-[11px] tw:text-[#64748b] tw:font-medium">{emp.desig_name || 'Employee'}</div>
                                        <div className="tw:mt-[2px] tw:text-[10px] tw:text-[#3b82f6] tw:font-medium">{emp.dept_name || 'Operations'}</div>
                                    </div>
                                </div>

                                <div className="tw:pt-[12px] tw:flex tw:flex-col tw:gap-[8px] tw:[border-top:1px_solid_#f1f5f9]">
                                    <div className="tw:flex tw:items-center tw:gap-[8px] tw:text-[12px] tw:text-[#475569]">
                                        <Mail size={14} color="#94a3b8" />
                                        <a href={`mailto:${emp.official_email || emp.personal_email}`} className="tw:text-[#475569] tw:no-underline">{emp.official_email || emp.personal_email || 'N/A'}</a>
                                    </div>
                                    <div className="tw:flex tw:items-center tw:gap-[8px] tw:text-[12px] tw:text-[#475569]">
                                        <Phone size={14} color="#94a3b8" />
                                        <a href={`tel:${emp.mobile_no || emp.personal_mobile}`} className="tw:text-[#475569] tw:no-underline">{emp.mobile_no || emp.personal_mobile || 'N/A'}</a>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                }
                {directoryData.length > 0 && directoryData.filter(emp => emp.emp_status === 'A').length === 0 && (
                    <div className="tw:p-[40px] tw:[grid-column:1_/_-1] tw:text-center tw:text-[#64748b]">No active employees found.</div>
                )}
            </div>
        </div>
    );
}
