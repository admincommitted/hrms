// "profile" tab of EmployeePortal.
// Split out of EmployeePortal.jsx so no single file grows too large. Behaviour is unchanged.
import { Camera, FileText } from 'lucide-react';
import { useEmployeePortal } from '../context';

export default function ProfileTab() {
    const {
        empData,
    } = useEmployeePortal();

    return (
        <div className="tw:pb-[20px] tw:flex tw:flex-col tw:gap-[20px]">
            {/* Header Card */}
            <div className="tw:p-[24px] tw:bg-white tw:rounded-[8px] tw:flex tw:items-center tw:gap-[24px] tw:border tw:border-solid tw:border-[#e2e8f0]">
                <div className="tw:relative">
                    <div className="tw:w-[90px] tw:h-[90px] tw:rounded-[50%] tw:bg-[#db2777] tw:text-white tw:flex tw:justify-center tw:items-center tw:text-[32px] tw:font-medium">
                        {empData.name ? empData.name.split(' ').map(n=>n[0]).join('').substring(0,2).toUpperCase() : 'EMP'}
                    </div>
                    <div className="tw:p-[4px] tw:absolute tw:bottom-0 tw:right-0 tw:bg-white tw:rounded-[50%] tw:flex tw:justify-center tw:items-center tw:text-[#64748b] tw:cursor-pointer tw:border tw:border-solid tw:border-[#e2e8f0]">
                        <Camera size={14} />
                    </div>
                </div>
                <div className="tw:flex-1">
                    <h3 className="tw:mx-0 tw:mt-0 tw:mb-[4px] tw:text-[24px] tw:font-medium tw:text-[#0f172a]">{empData.name?.toUpperCase()}</h3>
                    <div className="tw:mb-[8px] tw:flex tw:items-center tw:gap-[8px] tw:text-[13px] tw:text-[#64748b] tw:font-medium">
                        <div className="tw:w-[4px] tw:h-[4px] tw:rounded-[50%] tw:bg-[#64748b]"></div>
                        {empData.department?.toUpperCase() || 'OPERATIONS'}
                    </div>
                    <div className="tw:text-[12px] tw:text-[#db2777] tw:font-medium">
                        EMPLOYEE ID: {empData.id} | JOINED: {empData.doj}
                    </div>
                </div>
            </div>

            {/* Info Grid */}
            <div className="tw:grid tw:grid-cols-[1fr_1fr] tw:gap-[20px]">
                {/* Employment Details */}
                <div className="tw:p-[16px] tw:bg-white tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:flex tw:flex-col tw:gap-[20px] tw:border tw:border-solid tw:border-[#e2e8f0]">
                    <div className="tw:text-[12px] tw:font-medium tw:text-[#0f172a]">Employment Details</div>
                    <div className="tw:grid tw:grid-cols-[1fr_1fr] tw:gap-[20px]">
                        <div>
                            <div className="tw:mb-[4px] tw:text-[10px] tw:text-[#64748b] tw:font-medium">REPORTING MANAGER</div>
                            <div className="tw:text-[13px] tw:text-[#0f172a] tw:font-medium">{empData.manager?.toUpperCase() || '-'}</div>
                        </div>
                        <div>
                            <div className="tw:mb-[4px] tw:text-[10px] tw:text-[#64748b] tw:font-medium">WORK SHIFT</div>
                            <div className="tw:text-[13px] tw:text-[#0f172a] tw:font-medium">{empData.profile?.shift_name?.toUpperCase() || 'GENERAL (09:00 - 18:00)'}</div>
                        </div>
                        <div>
                            <div className="tw:mb-[4px] tw:text-[10px] tw:text-[#64748b] tw:font-medium">PROBATION STATUS</div>
                            <div className="tw:text-[13px] tw:text-[#16a34a] tw:font-medium">{(empData.profile?.emp_status === 'A' ? 'CONFIRMED' : 'PROBATION')}</div>
                        </div>
                        <div>
                            <div className="tw:mb-[4px] tw:text-[10px] tw:text-[#64748b] tw:font-medium">NOTICE PERIOD</div>
                            <div className="tw:text-[13px] tw:text-[#0f172a] tw:font-medium">30 DAYS</div>
                        </div>
                        <div>
                            <div className="tw:mb-[4px] tw:text-[10px] tw:text-[#64748b] tw:font-medium">UAN NUMBER</div>
                            <div className="tw:text-[13px] tw:text-[#0f172a] tw:font-medium">{empData.profile?.uan_number || '-'}</div>
                        </div>
                        <div>
                            <div className="tw:mb-[4px] tw:text-[10px] tw:text-[#64748b] tw:font-medium">ESIC NUMBER</div>
                            <div className="tw:text-[13px] tw:text-[#0f172a] tw:font-medium">{empData.profile?.esic_number || '-'}</div>
                        </div>
                    </div>
                </div>

                {/* Bank & Financial Info */}
                <div className="tw:p-[16px] tw:bg-white tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:flex tw:flex-col tw:gap-[20px] tw:border tw:border-solid tw:border-[#e2e8f0]">
                    <div className="tw:text-[12px] tw:font-medium tw:text-[#0f172a]">Bank & Financial Info</div>
                    <div className="tw:pb-[16px] tw:flex tw:justify-between tw:items-start tw:[border-bottom:1px_solid_#f1f5f9]">
                        <div>
                            <div className="tw:mb-[4px] tw:text-[10px] tw:text-[#64748b] tw:font-medium">SALARY BANK ACCOUNT</div>
                            <div className="tw:text-[13px] tw:text-[#0f172a] tw:font-medium">{empData.profile?.bank_name?.toUpperCase() || '-'}</div>
                        </div>
                        <div className="tw:py-[2px] tw:px-[8px] tw:text-[10px] tw:bg-[#dcfce7] tw:text-[#16a34a] tw:rounded-[4px] tw:font-medium">ACTIVE</div>
                    </div>
                    <div className="tw:grid tw:grid-cols-[1fr_1fr] tw:gap-[20px]">
                        <div>
                            <div className="tw:mb-[4px] tw:text-[10px] tw:text-[#64748b] tw:font-medium">ACCOUNT NUMBER</div>
                            <div className="tw:text-[13px] tw:text-[#0f172a] tw:font-medium">{empData.profile?.bank_account_no || '-'}</div>
                        </div>
                        <div>
                            <div className="tw:mb-[4px] tw:text-[10px] tw:text-[#64748b] tw:font-medium">IFSC CODE</div>
                            <div className="tw:text-[13px] tw:text-[#0f172a] tw:font-medium">{empData.profile?.ifsc_code || '-'}</div>
                        </div>
                        <div>
                            <div className="tw:mb-[4px] tw:text-[10px] tw:text-[#64748b] tw:font-medium">PF UAN</div>
                            <div className="tw:text-[13px] tw:text-[#0f172a] tw:font-medium">{empData.profile?.uan_number || '-'}</div>
                        </div>
                        <div>
                            <div className="tw:mb-[4px] tw:text-[10px] tw:text-[#64748b] tw:font-medium">ESIC NUMBER</div>
                            <div className="tw:text-[13px] tw:text-[#0f172a] tw:font-medium">{empData.profile?.esic_number || '-'}</div>
                        </div>
                    </div>
                </div>

                {/* Personal & Contact Details */}
                <div className="tw:p-[16px] tw:bg-white tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:flex tw:flex-col tw:gap-[20px] tw:border tw:border-solid tw:border-[#e2e8f0]">
                    <div className="tw:text-[12px] tw:font-medium tw:text-[#0f172a]">Personal & Contact Details</div>
                    <div className="tw:grid tw:grid-cols-[1fr_1fr] tw:gap-[20px]">
                        <div>
                            <div className="tw:mb-[4px] tw:text-[10px] tw:text-[#64748b] tw:font-medium">PHONE NUMBER</div>
                            <div className="tw:text-[13px] tw:text-[#0f172a] tw:font-medium">{empData.profile?.mobile_no || empData.profile?.personal_mobile || '-'}</div>
                        </div>
                        <div>
                            <div className="tw:mb-[4px] tw:text-[10px] tw:text-[#64748b] tw:font-medium">EMAIL ADDRESS</div>
                            <div className="tw:text-[13px] tw:text-[#0f172a] tw:font-medium">{empData.profile?.official_email?.toUpperCase() || empData.profile?.personal_email?.toUpperCase() || '-'}</div>
                        </div>
                        <div>
                            <div className="tw:mb-[4px] tw:text-[10px] tw:text-[#64748b] tw:font-medium">DATE OF BIRTH</div>
                            <div className="tw:text-[13px] tw:text-[#0f172a] tw:font-medium">{empData.profile?.dob ? new Date(empData.profile.dob).toLocaleDateString('en-IN', {day:'2-digit', month:'short', year:'numeric'}).toUpperCase() : '-'}</div>
                        </div>
                        <div>
                            <div className="tw:mb-[4px] tw:text-[10px] tw:text-[#64748b] tw:font-medium">BLOOD GROUP & MARITAL</div>
                            <div className="tw:text-[13px] tw:text-[#0f172a] tw:font-medium tw:flex tw:items-center tw:gap-[6px]">
                                <span className="tw:text-[#ef4444] tw:font-medium">{empData.profile?.blood_group || 'O+'}</span>
                                <div className="tw:w-[4px] tw:h-[4px] tw:rounded-[50%] tw:bg-[#64748b]"></div>
                                <span>{empData.profile?.marital_status?.toUpperCase() || '-'}</span>
                            </div>
                        </div>
                        <div>
                            <div className="tw:mb-[4px] tw:text-[10px] tw:text-[#64748b] tw:font-medium">EMERGENCY CONTACT</div>
                            <div className="tw:text-[13px] tw:text-[#0f172a] tw:font-medium">{empData.profile?.emergency_contact || '-'}</div>
                        </div>
                        <div>
                            <div className="tw:mb-[4px] tw:text-[10px] tw:text-[#64748b] tw:font-medium">PERMANENT ADDRESS</div>
                            <div className="tw:text-[13px] tw:text-[#0f172a] tw:font-medium tw:leading-[1.4]">{empData.profile?.permanent_address || '-'}</div>
                        </div>
                    </div>
                </div>

                {/* KYC & Documents */}
                <div className="tw:p-[16px] tw:bg-white tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:flex tw:flex-col tw:gap-[20px] tw:border tw:border-solid tw:border-[#e2e8f0]">
                    <div className="tw:text-[12px] tw:font-medium tw:text-[#0f172a]">KYC & Documents</div>

                    <div className="tw:pb-[16px] tw:flex tw:justify-between tw:items-center tw:[border-bottom:1px_solid_#f1f5f9]">
                        <div className="tw:flex tw:items-center tw:gap-[16px]">
                            <div className="tw:p-[12px] tw:bg-[#fef3c7] tw:rounded-[8px] tw:text-[#d97706] tw:flex"><FileText size={18} /></div>
                            <div>
                                <div className="tw:text-[12px] tw:font-medium tw:text-[#0f172a]">PAN CARD</div>
                                <div className="tw:text-[11px] tw:text-[#64748b]">{empData.profile?.pan_number || '-'}</div>
                            </div>
                        </div>
                        <div className="tw:py-[2px] tw:px-[8px] tw:text-[10px] tw:bg-[#dcfce7] tw:text-[#16a34a] tw:rounded-[4px] tw:font-medium">VERIFIED</div>
                    </div>

                    <div className="tw:pb-[16px] tw:flex tw:justify-between tw:items-center tw:[border-bottom:1px_solid_#f1f5f9]">
                        <div className="tw:flex tw:items-center tw:gap-[16px]">
                            <div className="tw:p-[12px] tw:bg-[#e0e7ff] tw:rounded-[8px] tw:text-[#4338ca] tw:flex"><FileText size={18} /></div>
                            <div>
                                <div className="tw:text-[12px] tw:font-medium tw:text-[#0f172a]">AADHAR CARD</div>
                                <div className="tw:text-[11px] tw:text-[#64748b]">{empData.profile?.aadhar_number ? empData.profile.aadhar_number.replace(/(.{4})/g, '$1-').slice(0,-1) : '-'}</div>
                            </div>
                        </div>
                        <div className="tw:py-[2px] tw:px-[8px] tw:text-[10px] tw:bg-[#dcfce7] tw:text-[#16a34a] tw:rounded-[4px] tw:font-medium">VERIFIED</div>
                    </div>

                    <div className="tw:flex tw:justify-between tw:items-center">
                        <div className="tw:flex tw:items-center tw:gap-[16px]">
                            <div className="tw:p-[12px] tw:bg-[#f3e8ff] tw:rounded-[8px] tw:text-[#7e22ce] tw:flex"><FileText size={18} /></div>
                            <div>
                                <div className="tw:text-[12px] tw:font-medium tw:text-[#0f172a]">UAN DOCUMENT</div>
                                <div className="tw:text-[11px] tw:text-[#64748b]">EPFO E-PASSBOOK</div>
                            </div>
                        </div>
                        <div className="tw:py-[2px] tw:px-[8px] tw:text-[10px] tw:bg-[#dcfce7] tw:text-[#16a34a] tw:rounded-[4px] tw:font-medium">VERIFIED</div>
                    </div>

                </div>
            </div>

            {/* Salary Structure Card (Full Width) */}
            <div className="tw:p-[16px] tw:bg-white tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:flex tw:flex-col tw:gap-[20px] tw:border tw:border-solid tw:border-[#e2e8f0]">
                <div className="tw:pb-[16px] tw:flex tw:justify-between tw:items-center tw:[border-bottom:1px_solid_#f1f5f9]">
                    <div className="tw:text-[12px] tw:font-medium tw:text-[#0f172a]">Salary & Compensation Structure</div>
                    <div className="tw:py-[4px] tw:px-[10px] tw:text-[10px] tw:bg-[#fce7f3] tw:text-[#db2777] tw:rounded-[20px] tw:font-medium">ANNUAL CTC: ₹ {Number(empData.profile?.salary?.ctc_annual || 0).toLocaleString('en-IN')}</div>
                </div>

                <div className="tw:grid tw:grid-cols-[1fr_1fr] tw:gap-[40px]">
                    {/* Earnings Section */}
                    <div>
                        <div className="tw:mb-[16px] tw:text-[11px] tw:font-medium tw:text-[#16a34a]">Earnings (Monthly)</div>
                        <div className="tw:flex tw:flex-col tw:gap-[12px]">
                            <div className="tw:flex tw:justify-between tw:text-[13px]">
                                <span className="tw:text-[#64748b] tw:font-medium">Basic Salary</span>
                                <span className="tw:text-[#0f172a] tw:font-medium">₹ {Number(empData.profile?.salary?.basic || 0).toLocaleString('en-IN')}</span>
                            </div>
                            <div className="tw:flex tw:justify-between tw:text-[13px]">
                                <span className="tw:text-[#64748b] tw:font-medium">House Rent Allowance (HRA)</span>
                                <span className="tw:text-[#0f172a] tw:font-medium">₹ {Number(empData.profile?.salary?.hra || 0).toLocaleString('en-IN')}</span>
                            </div>
                            <div className="tw:flex tw:justify-between tw:text-[13px]">
                                <span className="tw:text-[#64748b] tw:font-medium">Conveyance</span>
                                <span className="tw:text-[#0f172a] tw:font-medium">₹ {Number(empData.profile?.salary?.conveyance || 0).toLocaleString('en-IN')}</span>
                            </div>
                            <div className="tw:flex tw:justify-between tw:text-[13px]">
                                <span className="tw:text-[#64748b] tw:font-medium">Medical Allowance</span>
                                <span className="tw:text-[#0f172a] tw:font-medium">₹ {Number(empData.profile?.salary?.medical_allow || 0).toLocaleString('en-IN')}</span>
                            </div>
                            <div className="tw:flex tw:justify-between tw:text-[13px]">
                                <span className="tw:text-[#64748b] tw:font-medium">Special Allowance</span>
                                <span className="tw:text-[#0f172a] tw:font-medium">₹ {Number(empData.profile?.salary?.special_allow || 0).toLocaleString('en-IN')}</span>
                            </div>
                            <div className="tw:mt-[4px] tw:pt-[12px] tw:flex tw:justify-between tw:text-[13px] tw:[border-top:1px_dashed_#e2e8f0]">
                                <span className="tw:text-[#0f172a] tw:font-medium">Gross Monthly Salary</span>
                                <span className="tw:text-[#16a34a] tw:font-medium">₹ {Number(empData.profile?.salary?.gross_salary || 0).toLocaleString('en-IN')}</span>
                            </div>
                        </div>
                    </div>

                    {/* Deductions Section */}
                    <div>
                        <div className="tw:mb-[16px] tw:text-[11px] tw:font-medium tw:text-[#ef4444]">Deductions & Contributions (Monthly)</div>
                        <div className="tw:flex tw:flex-col tw:gap-[12px]">
                            <div className="tw:flex tw:justify-between tw:text-[13px]">
                                <span className="tw:text-[#64748b] tw:font-medium">EPF (Employee Contribution)</span>
                                <span className="tw:text-[#0f172a] tw:font-medium">₹ {Number(empData.profile?.salary?.pf_employee || 0).toLocaleString('en-IN')}</span>
                            </div>
                            <div className="tw:flex tw:justify-between tw:text-[13px]">
                                <span className="tw:text-[#64748b] tw:font-medium">ESI (Employee Contribution)</span>
                                <span className="tw:text-[#0f172a] tw:font-medium">₹ {Number(empData.profile?.salary?.esi_employee || 0).toLocaleString('en-IN')}</span>
                            </div>
                            <div className="tw:flex tw:justify-between tw:text-[13px]">
                                <span className="tw:text-[#64748b] tw:font-medium">Professional Tax (PT)</span>
                                <span className="tw:text-[#0f172a] tw:font-medium">₹ {Number(empData.profile?.salary?.pt || 0).toLocaleString('en-IN')}</span>
                            </div>
                            <div className="tw:flex tw:justify-between tw:text-[13px]">
                                <span className="tw:text-[#64748b] tw:font-medium">TDS (Estimated)</span>
                                <span className="tw:text-[#0f172a] tw:font-medium">₹ {Number(empData.profile?.salary?.tds_monthly || 0).toLocaleString('en-IN')}</span>
                            </div>
                            <div className="tw:mt-[30px] tw:pt-[12px] tw:flex tw:justify-between tw:text-[13px] tw:[border-top:1px_dashed_#e2e8f0]">
                                <span className="tw:text-[#0f172a] tw:font-medium">Total Deductions</span>
                                <span className="tw:text-[#ef4444] tw:font-medium">₹ {Number((empData.profile?.salary?.pf_employee || 0) + (empData.profile?.salary?.esi_employee || 0) + (empData.profile?.salary?.pt || 0) + (empData.profile?.salary?.tds_monthly || 0)).toLocaleString('en-IN')}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="tw:mt-[8px] tw:p-[16px] tw:bg-[#f8fafc] tw:rounded-[8px] tw:flex tw:justify-between tw:items-center tw:border tw:border-solid tw:border-[#e2e8f0]">
                    <div>
                        <div className="tw:text-[12px] tw:text-[#64748b] tw:font-medium">Net Take Home Salary</div>
                        <div className="tw:mt-[2px] tw:text-[10px] tw:text-[#94a3b8]">Gross Salary - Total Deductions</div>
                    </div>
                    <div className="tw:text-[24px] tw:text-[#10b981] tw:font-medium">
                        ₹ {Number(empData.profile?.salary?.net_salary || 0).toLocaleString('en-IN')} <span className="tw:text-[12px] tw:text-[#64748b] tw:font-medium">/ month</span>
                    </div>
                </div>
            </div>

        </div>
    );
}
