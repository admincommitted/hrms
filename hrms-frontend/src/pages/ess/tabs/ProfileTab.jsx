// "profile" tab of EmployeePortal.
// Split out of EmployeePortal.jsx so no single file grows too large. Behaviour is unchanged.
import { Camera, FileText } from 'lucide-react';
import { useEmployeePortal } from '../context';

export default function ProfileTab() {
    const {
        T,
        empData,
    } = useEmployeePortal();

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', paddingBottom: '20px' }}>
            {/* Header Card */}
            <div style={{ background: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '24px', display: 'flex', alignItems: 'center', gap: '24px' }}>
                <div style={{ position: 'relative' }}>
                    <div style={{ width: '90px', height: '90px', borderRadius: '50%', background: '#db2777', color: '#fff', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '32px', fontWeight: '500' }}>
                        {empData.name ? empData.name.split(' ').map(n=>n[0]).join('').substring(0,2).toUpperCase() : 'EMP'}
                    </div>
                    <div style={{ position: 'absolute', bottom: '0', right: '0', background: '#fff', borderRadius: '50%', padding: '4px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#64748b', cursor: 'pointer' }}>
                        <Camera size={14} />
                    </div>
                </div>
                <div style={{ flex: 1 }}>
                    <h3 style={{ margin: '0 0 4px 0', fontSize: '24px', fontWeight: '500', color: '#0f172a' }}>{empData.name?.toUpperCase()}</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#64748b', fontWeight: '500', marginBottom: '8px' }}>
                        <div style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#64748b' }}></div>
                        {empData.department?.toUpperCase() || 'OPERATIONS'}
                    </div>
                    <div style={{ fontSize: '12px', color: '#db2777', fontWeight: '500', textTransform: 'uppercase' }}>
                        EMPLOYEE ID: {empData.id} | JOINED: {empData.doj}
                    </div>
                </div>
            </div>

            {/* Info Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                {/* Employment Details */}
                <div style={{ ...T.card, display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div style={{ fontSize: '12px', fontWeight: '500', color: '#0f172a', textTransform: 'uppercase' }}>Employment Details</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                        <div>
                            <div style={{ fontSize: '10px', color: '#64748b', fontWeight: '500', marginBottom: '4px' }}>REPORTING MANAGER</div>
                            <div style={{ fontSize: '13px', color: '#0f172a', fontWeight: '500' }}>{empData.manager?.toUpperCase() || '-'}</div>
                        </div>
                        <div>
                            <div style={{ fontSize: '10px', color: '#64748b', fontWeight: '500', marginBottom: '4px' }}>WORK SHIFT</div>
                            <div style={{ fontSize: '13px', color: '#0f172a', fontWeight: '500' }}>{empData.profile?.shift_name?.toUpperCase() || 'GENERAL (09:00 - 18:00)'}</div>
                        </div>
                        <div>
                            <div style={{ fontSize: '10px', color: '#64748b', fontWeight: '500', marginBottom: '4px' }}>PROBATION STATUS</div>
                            <div style={{ fontSize: '13px', color: '#16a34a', fontWeight: '500' }}>{(empData.profile?.emp_status === 'A' ? 'CONFIRMED' : 'PROBATION')}</div>
                        </div>
                        <div>
                            <div style={{ fontSize: '10px', color: '#64748b', fontWeight: '500', marginBottom: '4px' }}>NOTICE PERIOD</div>
                            <div style={{ fontSize: '13px', color: '#0f172a', fontWeight: '500' }}>30 DAYS</div>
                        </div>
                        <div>
                            <div style={{ fontSize: '10px', color: '#64748b', fontWeight: '500', marginBottom: '4px' }}>UAN NUMBER</div>
                            <div style={{ fontSize: '13px', color: '#0f172a', fontWeight: '500' }}>{empData.profile?.uan_number || '-'}</div>
                        </div>
                        <div>
                            <div style={{ fontSize: '10px', color: '#64748b', fontWeight: '500', marginBottom: '4px' }}>ESIC NUMBER</div>
                            <div style={{ fontSize: '13px', color: '#0f172a', fontWeight: '500' }}>{empData.profile?.esic_number || '-'}</div>
                        </div>
                    </div>
                </div>

                {/* Bank & Financial Info */}
                <div style={{ ...T.card, display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div style={{ fontSize: '12px', fontWeight: '500', color: '#0f172a', textTransform: 'uppercase' }}>Bank & Financial Info</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid #f1f5f9', paddingBottom: '16px' }}>
                        <div>
                            <div style={{ fontSize: '10px', color: '#64748b', fontWeight: '500', marginBottom: '4px' }}>SALARY BANK ACCOUNT</div>
                            <div style={{ fontSize: '13px', color: '#0f172a', fontWeight: '500' }}>{empData.profile?.bank_name?.toUpperCase() || '-'}</div>
                        </div>
                        <div style={{ fontSize: '10px', background: '#dcfce7', color: '#16a34a', padding: '2px 8px', borderRadius: '4px', fontWeight: '500' }}>ACTIVE</div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                        <div>
                            <div style={{ fontSize: '10px', color: '#64748b', fontWeight: '500', marginBottom: '4px' }}>ACCOUNT NUMBER</div>
                            <div style={{ fontSize: '13px', color: '#0f172a', fontWeight: '500' }}>{empData.profile?.bank_account_no || '-'}</div>
                        </div>
                        <div>
                            <div style={{ fontSize: '10px', color: '#64748b', fontWeight: '500', marginBottom: '4px' }}>IFSC CODE</div>
                            <div style={{ fontSize: '13px', color: '#0f172a', fontWeight: '500' }}>{empData.profile?.ifsc_code || '-'}</div>
                        </div>
                        <div>
                            <div style={{ fontSize: '10px', color: '#64748b', fontWeight: '500', marginBottom: '4px' }}>PF UAN</div>
                            <div style={{ fontSize: '13px', color: '#0f172a', fontWeight: '500' }}>{empData.profile?.uan_number || '-'}</div>
                        </div>
                        <div>
                            <div style={{ fontSize: '10px', color: '#64748b', fontWeight: '500', marginBottom: '4px' }}>ESIC NUMBER</div>
                            <div style={{ fontSize: '13px', color: '#0f172a', fontWeight: '500' }}>{empData.profile?.esic_number || '-'}</div>
                        </div>
                    </div>
                </div>

                {/* Personal & Contact Details */}
                <div style={{ ...T.card, display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div style={{ fontSize: '12px', fontWeight: '500', color: '#0f172a', textTransform: 'uppercase' }}>Personal & Contact Details</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                        <div>
                            <div style={{ fontSize: '10px', color: '#64748b', fontWeight: '500', marginBottom: '4px' }}>PHONE NUMBER</div>
                            <div style={{ fontSize: '13px', color: '#0f172a', fontWeight: '500' }}>{empData.profile?.mobile_no || empData.profile?.personal_mobile || '-'}</div>
                        </div>
                        <div>
                            <div style={{ fontSize: '10px', color: '#64748b', fontWeight: '500', marginBottom: '4px' }}>EMAIL ADDRESS</div>
                            <div style={{ fontSize: '13px', color: '#0f172a', fontWeight: '500' }}>{empData.profile?.official_email?.toUpperCase() || empData.profile?.personal_email?.toUpperCase() || '-'}</div>
                        </div>
                        <div>
                            <div style={{ fontSize: '10px', color: '#64748b', fontWeight: '500', marginBottom: '4px' }}>DATE OF BIRTH</div>
                            <div style={{ fontSize: '13px', color: '#0f172a', fontWeight: '500' }}>{empData.profile?.dob ? new Date(empData.profile.dob).toLocaleDateString('en-IN', {day:'2-digit', month:'short', year:'numeric'}).toUpperCase() : '-'}</div>
                        </div>
                        <div>
                            <div style={{ fontSize: '10px', color: '#64748b', fontWeight: '500', marginBottom: '4px' }}>BLOOD GROUP & MARITAL</div>
                            <div style={{ fontSize: '13px', color: '#0f172a', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <span style={{ color: '#ef4444', fontWeight: '500' }}>{empData.profile?.blood_group || 'O+'}</span>
                                <div style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#64748b' }}></div>
                                <span>{empData.profile?.marital_status?.toUpperCase() || '-'}</span>
                            </div>
                        </div>
                        <div>
                            <div style={{ fontSize: '10px', color: '#64748b', fontWeight: '500', marginBottom: '4px' }}>EMERGENCY CONTACT</div>
                            <div style={{ fontSize: '13px', color: '#0f172a', fontWeight: '500' }}>{empData.profile?.emergency_contact || '-'}</div>
                        </div>
                        <div>
                            <div style={{ fontSize: '10px', color: '#64748b', fontWeight: '500', marginBottom: '4px' }}>PERMANENT ADDRESS</div>
                            <div style={{ fontSize: '13px', color: '#0f172a', fontWeight: '500', lineHeight: '1.4' }}>{empData.profile?.permanent_address || '-'}</div>
                        </div>
                    </div>
                </div>

                {/* KYC & Documents */}
                <div style={{ ...T.card, display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div style={{ fontSize: '12px', fontWeight: '500', color: '#0f172a', textTransform: 'uppercase' }}>KYC & Documents</div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '16px', borderBottom: '1px solid #f1f5f9' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                            <div style={{ background: '#fef3c7', padding: '12px', borderRadius: '8px', color: '#d97706', display: 'flex' }}><FileText size={18} /></div>
                            <div>
                                <div style={{ fontSize: '12px', fontWeight: '500', color: '#0f172a' }}>PAN CARD</div>
                                <div style={{ fontSize: '11px', color: '#64748b' }}>{empData.profile?.pan_number || '-'}</div>
                            </div>
                        </div>
                        <div style={{ fontSize: '10px', background: '#dcfce7', color: '#16a34a', padding: '2px 8px', borderRadius: '4px', fontWeight: '500' }}>VERIFIED</div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '16px', borderBottom: '1px solid #f1f5f9' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                            <div style={{ background: '#e0e7ff', padding: '12px', borderRadius: '8px', color: '#4338ca', display: 'flex' }}><FileText size={18} /></div>
                            <div>
                                <div style={{ fontSize: '12px', fontWeight: '500', color: '#0f172a' }}>AADHAR CARD</div>
                                <div style={{ fontSize: '11px', color: '#64748b' }}>{empData.profile?.aadhar_number ? empData.profile.aadhar_number.replace(/(.{4})/g, '$1-').slice(0,-1) : '-'}</div>
                            </div>
                        </div>
                        <div style={{ fontSize: '10px', background: '#dcfce7', color: '#16a34a', padding: '2px 8px', borderRadius: '4px', fontWeight: '500' }}>VERIFIED</div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                            <div style={{ background: '#f3e8ff', padding: '12px', borderRadius: '8px', color: '#7e22ce', display: 'flex' }}><FileText size={18} /></div>
                            <div>
                                <div style={{ fontSize: '12px', fontWeight: '500', color: '#0f172a' }}>UAN DOCUMENT</div>
                                <div style={{ fontSize: '11px', color: '#64748b' }}>EPFO E-PASSBOOK</div>
                            </div>
                        </div>
                        <div style={{ fontSize: '10px', background: '#dcfce7', color: '#16a34a', padding: '2px 8px', borderRadius: '4px', fontWeight: '500' }}>VERIFIED</div>
                    </div>

                </div>
            </div>

            {/* Salary Structure Card (Full Width) */}
            <div style={{ ...T.card, display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: '16px' }}>
                    <div style={{ fontSize: '12px', fontWeight: '500', color: '#0f172a', textTransform: 'uppercase' }}>Salary & Compensation Structure</div>
                    <div style={{ fontSize: '10px', background: '#fce7f3', color: '#db2777', padding: '4px 10px', borderRadius: '20px', fontWeight: '500' }}>ANNUAL CTC: ₹ {Number(empData.profile?.salary?.ctc_annual || 0).toLocaleString('en-IN')}</div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px' }}>
                    {/* Earnings Section */}
                    <div>
                        <div style={{ fontSize: '11px', fontWeight: '500', color: '#16a34a', marginBottom: '16px', textTransform: 'uppercase' }}>Earnings (Monthly)</div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                                <span style={{ color: '#64748b', fontWeight: '500' }}>Basic Salary</span>
                                <span style={{ color: '#0f172a', fontWeight: '500' }}>₹ {Number(empData.profile?.salary?.basic || 0).toLocaleString('en-IN')}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                                <span style={{ color: '#64748b', fontWeight: '500' }}>House Rent Allowance (HRA)</span>
                                <span style={{ color: '#0f172a', fontWeight: '500' }}>₹ {Number(empData.profile?.salary?.hra || 0).toLocaleString('en-IN')}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                                <span style={{ color: '#64748b', fontWeight: '500' }}>Conveyance</span>
                                <span style={{ color: '#0f172a', fontWeight: '500' }}>₹ {Number(empData.profile?.salary?.conveyance || 0).toLocaleString('en-IN')}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                                <span style={{ color: '#64748b', fontWeight: '500' }}>Medical Allowance</span>
                                <span style={{ color: '#0f172a', fontWeight: '500' }}>₹ {Number(empData.profile?.salary?.medical_allow || 0).toLocaleString('en-IN')}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                                <span style={{ color: '#64748b', fontWeight: '500' }}>Special Allowance</span>
                                <span style={{ color: '#0f172a', fontWeight: '500' }}>₹ {Number(empData.profile?.salary?.special_allow || 0).toLocaleString('en-IN')}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', borderTop: '1px dashed #e2e8f0', paddingTop: '12px', marginTop: '4px' }}>
                                <span style={{ color: '#0f172a', fontWeight: '500' }}>Gross Monthly Salary</span>
                                <span style={{ color: '#16a34a', fontWeight: '500' }}>₹ {Number(empData.profile?.salary?.gross_salary || 0).toLocaleString('en-IN')}</span>
                            </div>
                        </div>
                    </div>

                    {/* Deductions Section */}
                    <div>
                        <div style={{ fontSize: '11px', fontWeight: '500', color: '#ef4444', marginBottom: '16px', textTransform: 'uppercase' }}>Deductions & Contributions (Monthly)</div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                                <span style={{ color: '#64748b', fontWeight: '500' }}>EPF (Employee Contribution)</span>
                                <span style={{ color: '#0f172a', fontWeight: '500' }}>₹ {Number(empData.profile?.salary?.pf_employee || 0).toLocaleString('en-IN')}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                                <span style={{ color: '#64748b', fontWeight: '500' }}>ESI (Employee Contribution)</span>
                                <span style={{ color: '#0f172a', fontWeight: '500' }}>₹ {Number(empData.profile?.salary?.esi_employee || 0).toLocaleString('en-IN')}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                                <span style={{ color: '#64748b', fontWeight: '500' }}>Professional Tax (PT)</span>
                                <span style={{ color: '#0f172a', fontWeight: '500' }}>₹ {Number(empData.profile?.salary?.pt || 0).toLocaleString('en-IN')}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                                <span style={{ color: '#64748b', fontWeight: '500' }}>TDS (Estimated)</span>
                                <span style={{ color: '#0f172a', fontWeight: '500' }}>₹ {Number(empData.profile?.salary?.tds_monthly || 0).toLocaleString('en-IN')}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', borderTop: '1px dashed #e2e8f0', paddingTop: '12px', marginTop: '30px' }}>
                                <span style={{ color: '#0f172a', fontWeight: '500' }}>Total Deductions</span>
                                <span style={{ color: '#ef4444', fontWeight: '500' }}>₹ {Number((empData.profile?.salary?.pf_employee || 0) + (empData.profile?.salary?.esi_employee || 0) + (empData.profile?.salary?.pt || 0) + (empData.profile?.salary?.tds_monthly || 0)).toLocaleString('en-IN')}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                    <div>
                        <div style={{ fontSize: '12px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase' }}>Net Take Home Salary</div>
                        <div style={{ fontSize: '10px', color: '#94a3b8', marginTop: '2px' }}>Gross Salary - Total Deductions</div>
                    </div>
                    <div style={{ fontSize: '24px', color: '#10b981', fontWeight: '500' }}>
                        ₹ {Number(empData.profile?.salary?.net_salary || 0).toLocaleString('en-IN')} <span style={{ fontSize: '12px', color: '#64748b', fontWeight: '500' }}>/ month</span>
                    </div>
                </div>
            </div>

        </div>
    );
}
