// "personal" tab of EmployeeMaster.
// One card, one row per group: the group name and a line of help on the left, its fields on the right.
import { Briefcase, CalendarDays, Mail, MapPin, Phone, ShieldCheck, User } from 'lucide-react';
import { useEmployeeMaster } from '../context';
import { cn } from '@/lib/utils';
import { Card, Input, NativeSelect, Textarea } from '@/components/ui';
import { EpButton, EpField, EpMsg } from '../parts/ui';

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
        joinDate,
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
    const F = ({ label, wide, children, hint }) => (
        <EpField label={label} wide={wide} hint={hint} labelClassName={PF_LABEL}>{children}</EpField>
    );

    return (
        <div className="tw:flex tw:flex-col tw:gap-[16px]">

            {/* ── Personal details ─────────────────────────────── */}
            <Card as="section" className="tw:p-0">

                <div className={PF_GROUP}>
                    <PfAside icon={<User size={16} />} title="Identity">Name as on government ID, date of birth and family details.</PfAside>
                    <div className={PF_GRID}>
                        {F({ label: 'Employee ID', children: <Input look="profile" type="text" className="tw:text-brand tw:[font-weight:500]" value={empCode} onChange={e => setEmpCode(e.target.value)} placeholder="EMP-001" /> })}
                        {F({ label: 'Full name (as per govt ID)', children: <Input look="profile" type="text" value={empName} onChange={e => setEmpName(e.target.value)} placeholder="Rahul Sharma" /> })}
                        {F({ label: 'Father / husband name', children: <Input look="profile" type="text" value={fatherName} onChange={e => setFatherName(e.target.value)} /> })}
                        {F({ label: 'Date of birth', children: <Input look="profile" type="date" value={dob} onChange={e => setDob(e.target.value)} /> })}
                        {F({ label: 'Gender', children: <NativeSelect look="profile" className={PF_BOX} value={gender} onChange={e => setGender(e.target.value)}><option>Male</option><option>Female</option><option>Other</option></NativeSelect> })}
                        <div className="tw:grid tw:grid-cols-[1fr_1fr] tw:gap-[16px] tw:min-w-0">
                            {F({ label: 'Blood group', children: <NativeSelect look="profile" className={PF_BOX} value={bloodGroup} onChange={e => setBloodGroup(e.target.value)}><option>A+</option><option>A-</option><option>B+</option><option>B-</option><option>O+</option><option>O-</option><option>AB+</option><option>AB-</option></NativeSelect> })}
                            {F({ label: 'Marital status', children: <NativeSelect look="profile" className={PF_BOX} value={maritalStatus} onChange={e => setMaritalStatus(e.target.value)}><option>Single</option><option>Married</option></NativeSelect> })}
                        </div>
                    </div>
                </div>

                <div className={PF_GROUP}>
                    <PfAside icon={<Phone size={16} />} title="Contact">Personal numbers and email. Used for emergencies, not for work mail.</PfAside>
                    <div className={PF_GRID}>
                        {F({ label: 'Personal mobile', children: <Input look="profile" type="tel" placeholder="+91" value={personalMobile} onChange={e => setPersonalMobile(e.target.value)} /> })}
                        {F({ label: 'Emergency contact', children: <Input look="profile" type="tel" placeholder="+91" value={emergencyContact} onChange={e => setEmergencyContact(e.target.value)} /> })}
                        {F({ label: 'Personal email', children: <Input look="profile" type="email" placeholder="example@gmail.com" value={personalEmail} onChange={e => setPersonalEmail(e.target.value)} /> })}
                    </div>
                </div>

                <div className={PF_GROUP}>
                    <PfAside icon={<MapPin size={16} />} title="Address">Where the employee lives now, and their permanent address.</PfAside>
                    <div className={cn(PF_GRID, PF_TWO)}>
                        {F({ label: 'Current address', children: <Textarea look="profile" className={PF_AREA} rows={2} value={currentAddress} onChange={e => { setCurrentAddress(e.target.value); if (sameAddress) setPermanentAddress(e.target.value); }} /> })}
                        <EpField>
                            <div className="tw:flex tw:items-center tw:justify-between tw:gap-[8px] tw:min-h-[18px]">
                                <label htmlFor="pf-perm" className={PF_LABEL}>Permanent address</label>
                                <label className="tw:inline-flex tw:items-center tw:gap-[6px] tw:text-[12.5px] tw:font-medium tw:text-mute tw:m-0 tw:cursor-pointer">
                                    <input type="checkbox" className="tw:w-[15px] tw:h-[15px] tw:min-w-0 tw:min-h-0 tw:p-0 tw:m-0 tw:[border:0] tw:rounded-ctl tw:bg-white tw:text-[14px] tw:text-ink tw:[outline:none] tw:[box-shadow:none] tw:accent-brand tw:[font-weight:inherit] tw:disabled:bg-[#f9fafb] tw:disabled:text-subtle tw:disabled:focus:bg-white" checked={sameAddress} disabled={!currentAddress}
                                        onChange={e => setPermanentAddress(e.target.checked ? currentAddress : '')} />
                                    Same as current
                                </label>
                            </div>
                            <Textarea look="profile" className={PF_AREA} id="pf-perm" rows={2} value={permanentAddress} onChange={e => setPermanentAddress(e.target.value)} />
                        </EpField>
                    </div>
                </div>

                {/* ── Job details ──────────────────────────────── */}

                <div className={PF_GROUP}>
                    <PfAside icon={<Briefcase size={16} />} title="Role">Department, designation, reporting line, branch and shift.</PfAside>
                    <div className={PF_GRID}>
                        {F({ label: 'Department', children: (
                            <NativeSelect look="profile" className={PF_BOX} value={deptId} onChange={e => setDeptId(e.target.value)}>
                                <option value="">Select department</option>
                                {departments.map(d => <option key={d.dept_id} value={d.dept_id}>{d.dept_name}</option>)}
                            </NativeSelect>) })}
                        {F({ label: 'Designation', children: (
                            <NativeSelect look="profile" className={PF_BOX} value={desigId} onChange={e => setDesigId(e.target.value)}>
                                <option value="">Select designation</option>
                                {designations.map(d => <option key={d.desig_id} value={d.desig_id}>{d.desig_name}</option>)}
                            </NativeSelect>) })}
                        {F({ label: 'Reporting manager', children: (
                            <NativeSelect look="profile" className={PF_BOX} value={reportingTo} onChange={e => setReportingTo(e.target.value)}>
                                <option value="">None</option>
                                {allEmployees
                                    .filter(e => e.emp_id !== employee?.emp_id)
                                    .map(e => <option key={e.emp_id} value={e.emp_id}>{e.full_name || `${e.first_name || ''} ${e.last_name || ''}`.trim()} ({e.emp_code})</option>)}
                            </NativeSelect>) })}
                        {F({ label: 'Branch', children: (
                            <NativeSelect look="profile" className={PF_BOX} value={branchId} onChange={e => setBranchId(e.target.value)}>
                                <option value="">Select branch</option>
                                {branches.length > 0
                                    ? branches.map(b => <option key={b.branch_id} value={b.branch_id}>{b.branch_name}</option>)
                                    : <option value="" disabled>No branches found</option>}
                            </NativeSelect>) })}
                        {F({ label: 'Shift', children: (
                            <NativeSelect look="profile" className={PF_BOX} value={shiftId} onChange={e => setShiftId(e.target.value)}>
                                {shifts.length > 0
                                    ? shifts.map(s => <option key={s.shift_id} value={s.shift_id}>{s.shift_name}</option>)
                                    : <option value="1">General Shift</option>}
                            </NativeSelect>) })}
                    </div>
                </div>

                <div className={PF_GROUP}>
                    <PfAside icon={<CalendarDays size={16} />} title="Employment">Joining date and current employment status.</PfAside>
                    <div className={PF_GRID}>
                        {F({ label: 'Date of joining', children: <Input look="profile" type="date" value={joinDate} onChange={e => setJoinDate(e.target.value)} /> })}
                        {F({ label: 'Employment status', children: (
                            <NativeSelect look="profile" className={PF_BOX} value={employmentType} onChange={e => setEmploymentType(e.target.value)}>
                                <option value="Confirmed">Permanent / confirmed</option>
                                <option value="Probation">On probation</option>
                                <option value="Contract">On contract</option>
                                <option value="Intern">Internship</option>
                                <option value="Exited">Relieved / exited</option>
                            </NativeSelect>) })}
                        {employmentType === 'Probation' && F({ label: 'Probation period (months)', hint: 'A confirmation mail goes out after this period.',
                            children: <Input look="profile" type="number" min="1" max="24" value={probationMonths} onChange={e => setProbationMonths(Number(e.target.value))} /> })}
                        {employmentType === 'Contract' && F({ label: 'Contract end date', hint: 'The contract expires on this date.',
                            children: <Input look="profile" type="date" value={contractEndDate} onChange={e => setContractEndDate(e.target.value)} /> })}
                        {employmentType === 'Exited' && F({ label: 'Last working date', hint: 'System access is removed after this date.',
                            children: <Input look="profile" type="date" /> })}
                    </div>
                </div>

                <div className={PF_GROUP}>
                    <PfAside icon={<Mail size={16} />} title="Official contact">Company mobile and email used for work.</PfAside>
                    <div className={PF_GRID}>
                        {F({ label: 'Official mobile', children: <Input look="profile" type="tel" placeholder="+91" value={officialMobile} onChange={e => setOfficialMobile(e.target.value)} /> })}
                        {F({ label: 'Official email', children: <Input look="profile" type="email" placeholder="name@company.com" value={officialEmail} onChange={e => setOfficialEmail(e.target.value)} /> })}
                    </div>
                </div>
            </Card>

            {/* ── Statutory & KYC: moved to its own section ─────── */}
            <EpMsg className="tw:items-center tw:mt-0">
                <ShieldCheck size={16} color="#2563eb" className="tw:shrink-0" />
                <span className="tw:flex-1">PAN, Aadhaar, UAN, ESIC, the salary bank account and other ID documents are in <b>Personal › KYC &amp; IDs</b>.</span>
                {setActiveTab && <EpButton onClick={() => setActiveTab('kyc')}>Open KYC &amp; IDs</EpButton>}
            </EpMsg>
        </div>
    );
}

