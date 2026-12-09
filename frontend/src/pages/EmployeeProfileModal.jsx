import React, { useState, useEffect } from 'react';
import { X, User, IndianRupee, Save, Briefcase, FileText, CheckCircle, Calculator, Camera } from 'lucide-react';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';

export default function EmployeeProfileModal({ employee, onClose }) {
    const [activeTab, setActiveTab] = useState('structure');
    
    // Earnings (Monthly)
    const [basic, setBasic] = useState(25000);
    const [hra, setHra] = useState(12500);
    const [conveyance, setConveyance] = useState(1600);
    const [medical, setMedical] = useState(1250);
    const [special, setSpecial] = useState(19650);
    const [incentive, setIncentive] = useState(0); // Monthly Incentives

    // Employee Deductions (Monthly)
    const [pf, setPf] = useState(1800); // 12% of basic usually
    const [pt, setPt] = useState(200);
    const [tds, setTds] = useState(1500);
    
    // Annual/CTC Components
    const [annualBonus, setAnnualBonus] = useState(50000); // Variable/Diwali Bonus
    const [leaveEncashment, setLeaveEncashment] = useState(10000); // Leave Encashment Provision

    // Login Creation States
    const [createLogin, setCreateLogin] = useState(false);
    const [userId, setUserId] = useState('');
    const [password, setPassword] = useState('');
    const [userIdError, setUserIdError] = useState('');
    
    // Simulated existing users in DB
    const existingUsers = ['admin', 'rajesh01', 'accounts', 'amit'];

    const handleUserIdChange = (e) => {
        const val = e.target.value.toLowerCase();
        setUserId(val);
        if (existingUsers.includes(val)) {
            setUserIdError('User ID already taken! Try another.');
        } else {
            setUserIdError('');
        }
    };

    const grossEarnings = basic + hra + conveyance + medical + special + incentive;
    const totalDeductions = pf + pt + tds;
    const netSalary = grossEarnings - totalDeductions; // What employee takes home

    // Employer Contributions (CTC calculation)
    const employerPf = pf; // Usually matches employee contribution
    const gratuity = Math.round(basic * 0.0481); // Gratuity as per Govt norms (4.81% of basic approx 15/26 days)
    
    const ctcMonthly = grossEarnings + employerPf + gratuity;
    const ctcAnnual = (ctcMonthly * 12) + annualBonus + leaveEncashment;

    const handleSave = () => {
        toast.promise(
            new Promise(resolve => setTimeout(resolve, 1200)),
            {
                loading: 'Updating Salary Structure & CTC...',
                success: 'Salary Structure Updated Successfully!',
                error: 'Failed to update.'
            }
        );
        setTimeout(onClose, 1500);
    };

    const inputStyle = { padding: '6px 10px', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '13px', outline: 'none', width: '100%', boxSizing: 'border-box', textAlign: 'right', fontWeight: 500, color: '#0f172a' };
    const labelStyle = { display: 'block', fontSize: '12px', fontWeight: 500, color: '#475569', marginBottom: '4px' };
    const tabStyle = (isActive) => ({
        padding: '10px 20px', background: isActive ? '#f8fafc' : '#fff', color: isActive ? '#4f46e5' : '#64748b', 
        border: 'none', borderRadius: '4px 4px 0 0', fontWeight: 500, cursor: 'pointer', fontSize: '13px', 
        display: 'flex', alignItems: 'center', gap: '8px', borderBottom: isActive ? '3px solid #4f46e5' : '1px solid #cbd5e1'
    });

    const [branches, setBranches] = useState([]);
    useEffect(() => {
        const token = localStorage.getItem('token');
        fetch('/api/hr-masters/branches', { headers: { Authorization: 'Bearer ' + token } })
            .then(r => r.json()).then(res => { if (res.success) setBranches(res.data || []); })
            .catch(() => {});
    }, []);

    return (
        <div className="tw:p-[20px] tw:fixed tw:top-[70px] tw:left-0 tw:right-0 tw:bottom-0 tw:bg-[rgba(0,0,0,0.6)] tw:flex tw:justify-center tw:items-center tw:z-[1000]">
            <div className="tw:bg-white tw:w-full tw:max-w-[1000px] tw:rounded-card tw:flex tw:flex-col tw:[box-shadow:0_20px_25px_-5px_rgba(0,0,0,0.2)] tw:overflow-hidden">
                
                {/* Header */}
                <div className="tw:py-[20px] tw:px-[24px] tw:bg-[#0f172a] tw:text-white tw:flex tw:justify-between tw:items-start">
                    <div className="tw:flex tw:gap-[16px] tw:items-center">
                        <div className="tw:relative tw:w-[64px] tw:h-[64px] tw:bg-[#4f46e5] tw:rounded-[50%] tw:flex tw:justify-center tw:items-center tw:cursor-pointer tw:overflow-hidden tw:[group:photo] tw:[border:2px_solid_#334155]">
                            <User size={32} color="#fff" />
                            <div className="tw:p-[4px] tw:absolute tw:bottom-0 tw:left-0 tw:right-0 tw:bg-[rgba(0,0,0,0.6)] tw:flex tw:justify-center tw:items-center">
                                <Camera size={14} color="#fff"/>
                            </div>
                        </div>
                        <div>
                            <h2 className="tw:mx-0 tw:mt-0 tw:mb-[4px] tw:text-[20px]">{employee?.name || 'New Employee'}</h2>
                            <div className="tw:flex tw:gap-[12px] tw:text-[13px] tw:text-[#cbd5e1]">
                                <span className="tw:flex tw:items-center tw:gap-[4px]"><Briefcase size={14}/> {employee?.role || 'Designation'}</span>
                                <span>|</span>
                                <span>EMP ID: {employee?.id || 'AUTO'}</span>
                            </div>
                        </div>
                    </div>
                    <button onClick={onClose} className="tw:[background:none] tw:text-[#94a3b8] tw:cursor-pointer tw:[border:none]"><X size={24}/></button>
                </div>

                {/* Tabs */}
                <div className="tw:px-[24px] tw:pt-[16px] tw:pb-0 tw:flex tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">
                    <button onClick={() => setActiveTab('details')} className={cn('tw:py-[10px] tw:px-[20px] tw:rounded-[4px_4px_0_0] tw:font-medium tw:cursor-pointer tw:text-[13px] tw:flex tw:items-center tw:gap-[8px] tw:[border-top:none] tw:[border-right:none] tw:[border-left:none]', activeTab === 'details' ? 'tw:bg-[#f8fafc] tw:text-[#4f46e5] tw:[border-bottom:3px_solid_#4f46e5]' : 'tw:bg-white tw:text-[#64748b] tw:[border-bottom:1px_solid_#cbd5e1]')}><FileText size={16}/> Personal & Bank Info</button>
                    <button onClick={() => setActiveTab('structure')} className={cn('tw:py-[10px] tw:px-[20px] tw:rounded-[4px_4px_0_0] tw:font-medium tw:cursor-pointer tw:text-[13px] tw:flex tw:items-center tw:gap-[8px] tw:[border-top:none] tw:[border-right:none] tw:[border-left:none]', activeTab === 'structure' ? 'tw:bg-[#f8fafc] tw:text-[#4f46e5] tw:[border-bottom:3px_solid_#4f46e5]' : 'tw:bg-white tw:text-[#64748b] tw:[border-bottom:1px_solid_#cbd5e1]')}><IndianRupee size={16}/> Salary Structure & CTC</button>
                </div>

                {/* Body */}
                <div className="tw:p-[24px] tw:bg-white tw:h-[550px] tw:overflow-y-auto">
                    
                    {activeTab === 'details' && (
                        <div className="tw:grid tw:grid-cols-[1fr_1fr_1fr] tw:gap-[24px]">
                            {/* Personal Information */}
                            <div>
                                <h4 className="tw:mx-0 tw:mt-0 tw:mb-[16px] tw:pb-[8px] tw:[border-bottom:1px_solid_#e2e8f0]">Personal Info</h4>
                                <label className="tw:block">Date of Birth</label>
                                <input type="date" className="tw:mb-[12px] tw:py-[6px] tw:px-[10px] tw:text-[13px] tw:[outline:none] tw:w-full tw:box-border tw:font-medium tw:text-[#0f172a] tw:text-left" />
                                
                                <label className="tw:block">Gender</label>
                                <select className="tw:mb-[12px] tw:py-[6px] tw:px-[10px] tw:text-[13px] tw:[outline:none] tw:w-full tw:box-border tw:font-medium tw:text-[#0f172a] tw:text-left">
                                    <option>Male</option>
                                    <option>Female</option>
                                    <option>Other</option>
                                </select>
                                
                                <label className="tw:block">Father / Husband Name</label>
                                <input type="text" className="tw:mb-[12px] tw:py-[6px] tw:px-[10px] tw:text-[13px] tw:[outline:none] tw:w-full tw:box-border tw:font-medium tw:text-[#0f172a] tw:text-left" />

                                <label className="tw:block">Current Address</label>
                                <textarea rows={3} className="tw:mb-[12px] tw:py-[6px] tw:px-[10px] tw:text-[13px] tw:[outline:none] tw:w-full tw:box-border tw:font-medium tw:text-[#0f172a] tw:text-left"></textarea>
                            </div>

                            {/* Official Information */}
                            <div>
                                <h4 className="tw:mx-0 tw:mt-0 tw:mb-[16px] tw:pb-[8px] tw:[border-bottom:1px_solid_#e2e8f0]">Official Details</h4>
                                
                                <label className="tw:block">Employee Branch</label>
                                <select className="tw:mb-[12px] tw:py-[6px] tw:px-[10px] tw:text-[13px] tw:[outline:none] tw:w-full tw:box-border tw:font-medium tw:text-[#0f172a] tw:text-left">
                                    {branches.length > 0 ? branches.map(b => <option key={b.branch_id} value={b.branch_id}>{b.branch_name}</option>) : <option value="" disabled>Loading branches...</option>}
                                </select>

                                <label className="tw:block">Reporting Manager</label>
                                <select className="tw:mb-[12px] tw:py-[6px] tw:px-[10px] tw:text-[13px] tw:[outline:none] tw:w-full tw:box-border tw:font-medium tw:text-[#0f172a] tw:text-left">
                                    <option>Rajesh Kumar (Branch Manager)</option>
                                    <option>Director</option>
                                </select>

                                <label className="tw:block">Date of Joining</label>
                                <input type="date" className="tw:mb-[12px] tw:py-[6px] tw:px-[10px] tw:text-[13px] tw:[outline:none] tw:w-full tw:box-border tw:font-medium tw:text-[#0f172a] tw:text-left" />
                                
                                <label className="tw:block">Employment Status</label>
                                <select className="tw:mb-[12px] tw:py-[6px] tw:px-[10px] tw:text-[13px] tw:[outline:none] tw:w-full tw:box-border tw:font-medium tw:text-[#0f172a] tw:text-left">
                                    <option>Active / Confirmed</option>
                                    <option>Probation</option>
                                    <option>Notice Period</option>
                                    <option>Resigned</option>
                                </select>

                                <label className="tw:block">Date of Full & Final (FnF)</label>
                                <input type="date" className="tw:mb-[12px] tw:py-[6px] tw:px-[10px] tw:text-[13px] tw:[outline:none] tw:w-full tw:box-border tw:font-medium tw:text-[#0f172a] tw:text-left" />
                                
                                {/* User Management Mapping */}
                                <div className="tw:mt-[16px] tw:p-[16px] tw:bg-[#f0f9ff] tw:rounded-card tw:border tw:border-solid tw:border-[#bae6fd]">
                                    <label className="tw:flex tw:items-center tw:gap-[8px] tw:cursor-pointer">
                                        <input type="checkbox" checked={createLogin} onChange={e => setCreateLogin(e.target.checked)} />
                                        Create Portal Login?
                                    </label>
                                    
                                    {createLogin && (
                                        <div className="tw:mt-[16px]">
                                            <label className="tw:block">Custom User ID</label>
                                            <input type="text" value={userId} onChange={handleUserIdChange} placeholder="e.g. rajesh01" className={cn('tw:mb-[4px] tw:py-[6px] tw:px-[10px] tw:text-[13px] tw:[outline:none] tw:w-full tw:box-border tw:font-medium tw:text-[#0f172a] tw:text-left', userIdError && '')} />
                                            {userIdError && <div className="tw:mb-[12px] tw:text-[12px] tw:text-[#ef4444] tw:font-medium">{userIdError}</div>}
                                            {!userIdError && <div className="tw:mb-[12px]"></div>}

                                            <label className="tw:block">Temporary Password</label>
                                            <input type="text" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Auto-generated if left blank" className="tw:py-[6px] tw:px-[10px] tw:text-[13px] tw:[outline:none] tw:w-full tw:box-border tw:font-medium tw:text-[#0f172a] tw:text-left" />
                                        </div>
                                    )}
                                </div>
                            </div>
                            
                            {/* Statutory, Bank & Documents */}
                            <div>
                                <h4 className="tw:mx-0 tw:mt-0 tw:mb-[16px] tw:pb-[8px] tw:[border-bottom:1px_solid_#e2e8f0]">Statutory & KYC</h4>
                                
                                <label className="tw:block">PAN Number</label>
                                <input type="text" placeholder="ABCDE1234F" className="tw:mb-[12px] tw:py-[6px] tw:px-[10px] tw:text-[13px] tw:[outline:none] tw:w-full tw:box-border tw:font-medium tw:text-[#0f172a] tw:text-left" />
                                
                                <div className="tw:grid tw:grid-cols-[1fr_1fr] tw:gap-[12px]">
                                    <div>
                                        <label className="tw:block">UAN Number (PF)</label>
                                        <input type="text" className="tw:mb-[12px] tw:py-[6px] tw:px-[10px] tw:text-[13px] tw:[outline:none] tw:w-full tw:box-border tw:font-medium tw:text-[#0f172a] tw:text-left" />
                                    </div>
                                    <div>
                                        <label className="tw:block">ESIC Number</label>
                                        <input type="text" className="tw:mb-[12px] tw:py-[6px] tw:px-[10px] tw:text-[13px] tw:[outline:none] tw:w-full tw:box-border tw:font-medium tw:text-[#0f172a] tw:text-left" />
                                    </div>
                                </div>

                                <div className="tw:grid tw:grid-cols-[1fr_1fr] tw:gap-[12px]">
                                    <div>
                                        <label className="tw:block">Bank A/c No</label>
                                        <input type="text" className="tw:mb-[12px] tw:py-[6px] tw:px-[10px] tw:text-[13px] tw:[outline:none] tw:w-full tw:box-border tw:font-medium tw:text-[#0f172a] tw:text-left" />
                                    </div>
                                    <div>
                                        <label className="tw:block">IFSC Code</label>
                                        <input type="text" className="tw:mb-[12px] tw:py-[6px] tw:px-[10px] tw:text-[13px] tw:[outline:none] tw:w-full tw:box-border tw:font-medium tw:text-[#0f172a] tw:text-left" />
                                    </div>
                                </div>

                                <h4 className="tw:mx-0 tw:mt-[16px] tw:mb-[8px] tw:text-[13px] tw:text-[#475569]">Document Uploads</h4>
                                <button className="tw:p-[8px] tw:w-full tw:bg-[#f8fafc] tw:rounded-[4px] tw:cursor-pointer tw:text-[12px] tw:flex tw:items-center tw:justify-center tw:gap-[8px] tw:border tw:border-dashed tw:border-[#94a3b8]">
                                    <Camera size={14}/> Upload Aadhar / PAN / Cancelled Cheque
                                </button>
                            </div>
                        </div>
                    )}

                    {activeTab === 'structure' && (
                        <div>
                            <div className="tw:mb-[24px] tw:py-[12px] tw:px-[16px] tw:bg-[#fef3c7] tw:rounded-[6px] tw:text-[13px] tw:text-[#92400e] tw:flex tw:items-center tw:gap-[8px] tw:border tw:border-solid tw:border-[#fde68a]">
                                <CheckCircle size={16}/> Define Monthly Salary & Annual Perks. CTC (Cost to Company) will auto-calculate as per Govt rules (Gratuity & Employer PF).
                            </div>

                            <div className="tw:grid tw:grid-cols-[1fr_1fr_1fr] tw:gap-[32px]">
                                
                                {/* 1. Earnings Column */}
                                <div>
                                    <h4 className="tw:mx-0 tw:mt-0 tw:mb-[16px] tw:pb-[8px] tw:text-[#16a34a] tw:text-[15px] tw:[border-bottom:2px_solid_#bbf7d0]">Earnings (Gross Pay)</h4>
                                    
                                    <div className="tw:mb-[12px] tw:flex tw:items-center tw:justify-between">
                                        <label className="tw:block">Basic Pay</label>
                                        <div className="tw:w-[120px]"><input type="number" value={basic} onChange={e=>setBasic(Number(e.target.value))} className="tw:py-[6px] tw:px-[10px] tw:text-[13px] tw:[outline:none] tw:w-full tw:box-border tw:text-right tw:font-medium tw:text-[#0f172a]" /></div>
                                    </div>
                                    <div className="tw:mb-[12px] tw:flex tw:items-center tw:justify-between">
                                        <label className="tw:block">HRA</label>
                                        <div className="tw:w-[120px]"><input type="number" value={hra} onChange={e=>setHra(Number(e.target.value))} className="tw:py-[6px] tw:px-[10px] tw:text-[13px] tw:[outline:none] tw:w-full tw:box-border tw:text-right tw:font-medium tw:text-[#0f172a]" /></div>
                                    </div>
                                    <div className="tw:mb-[12px] tw:flex tw:items-center tw:justify-between">
                                        <label className="tw:block">Conveyance</label>
                                        <div className="tw:w-[120px]"><input type="number" value={conveyance} onChange={e=>setConveyance(Number(e.target.value))} className="tw:py-[6px] tw:px-[10px] tw:text-[13px] tw:[outline:none] tw:w-full tw:box-border tw:text-right tw:font-medium tw:text-[#0f172a]" /></div>
                                    </div>
                                    <div className="tw:mb-[12px] tw:flex tw:items-center tw:justify-between">
                                        <label className="tw:block">Medical</label>
                                        <div className="tw:w-[120px]"><input type="number" value={medical} onChange={e=>setMedical(Number(e.target.value))} className="tw:py-[6px] tw:px-[10px] tw:text-[13px] tw:[outline:none] tw:w-full tw:box-border tw:text-right tw:font-medium tw:text-[#0f172a]" /></div>
                                    </div>
                                    <div className="tw:mb-[12px] tw:flex tw:items-center tw:justify-between">
                                        <label className="tw:block">Special Allow.</label>
                                        <div className="tw:w-[120px]"><input type="number" value={special} onChange={e=>setSpecial(Number(e.target.value))} className="tw:py-[6px] tw:px-[10px] tw:text-[13px] tw:[outline:none] tw:w-full tw:box-border tw:text-right tw:font-medium tw:text-[#0f172a]" /></div>
                                    </div>
                                    <div className="tw:mb-[12px] tw:flex tw:items-center tw:justify-between">
                                        <label className="tw:block">Monthly Incentives</label>
                                        <div className="tw:w-[120px]"><input type="number" value={incentive} onChange={e=>setIncentive(Number(e.target.value))} className="tw:py-[6px] tw:px-[10px] tw:text-[13px] tw:[outline:none] tw:w-full tw:box-border tw:text-right tw:font-medium tw:text-[#0f172a]" /></div>
                                    </div>
                                    <div className="tw:mt-[20px] tw:p-[12px] tw:flex tw:items-center tw:justify-between tw:bg-[#f0fdf4] tw:rounded-[4px] tw:border tw:border-solid tw:border-[#bbf7d0]">
                                        <span className="tw:font-medium tw:text-[#166534] tw:text-[13px]">Gross Monthly</span>
                                        <span className="tw:text-[15px] tw:font-medium tw:text-[#166534]">₹ {grossEarnings.toLocaleString()}</span>
                                    </div>
                                </div>

                                {/* 2. Deductions Column */}
                                <div>
                                    <h4 className="tw:mx-0 tw:mt-0 tw:mb-[16px] tw:pb-[8px] tw:text-[#dc2626] tw:text-[15px] tw:[border-bottom:2px_solid_#fecaca]">Deductions (Employee)</h4>
                                    
                                    <div className="tw:mb-[12px] tw:flex tw:items-center tw:justify-between">
                                        <label className="tw:block">PF (12%)</label>
                                        <div className="tw:w-[120px]"><input type="number" value={pf} onChange={e=>setPf(Number(e.target.value))} className="tw:py-[6px] tw:px-[10px] tw:text-[13px] tw:[outline:none] tw:w-full tw:box-border tw:text-right tw:font-medium tw:text-[#dc2626]" /></div>
                                    </div>
                                    <div className="tw:mb-[12px] tw:flex tw:items-center tw:justify-between">
                                        <label className="tw:block">Prof. Tax (PT)</label>
                                        <div className="tw:w-[120px]"><input type="number" value={pt} onChange={e=>setPt(Number(e.target.value))} className="tw:py-[6px] tw:px-[10px] tw:text-[13px] tw:[outline:none] tw:w-full tw:box-border tw:text-right tw:font-medium tw:text-[#dc2626]" /></div>
                                    </div>
                                    <div className="tw:mb-[12px] tw:flex tw:items-center tw:justify-between">
                                        <label className="tw:block">Income Tax (TDS)</label>
                                        <div className="tw:w-[120px]"><input type="number" value={tds} onChange={e=>setTds(Number(e.target.value))} className="tw:py-[6px] tw:px-[10px] tw:text-[13px] tw:[outline:none] tw:w-full tw:box-border tw:text-right tw:font-medium tw:text-[#dc2626]" /></div>
                                    </div>
                                    <div className="tw:mt-[75px] tw:p-[12px] tw:flex tw:items-center tw:justify-between tw:bg-[#fef2f2] tw:rounded-[4px] tw:border tw:border-solid tw:border-[#fecaca]">
                                        <span className="tw:font-medium tw:text-[#991b1b] tw:text-[13px]">Total Deductions</span>
                                        <span className="tw:text-[15px] tw:font-medium tw:text-[#991b1b]">₹ {totalDeductions.toLocaleString()}</span>
                                    </div>
                                </div>

                                {/* 3. CTC & Employer Cost Column */}
                                <div>
                                    <h4 className="tw:mx-0 tw:mt-0 tw:mb-[16px] tw:pb-[8px] tw:text-[#4f46e5] tw:text-[15px] tw:[border-bottom:2px_solid_#c7d2fe]">CTC & Employer Cost</h4>
                                    
                                    <div className="tw:mb-[12px] tw:flex tw:items-center tw:justify-between">
                                        <label className="tw:block">Employer PF (12%)</label>
                                        <div className="tw:w-[120px]"><input type="number" value={employerPf} readOnly className="tw:py-[6px] tw:px-[10px] tw:text-[13px] tw:[outline:none] tw:w-full tw:box-border tw:text-right tw:font-medium tw:text-[#0f172a] tw:bg-[#f1f5f9] tw:focus:bg-white" /></div>
                                    </div>
                                    <div className="tw:mb-[12px] tw:flex tw:items-center tw:justify-between">
                                        <label className="tw:flex tw:flex-col">Gratuity <span>(4.81% of Basic)</span></label>
                                        <div className="tw:w-[120px]"><input type="number" value={gratuity} readOnly className="tw:py-[6px] tw:px-[10px] tw:text-[13px] tw:[outline:none] tw:w-full tw:box-border tw:text-right tw:font-medium tw:text-[#0f172a] tw:bg-[#f1f5f9] tw:focus:bg-white" /></div>
                                    </div>
                                    <div className="tw:mb-[12px] tw:flex tw:items-center tw:justify-between">
                                        <label className="tw:block">Variable Bonus (Annual)</label>
                                        <div className="tw:w-[120px]"><input type="number" value={annualBonus} onChange={e=>setAnnualBonus(Number(e.target.value))} className="tw:py-[6px] tw:px-[10px] tw:text-[13px] tw:[outline:none] tw:w-full tw:box-border tw:text-right tw:font-medium tw:text-[#0f172a]" /></div>
                                    </div>
                                    <div className="tw:mb-[12px] tw:flex tw:items-center tw:justify-between">
                                        <label className="tw:block">Leave Encashment (Annual)</label>
                                        <div className="tw:w-[120px]"><input type="number" value={leaveEncashment} onChange={e=>setLeaveEncashment(Number(e.target.value))} className="tw:py-[6px] tw:px-[10px] tw:text-[13px] tw:[outline:none] tw:w-full tw:box-border tw:text-right tw:font-medium tw:text-[#0f172a]" /></div>
                                    </div>

                                    <div className="tw:mt-[16px] tw:p-[16px] tw:bg-[#e0e7ff] tw:rounded-card tw:border tw:border-dashed tw:border-[#4f46e5]">
                                        <div className="tw:mb-[8px] tw:flex tw:justify-between tw:items-center">
                                            <span className="tw:text-[12px] tw:font-medium tw:text-[#4338ca]">Monthly CTC:</span>
                                            <span className="tw:text-[14px] tw:font-medium tw:text-[#312e81]">₹ {ctcMonthly.toLocaleString()}</span>
                                        </div>
                                        <div className="tw:pt-[8px] tw:flex tw:justify-between tw:items-center tw:[border-top:1px_solid_#c7d2fe]">
                                            <span className="tw:text-[14px] tw:font-medium tw:text-[#312e81]">Total Annual CTC:</span>
                                            <span className="tw:text-[18px] tw:font-medium tw:text-[#312e81]">₹ {ctcAnnual.toLocaleString()}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Final Take-Home Banner */}
                            <div className="tw:mt-[32px] tw:py-[20px] tw:px-[32px] tw:bg-[#0f172a] tw:rounded-card tw:text-white tw:flex tw:justify-between tw:items-center tw:[box-shadow:0_10px_15px_-3px_rgba(0,0,0,0.1)]">
                                <div className="tw:flex tw:items-center tw:gap-[16px]">
                                    <Calculator size={32} color="#4ade80"/>
                                    <div>
                                        <div className="tw:text-[14px] tw:text-[#94a3b8] tw:font-medium tw:tracking-[normal]">Net Take-Home Salary (In-Hand)</div>
                                        <div className="tw:mt-[4px] tw:text-[12px] tw:text-[#64748b]">Gross Pay minus Employee Deductions (Credited to Bank Account monthly)</div>
                                    </div>
                                </div>
                                <div className="tw:text-[32px] tw:font-medium tw:text-[#4ade80]">₹ {netSalary.toLocaleString()}</div>
                            </div>

                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="tw:py-[16px] tw:px-[24px] tw:bg-[#f8fafc] tw:flex tw:justify-end tw:gap-[12px] tw:[border-top:1px_solid_#e2e8f0]">
                    <button onClick={onClose} className="tw:py-[10px] tw:px-[24px] tw:bg-white tw:rounded-[4px] tw:font-medium tw:cursor-pointer tw:text-[#334155] tw:border tw:border-solid tw:border-[#cbd5e1]">Cancel</button>
                    <button onClick={handleSave} className="tw:py-[10px] tw:px-[24px] tw:bg-[#4f46e5] tw:text-white tw:rounded-[4px] tw:font-medium tw:cursor-pointer tw:flex tw:items-center tw:gap-[8px] tw:[border:none]">
                        <Save size={16}/> Save Complete Salary Structure
                    </button>
                </div>
            </div>
        </div>
    );
}
