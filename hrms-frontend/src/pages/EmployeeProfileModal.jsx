import React, { useState, useEffect } from 'react';
import { X, User, IndianRupee, Save, Briefcase, FileText, CheckCircle, Calculator, Camera } from 'lucide-react';
import toast from 'react-hot-toast';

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
        <div style={{ position: 'fixed', top: '70px', left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '20px' }}>
            <div style={{ background: '#fff', width: '100%', maxWidth: '1000px', borderRadius: '8px', display: 'flex', flexDirection: 'column', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)', overflow: 'hidden' }}>
                
                {/* Header */}
                <div style={{ padding: '20px 24px', background: '#0f172a', color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                        <div style={{ position: 'relative', width: '64px', height: '64px', background: '#4f46e5', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', border: '2px solid #334155', cursor: 'pointer', overflow: 'hidden', group: 'photo' }}>
                            <User size={32} color="#fff" />
                            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'rgba(0,0,0,0.6)', padding: '4px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                <Camera size={14} color="#fff"/>
                            </div>
                        </div>
                        <div>
                            <h2 style={{ margin: '0 0 4px 0', fontSize: '20px' }}>{employee?.name || 'New Employee'}</h2>
                            <div style={{ display: 'flex', gap: '12px', fontSize: '13px', color: '#cbd5e1' }}>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Briefcase size={14}/> {employee?.role || 'Designation'}</span>
                                <span>|</span>
                                <span>EMP ID: {employee?.id || 'AUTO'}</span>
                            </div>
                        </div>
                    </div>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}><X size={24}/></button>
                </div>

                {/* Tabs */}
                <div style={{ display: 'flex', padding: '16px 24px 0', borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
                    <button onClick={() => setActiveTab('details')} style={tabStyle(activeTab === 'details')}><FileText size={16}/> Personal & Bank Info</button>
                    <button onClick={() => setActiveTab('structure')} style={tabStyle(activeTab === 'structure')}><IndianRupee size={16}/> Salary Structure & CTC</button>
                </div>

                {/* Body */}
                <div style={{ padding: '24px', background: '#fff', height: '550px', overflowY: 'auto' }}>
                    
                    {activeTab === 'details' && (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px' }}>
                            {/* Personal Information */}
                            <div>
                                <h4 style={{ margin: '0 0 16px 0', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>Personal Info</h4>
                                <label style={labelStyle}>Date of Birth</label>
                                <input type="date" style={{...inputStyle, textAlign: 'left', marginBottom: '12px'}} />
                                
                                <label style={labelStyle}>Gender</label>
                                <select style={{...inputStyle, textAlign: 'left', marginBottom: '12px'}}>
                                    <option>Male</option>
                                    <option>Female</option>
                                    <option>Other</option>
                                </select>
                                
                                <label style={labelStyle}>Father / Husband Name</label>
                                <input type="text" style={{...inputStyle, textAlign: 'left', marginBottom: '12px'}} />

                                <label style={labelStyle}>Current Address</label>
                                <textarea rows={3} style={{...inputStyle, textAlign: 'left', marginBottom: '12px'}}></textarea>
                            </div>

                            {/* Official Information */}
                            <div>
                                <h4 style={{ margin: '0 0 16px 0', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>Official Details</h4>
                                
                                <label style={labelStyle}>Employee Branch</label>
                                <select style={{...inputStyle, textAlign: 'left', marginBottom: '12px'}}>
                                    {branches.length > 0 ? branches.map(b => <option key={b.branch_id} value={b.branch_id}>{b.branch_name}</option>) : <option value="" disabled>Loading branches...</option>}
                                </select>

                                <label style={labelStyle}>Reporting Manager</label>
                                <select style={{...inputStyle, textAlign: 'left', marginBottom: '12px'}}>
                                    <option>Rajesh Kumar (Branch Manager)</option>
                                    <option>Director</option>
                                </select>

                                <label style={labelStyle}>Date of Joining</label>
                                <input type="date" style={{...inputStyle, textAlign: 'left', marginBottom: '12px'}} />
                                
                                <label style={labelStyle}>Employment Status</label>
                                <select style={{...inputStyle, textAlign: 'left', marginBottom: '12px'}}>
                                    <option>Active / Confirmed</option>
                                    <option>Probation</option>
                                    <option>Notice Period</option>
                                    <option>Resigned</option>
                                </select>

                                <label style={labelStyle}>Date of Full & Final (FnF)</label>
                                <input type="date" style={{...inputStyle, textAlign: 'left', marginBottom: '12px'}} />
                                
                                {/* User Management Mapping */}
                                <div style={{ marginTop: '16px', padding: '16px', background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '8px' }}>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 500, fontSize: '13px', color: '#0369a1' }}>
                                        <input type="checkbox" checked={createLogin} onChange={e => setCreateLogin(e.target.checked)} />
                                        Create Portal Login?
                                    </label>
                                    
                                    {createLogin && (
                                        <div style={{ marginTop: '16px' }}>
                                            <label style={labelStyle}>Custom User ID</label>
                                            <input type="text" value={userId} onChange={handleUserIdChange} placeholder="e.g. rajesh01" style={{...inputStyle, textAlign: 'left', marginBottom: '4px', borderColor: userIdError ? '#ef4444' : '#cbd5e1'}} />
                                            {userIdError && <div style={{ fontSize: '11px', color: '#ef4444', marginBottom: '12px', fontWeight: 500 }}>{userIdError}</div>}
                                            {!userIdError && <div style={{ marginBottom: '12px' }}></div>}

                                            <label style={labelStyle}>Temporary Password</label>
                                            <input type="text" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Auto-generated if left blank" style={{...inputStyle, textAlign: 'left'}} />
                                        </div>
                                    )}
                                </div>
                            </div>
                            
                            {/* Statutory, Bank & Documents */}
                            <div>
                                <h4 style={{ margin: '0 0 16px 0', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>Statutory & KYC</h4>
                                
                                <label style={labelStyle}>PAN Number</label>
                                <input type="text" placeholder="ABCDE1234F" style={{...inputStyle, textAlign: 'left', marginBottom: '12px'}} />
                                
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                    <div>
                                        <label style={labelStyle}>UAN Number (PF)</label>
                                        <input type="text" style={{...inputStyle, textAlign: 'left', marginBottom: '12px'}} />
                                    </div>
                                    <div>
                                        <label style={labelStyle}>ESIC Number</label>
                                        <input type="text" style={{...inputStyle, textAlign: 'left', marginBottom: '12px'}} />
                                    </div>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                    <div>
                                        <label style={labelStyle}>Bank A/c No</label>
                                        <input type="text" style={{...inputStyle, textAlign: 'left', marginBottom: '12px'}} />
                                    </div>
                                    <div>
                                        <label style={labelStyle}>IFSC Code</label>
                                        <input type="text" style={{...inputStyle, textAlign: 'left', marginBottom: '12px'}} />
                                    </div>
                                </div>

                                <h4 style={{ margin: '16px 0 8px 0', fontSize: '13px', color: '#475569' }}>Document Uploads</h4>
                                <button style={{ width: '100%', padding: '8px', background: '#f8fafc', border: '1px dashed #94a3b8', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                    <Camera size={14}/> Upload Aadhar / PAN / Cancelled Cheque
                                </button>
                            </div>
                        </div>
                    )}

                    {activeTab === 'structure' && (
                        <div>
                            <div style={{ background: '#fef3c7', border: '1px solid #fde68a', borderRadius: '6px', padding: '12px 16px', marginBottom: '24px', fontSize: '13px', color: '#92400e', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <CheckCircle size={16}/> Define Monthly Salary & Annual Perks. CTC (Cost to Company) will auto-calculate as per Govt rules (Gratuity & Employer PF).
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '32px' }}>
                                
                                {/* 1. Earnings Column */}
                                <div>
                                    <h4 style={{ margin: '0 0 16px 0', color: '#16a34a', borderBottom: '2px solid #bbf7d0', paddingBottom: '8px', fontSize: '15px' }}>Earnings (Gross Pay)</h4>
                                    
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                                        <label style={labelStyle}>Basic Pay</label>
                                        <div style={{ width: '120px' }}><input type="number" value={basic} onChange={e=>setBasic(Number(e.target.value))} style={inputStyle} /></div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                                        <label style={labelStyle}>HRA</label>
                                        <div style={{ width: '120px' }}><input type="number" value={hra} onChange={e=>setHra(Number(e.target.value))} style={inputStyle} /></div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                                        <label style={labelStyle}>Conveyance</label>
                                        <div style={{ width: '120px' }}><input type="number" value={conveyance} onChange={e=>setConveyance(Number(e.target.value))} style={inputStyle} /></div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                                        <label style={labelStyle}>Medical</label>
                                        <div style={{ width: '120px' }}><input type="number" value={medical} onChange={e=>setMedical(Number(e.target.value))} style={inputStyle} /></div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                                        <label style={labelStyle}>Special Allow.</label>
                                        <div style={{ width: '120px' }}><input type="number" value={special} onChange={e=>setSpecial(Number(e.target.value))} style={inputStyle} /></div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                                        <label style={labelStyle}>Monthly Incentives</label>
                                        <div style={{ width: '120px' }}><input type="number" value={incentive} onChange={e=>setIncentive(Number(e.target.value))} style={{...inputStyle, borderColor: '#16a34a'}} /></div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '20px', padding: '12px', background: '#f0fdf4', borderRadius: '4px', border: '1px solid #bbf7d0' }}>
                                        <span style={{ fontWeight: 500, color: '#166534', fontSize: '13px' }}>Gross Monthly</span>
                                        <span style={{ fontSize: '15px', fontWeight: '500', color: '#166534' }}>₹ {grossEarnings.toLocaleString()}</span>
                                    </div>
                                </div>

                                {/* 2. Deductions Column */}
                                <div>
                                    <h4 style={{ margin: '0 0 16px 0', color: '#dc2626', borderBottom: '2px solid #fecaca', paddingBottom: '8px', fontSize: '15px' }}>Deductions (Employee)</h4>
                                    
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                                        <label style={labelStyle}>PF (12%)</label>
                                        <div style={{ width: '120px' }}><input type="number" value={pf} onChange={e=>setPf(Number(e.target.value))} style={{...inputStyle, color: '#dc2626'}} /></div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                                        <label style={labelStyle}>Prof. Tax (PT)</label>
                                        <div style={{ width: '120px' }}><input type="number" value={pt} onChange={e=>setPt(Number(e.target.value))} style={{...inputStyle, color: '#dc2626'}} /></div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                                        <label style={labelStyle}>Income Tax (TDS)</label>
                                        <div style={{ width: '120px' }}><input type="number" value={tds} onChange={e=>setTds(Number(e.target.value))} style={{...inputStyle, color: '#dc2626'}} /></div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '75px', padding: '12px', background: '#fef2f2', borderRadius: '4px', border: '1px solid #fecaca' }}>
                                        <span style={{ fontWeight: 500, color: '#991b1b', fontSize: '13px' }}>Total Deductions</span>
                                        <span style={{ fontSize: '15px', fontWeight: '500', color: '#991b1b' }}>₹ {totalDeductions.toLocaleString()}</span>
                                    </div>
                                </div>

                                {/* 3. CTC & Employer Cost Column */}
                                <div>
                                    <h4 style={{ margin: '0 0 16px 0', color: '#4f46e5', borderBottom: '2px solid #c7d2fe', paddingBottom: '8px', fontSize: '15px' }}>CTC & Employer Cost</h4>
                                    
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                                        <label style={labelStyle}>Employer PF (12%)</label>
                                        <div style={{ width: '120px' }}><input type="number" value={employerPf} readOnly style={{...inputStyle, background: '#f1f5f9'}} /></div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                                        <label style={{...labelStyle, display:'flex', flexDirection:'column'}}>Gratuity <span>(4.81% of Basic)</span></label>
                                        <div style={{ width: '120px' }}><input type="number" value={gratuity} readOnly style={{...inputStyle, background: '#f1f5f9'}} /></div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                                        <label style={{...labelStyle, color: '#0f172a'}}>Variable Bonus (Annual)</label>
                                        <div style={{ width: '120px' }}><input type="number" value={annualBonus} onChange={e=>setAnnualBonus(Number(e.target.value))} style={{...inputStyle, borderColor: '#4f46e5'}} /></div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                                        <label style={{...labelStyle, color: '#0f172a'}}>Leave Encashment (Annual)</label>
                                        <div style={{ width: '120px' }}><input type="number" value={leaveEncashment} onChange={e=>setLeaveEncashment(Number(e.target.value))} style={{...inputStyle, borderColor: '#4f46e5'}} /></div>
                                    </div>

                                    <div style={{ background: '#e0e7ff', padding: '16px', borderRadius: '8px', marginTop: '16px', border: '1px dashed #4f46e5' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                            <span style={{ fontSize: '12px', fontWeight: 500, color: '#4338ca' }}>Monthly CTC:</span>
                                            <span style={{ fontSize: '14px', fontWeight: 500, color: '#312e81' }}>₹ {ctcMonthly.toLocaleString()}</span>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '8px', borderTop: '1px solid #c7d2fe' }}>
                                            <span style={{ fontSize: '14px', fontWeight: 500, color: '#312e81' }}>Total Annual CTC:</span>
                                            <span style={{ fontSize: '18px', fontWeight: '500', color: '#312e81' }}>₹ {ctcAnnual.toLocaleString()}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Final Take-Home Banner */}
                            <div style={{ marginTop: '32px', padding: '20px 32px', background: '#0f172a', borderRadius: '8px', color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                    <Calculator size={32} color="#4ade80"/>
                                    <div>
                                        <div style={{ fontSize: '14px', color: '#94a3b8', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '1px' }}>Net Take-Home Salary (In-Hand)</div>
                                        <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>Gross Pay minus Employee Deductions (Credited to Bank Account monthly)</div>
                                    </div>
                                </div>
                                <div style={{ fontSize: '32px', fontWeight: '500', color: '#4ade80' }}>₹ {netSalary.toLocaleString()}</div>
                            </div>

                        </div>
                    )}
                </div>

                {/* Footer */}
                <div style={{ padding: '16px 24px', background: '#f8fafc', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                    <button onClick={onClose} style={{ padding: '10px 24px', background: '#fff', border: '1px solid #cbd5e1', borderRadius: '4px', fontWeight: 500, cursor: 'pointer', color: '#334155' }}>Cancel</button>
                    <button onClick={handleSave} style={{ padding: '10px 24px', background: '#4f46e5', color: '#fff', border: 'none', borderRadius: '4px', fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Save size={16}/> Save Complete Salary Structure
                    </button>
                </div>
            </div>
        </div>
    );
}