// The personal-info layout: one row per group, its name and a line of help on the left, the fields on the right
const PF_GROUP = 'tw:grid tw:grid-cols-[260px_minmax(0,1fr)] tw:gap-[32px] tw:py-[26px] tw:px-[32px] tw:[&+&]:[border-top:1px_solid_var(--fl-line2)] tw:max-[1200px]:grid-cols-[1fr] tw:max-[1200px]:gap-[16px] tw:max-[600px]:py-[20px] tw:max-[600px]:px-[18px]';
const PF_GRID = 'tw:grid tw:grid-cols-[repeat(3,minmax(0,1fr))] tw:gap-y-[18px] tw:gap-x-[20px] tw:[align-content:start] tw:max-[900px]:grid-cols-[repeat(2,minmax(0,1fr))] tw:max-[600px]:grid-cols-[1fr]';
const PF_TWO = 'tw:grid-cols-[repeat(2,minmax(0,1fr))] tw:max-[700px]:grid-cols-[1fr]';
const PF_LABEL = 'tw:text-[12.5px] tw:font-medium tw:text-mute tw:m-0';
// selects and text areas of this card have their own lighter border (inputs keep the app-wide one)
const PF_BOX = 'tw:border-[#d9dee8] tw:hover:border-[#b9c2d3] tw:focus:border-[#d9dee8] tw:focus:hover:border-[#b9c2d3]';
const PF_AREA = cn('tw:min-h-[64px] tw:leading-[1.45]', PF_BOX);

const PfAside = ({ icon, title, children }) => (
    <div className="tw:flex tw:gap-[12px] tw:items-start">
        <span className="tw:w-[32px] tw:h-[32px] tw:rounded-[9px] tw:shrink-0 tw:grid tw:place-items-center tw:bg-brand-bg tw:text-brand">{icon}</span>
        <div>
            <h4 className="tw:mt-[4px] tw:mx-0 tw:mb-[4px] tw:text-[14px] tw:font-semibold tw:tracking-[0] tw:text-ink">{title}</h4>
            <p className="tw:m-0 tw:text-[12.5px] tw:leading-[1.5] tw:text-mute tw:max-[1200px]:max-w-[520px]">{children}</p>
        </div>
    </div>
);
