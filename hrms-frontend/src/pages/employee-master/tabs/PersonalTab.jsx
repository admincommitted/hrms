// "personal" tab of EmployeeMaster.
// One card, one row per group: the group name and a line of help on the left, its fields on the right.
import { Briefcase, CalendarDays, Mail, MapPin, Phone, ShieldCheck, User } from 'lucide-react';
import { useEmployeeMaster } from '../context';

export default function PersonalTab() {
    const {
        setActiveTab,
        aadharNumber,
        allEmployees,
        bloodGroup,
        branchId,
        branches,
        contractEndDate,
        currentAddress,
        departments,
        deptId,
        desigId,
        designations,
        dob,
        emergencyContact,
        empCode,
        empName,
        employee,
        employmentType,
        fatherName,
        gender,
        inputStyle,
        joinDate,
        labelStyle,
        maritalStatus,
        officialEmail,
        officialMobile,
        panNumber,
        permanentAddress,
        personalEmail,
        personalMobile,
        probationMonths,
        reportingTo,
        setAadharNumber,
        setBloodGroup,
        setBranchId,
        setContractEndDate,
        setCurrentAddress,
        setDeptId,
        setDesigId,
        setDob,
        setEmergencyContact,
        setEmpCode,
        setEmpName,
        setEmploymentType,
        setFatherName,
        setGender,
        setJoinDate,
        setMaritalStatus,
        setOfficialEmail,
        setOfficialMobile,
        setPanNumber,
        setPermanentAddress,
        setPersonalEmail,
        setPersonalMobile,
        setProbationMonths,
        setReportingTo,
        setShiftId,
        shiftId,
        shifts,
    } = useEmployeeMaster();

    const sameAddress = !!currentAddress && currentAddress === permanentAddress;
    const F = ({ label, wide, half, children, hint }) => (
        <div className={`ep-field${wide ? ' wide' : ''}${half ? ' half' : ''}`}>
            <label>{label}</label>
            {children}
            {hint && <span className="hint">{hint}</span>}
        </div>
    );

    return (
        <div className="pf">

            {/* ── Personal details ─────────────────────────────── */}
            <section className="ep-card pf-card">

                <div className="pf-group">
                    <div className="pf-aside"><span className="pf-aside-ico"><User size={16} /></span><div><h4>Identity</h4><p>Name as on government ID, date of birth and family details.</p></div></div>
                    <div className="pf-grid">
                        {F({ label: 'Employee ID', children: <input type="text" className="pf-code" value={empCode} onChange={e => setEmpCode(e.target.value)} placeholder="EMP-001" /> })}
                        {F({ label: 'Full name (as per govt ID)', children: <input type="text" value={empName} onChange={e => setEmpName(e.target.value)} placeholder="Rahul Sharma" /> })}
                        {F({ label: 'Father / husband name', children: <input type="text" value={fatherName} onChange={e => setFatherName(e.target.value)} /> })}
                        {F({ label: 'Date of birth', children: <input type="date" value={dob} onChange={e => setDob(e.target.value)} /> })}
                        {F({ label: 'Gender', children: <select value={gender} onChange={e => setGender(e.target.value)}><option>Male</option><option>Female</option><option>Other</option></select> })}
                        <div className="pf-pair">
                            {F({ label: 'Blood group', children: <select value={bloodGroup} onChange={e => setBloodGroup(e.target.value)}><option>A+</option><option>A-</option><option>B+</option><option>B-</option><option>O+</option><option>O-</option><option>AB+</option><option>AB-</option></select> })}
                            {F({ label: 'Marital status', children: <select value={maritalStatus} onChange={e => setMaritalStatus(e.target.value)}><option>Single</option><option>Married</option></select> })}
                        </div>
                    </div>
                </div>

                <div className="pf-group">
                    <div className="pf-aside"><span className="pf-aside-ico"><Phone size={16} /></span><div><h4>Contact</h4><p>Personal numbers and email. Used for emergencies, not for work mail.</p></div></div>
                    <div className="pf-grid">
                        {F({ label: 'Personal mobile', children: <input type="tel" placeholder="+91" value={personalMobile} onChange={e => setPersonalMobile(e.target.value)} /> })}
                        {F({ label: 'Emergency contact', children: <input type="tel" placeholder="+91" value={emergencyContact} onChange={e => setEmergencyContact(e.target.value)} /> })}
                        {F({ label: 'Personal email', children: <input type="email" placeholder="example@gmail.com" value={personalEmail} onChange={e => setPersonalEmail(e.target.value)} /> })}
                    </div>
                </div>

                <div className="pf-group">
                    <div className="pf-aside"><span className="pf-aside-ico"><MapPin size={16} /></span><div><h4>Address</h4><p>Where the employee lives now, and their permanent address.</p></div></div>
                    <div className="pf-grid two">
                        {F({ label: 'Current address', children: <textarea rows={2} value={currentAddress} onChange={e => { setCurrentAddress(e.target.value); if (sameAddress) setPermanentAddress(e.target.value); }} /> })}
                        <div className="ep-field">
                            <div className="pf-label-row">
                                <label htmlFor="pf-perm">Permanent address</label>
                                <label className="pf-same">
                                    <input type="checkbox" checked={sameAddress} disabled={!currentAddress}
                                        onChange={e => setPermanentAddress(e.target.checked ? currentAddress : '')} />
                                    Same as current
                                </label>
                            </div>
                            <textarea id="pf-perm" rows={2} value={permanentAddress} onChange={e => setPermanentAddress(e.target.value)} />
                        </div>
                    </div>
                </div>

                {/* ── Job details ──────────────────────────────── */}

                <div className="pf-group">
                    <div className="pf-aside"><span className="pf-aside-ico"><Briefcase size={16} /></span><div><h4>Role</h4><p>Department, designation, reporting line, branch and shift.</p></div></div>
                    <div className="pf-grid">
                        {F({ label: 'Department', children: (
                            <select value={deptId} onChange={e => setDeptId(e.target.value)}>
                                <option value="">Select department</option>
                                {departments.map(d => <option key={d.dept_id} value={d.dept_id}>{d.dept_name}</option>)}
                            </select>) })}
                        {F({ label: 'Designation', children: (
                            <select value={desigId} onChange={e => setDesigId(e.target.value)}>
                                <option value="">Select designation</option>
                                {designations.map(d => <option key={d.desig_id} value={d.desig_id}>{d.desig_name}</option>)}
                            </select>) })}
                        {F({ label: 'Reporting manager', children: (
                            <select value={reportingTo} onChange={e => setReportingTo(e.target.value)}>
                                <option value="">None</option>
                                {allEmployees
                                    .filter(e => e.emp_id !== employee?.emp_id)
                                    .map(e => <option key={e.emp_id} value={e.emp_id}>{e.full_name || `${e.first_name || ''} ${e.last_name || ''}`.trim()} ({e.emp_code})</option>)}
                            </select>) })}
                        {F({ label: 'Branch', children: (
                            <select value={branchId} onChange={e => setBranchId(e.target.value)}>
                                <option value="">Select branch</option>
                                {branches.length > 0
                                    ? branches.map(b => <option key={b.branch_id} value={b.branch_id}>{b.branch_name}</option>)
                                    : <option value="" disabled>No branches found</option>}
                            </select>) })}
                        {F({ label: 'Shift', children: (
                            <select value={shiftId} onChange={e => setShiftId(e.target.value)}>
                                {shifts.length > 0
                                    ? shifts.map(s => <option key={s.shift_id} value={s.shift_id}>{s.shift_name}</option>)
                                    : <option value="1">General Shift</option>}
                            </select>) })}
                    </div>
                </div>

                <div className="pf-group">
                    <div className="pf-aside"><span className="pf-aside-ico"><CalendarDays size={16} /></span><div><h4>Employment</h4><p>Joining date and current employment status.</p></div></div>
                    <div className="pf-grid">
                        {F({ label: 'Date of joining', children: <input type="date" value={joinDate} onChange={e => setJoinDate(e.target.value)} /> })}
                        {F({ label: 'Employment status', children: (
                            <select value={employmentType} onChange={e => setEmploymentType(e.target.value)}>
                                <option value="Confirmed">Permanent / confirmed</option>
                                <option value="Probation">On probation</option>
                                <option value="Contract">On contract</option>
                                <option value="Intern">Internship</option>
                                <option value="Exited">Relieved / exited</option>
                            </select>) })}
                        {employmentType === 'Probation' && F({ label: 'Probation period (months)', hint: 'A confirmation mail goes out after this period.',
                            children: <input type="number" min="1" max="24" value={probationMonths} onChange={e => setProbationMonths(Number(e.target.value))} /> })}
                        {employmentType === 'Contract' && F({ label: 'Contract end date', hint: 'The contract expires on this date.',
                            children: <input type="date" value={contractEndDate} onChange={e => setContractEndDate(e.target.value)} /> })}
                        {employmentType === 'Exited' && F({ label: 'Last working date', hint: 'System access is removed after this date.',
                            children: <input type="date" /> })}
                    </div>
                </div>

                <div className="pf-group">
                    <div className="pf-aside"><span className="pf-aside-ico"><Mail size={16} /></span><div><h4>Official contact</h4><p>Company mobile and email used for work.</p></div></div>
                    <div className="pf-grid">
                        {F({ label: 'Official mobile', children: <input type="tel" placeholder="+91" value={officialMobile} onChange={e => setOfficialMobile(e.target.value)} /> })}
                        {F({ label: 'Official email', children: <input type="email" placeholder="name@company.com" value={officialEmail} onChange={e => setOfficialEmail(e.target.value)} /> })}
                    </div>
                </div>
            </section>

            {/* ── Statutory & KYC: moved to its own section ─────── */}
            <div className="ep-msg info pf-note">
                <ShieldCheck size={16} color="#2563eb" style={{ flexShrink: 0 }} />
                <span style={{ flex: 1 }}>PAN, Aadhaar, UAN, ESIC, the salary bank account and other ID documents are in <b>Personal › KYC &amp; IDs</b>.</span>
                {setActiveTab && <button type="button" className="ep-btn" onClick={() => setActiveTab('kyc')}>Open KYC &amp; IDs</button>}
            </div>
        </div>
    );
}
