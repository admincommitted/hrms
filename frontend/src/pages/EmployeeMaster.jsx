import toast from 'react-hot-toast';
import { useEffect, useState } from 'react';
import PersonalTab from './employee-master/tabs/PersonalTab';
import StructureTab from './employee-master/tabs/StructureTab';
import LeavesTab from './employee-master/tabs/LeavesTab';
import AssetsTab from './employee-master/tabs/AssetsTab';
import AdvancesTab from './employee-master/tabs/AdvancesTab';
import TdsTab from './employee-master/tabs/TdsTab';
import LettersTab from './employee-master/tabs/LettersTab';
import FnfTab from './employee-master/tabs/FnfTab';
import FamilyTab from './employee-master/tabs/FamilyTab';
import KycTab from './employee-master/tabs/KycTab';
import JobHistoryTab from './employee-master/tabs/JobHistoryTab';
import TimelineTab from './employee-master/tabs/TimelineTab';
import OverviewSection from './employee-master/parts/OverviewSection';
import { todayYmd } from './employee-master/profileApi';
import AssetDrawer from './employee-master/parts/AssetDrawer';
import RevokingAssetSection from './employee-master/parts/RevokingAssetSection';
import ViewingAssetSection from './employee-master/parts/ViewingAssetSection';
import ProfileHeader from './employee-master/parts/ProfileHeader';
import ProfileFooter from './employee-master/parts/ProfileFooter';
import ProfileStyles from './employee-master/parts/ProfileStyles';
import useProfilePhoto from './employee-master/useProfilePhoto';
import useOverview360 from './employee-master/useOverview360';
import { EmployeeMasterContext } from './employee-master/context';

// A date from the API as YYYY-MM-DD. SQL Server dates arrive as UTC midnight; the demo
// database gives local midnight (which toISOString() turns into the previous day in India).
const ymdOf = (v) => {
    if (!v) return '';
    if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
    const d = new Date(v); if (isNaN(d)) return '';
    const utcMidnight = d.getUTCHours() === 0 && d.getUTCMinutes() === 0;
    const y = utcMidnight ? d.getUTCFullYear() : d.getFullYear();
    const m = (utcMidnight ? d.getUTCMonth() : d.getMonth()) + 1;
    const day = utcMidnight ? d.getUTCDate() : d.getDate();
    return `${y}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
};

export default function EmployeeMaster({ employee, onClose, initialTab, initialAction, prefill }) {
    const isEdit = !!employee;
    const seed = employee || prefill || null;   // a new employee can start from a hired candidate

    // Tabs inside the Master
    const [activeTab, setActiveTab] = useState(initialTab || 'personal');
    const [showOverview, setShowOverview] = useState(false);
    const { overview360, overview360Loading } = useOverview360(showOverview, employee?.emp_id);
    const [showAdvanceForm, setShowAdvanceForm] = useState(initialAction === 'advance');
    const [showAdvanceHistory, setShowAdvanceHistory] = useState(false);

    // Loans States
    const [loans, setLoans] = useState([]);
    const [loanSummary, setLoanSummary] = useState({ total_advance_granted: 0, total_amount_recovered: 0, pending_balance: 0 });
    const [advanceAmount, setAdvanceAmount] = useState('');
    const [advanceDate, setAdvanceDate] = useState(todayYmd());
    const [advanceEMI, setAdvanceEMI] = useState('');
    const [advanceReason, setAdvanceReason] = useState('Salary Advance');
    const [advanceMonths, setAdvanceMonths] = useState('');

    const [empName, setEmpName] = useState(seed?.full_name || seed?.name || '');
    const [empRole, setEmpRole] = useState(seed?.role || '');
    const { photo, setPhoto, photoBusy, uploadPhoto, removePhoto } = useProfilePhoto(employee, empName);
    const [employmentType, setEmploymentType] = useState('Probation');
    const [probationMonths, setProbationMonths] = useState(6);
    const [contractEndDate, setContractEndDate] = useState('');
    
    const [sendWelcomeEmail, setSendWelcomeEmail] = useState(true);

    // Master data from DB
    const [departments, setDepartments] = useState([]);
const [leaveTypes, setLeaveTypes] = useState([]);
    const [designations, setDesignations] = useState([]);
    const [shifts, setShifts] = useState([]);
    const [allEmployees, setAllEmployees] = useState([]);
    const [branches, setBranches] = useState([]);
    const [branchId, setBranchId] = useState(seed?.branch_id || '');
    const [payComponents, setPayComponents] = useState([]); // from HR Settings → Pay Components

    // Additional personal fields
    const [dob, setDob] = useState(seed?.dob ? new Date(seed.dob).toISOString().split('T')[0] : '');
    const [gender, setGender] = useState(seed?.gender || 'Male');
    const [bloodGroup, setBloodGroup] = useState(seed?.blood_group || 'A+');
    const [maritalStatus, setMaritalStatus] = useState(seed?.marital_status || 'Single');
    const [personalMobile, setPersonalMobile] = useState(seed?.personal_mobile || '');
    const [personalEmail, setPersonalEmail] = useState(seed?.personal_email || '');
    const [currentAddress, setCurrentAddress] = useState(seed?.current_address || '');
    const [permanentAddress, setPermanentAddress] = useState(seed?.permanent_address || '');
    const [panNumber, setPanNumber] = useState(seed?.pan_number || '');
    const [aadharNumber, setAadharNumber] = useState(seed?.aadhar_number || '');
    const [emergencyContact, setEmergencyContact] = useState(seed?.emergency_contact || '');
    const [fatherName, setFatherName] = useState(seed?.father_name || '');
    const [officialMobile, setOfficialMobile] = useState(seed?.mobile_no || seed?.phone || '');
    const [officialEmail, setOfficialEmail] = useState(seed?.official_email || seed?.email || '');
    const [deptId, setDeptId] = useState(seed?.dept_id || '');
    const [desigId, setDesigId] = useState(seed?.desig_id || '');
    const [shiftId, setShiftId] = useState(seed?.shift_id || 1);
    const [reportingTo, setReportingTo] = useState(seed?.reporting_to || '');
    const [isSaving, setIsSaving] = useState(false);
    const [actionLogs, setActionLogs] = useState([]);

    useEffect(() => {
        if (employee?.emp_id) {
            const token = localStorage.getItem('token');
            fetch(`/api/employees/${employee.emp_id}/salary-structure`, {
                headers: { Authorization: `Bearer ${token}` }
            })
            .then(r => r.json())
            .then(res => {
                if (res.success && res.data) {
                    const sal = res.data;
                    setBasic(sal.basic || 0);
                    setHra(sal.hra || 0);
                    setLta(sal.lta || 0);
                    setConveyance(sal.conveyance || 0);
                    setTransportAllowance(sal.transport_allow || 0);
                    setMedicalReimbursement(sal.medical_allow || 0);
                    setSpecialAllowance(sal.special_allow || 0);
                    setPf(sal.pf_employee || 0);
                    setEmployerPf(sal.pf_employer || 0);
                    setEsiEmployee(sal.esi_employee || 0);
                    setEsiEmployer(sal.esi_employer || 0);
                    setPt(sal.pt || 0);
                    setTds(sal.tds_monthly || 0);
                }
            })
            .catch(err => console.error('Error fetching salary structure:', err));
            
            // Fetch leave balance
            fetch(`/api/leave/balance/${employee.emp_id}`, {
                headers: { Authorization: `Bearer ${token}` }
            })
            .then(r => r.json())
            .then(res => {
                if (res.success && res.data) {
                    res.data.forEach(lb => {
                        if (lb.leave_type_id === 1) setClQuota(lb.opening_bal || 0);
                        if (lb.leave_type_id === 2) setSlQuota(lb.opening_bal || 0);
                        if (lb.leave_type_id === 3) setPlQuota(lb.opening_bal || 0);
                        if (lb.leave_type_id === 4) setMlQuota(lb.opening_bal || 0);
                    });
                }
            })
            .catch(err => console.error('Error fetching leave balance:', err));
        }
    }, [employee?.emp_id]);

    useEffect(() => {
        const token = localStorage.getItem('token');
        const h = { Authorization: `Bearer ${token}` };
        Promise.allSettled([
            fetch('/api/hr-masters/departments', { headers: h }).then(r => r.json()),
            fetch('/api/hr-masters/designations', { headers: h }).then(r => r.json()),
            fetch('/api/hr-masters/shifts',       { headers: h }).then(r => r.json()),
            fetch('/api/employees?limit=100',      { headers: h }).then(r => r.json()),
            fetch('/api/hr-masters/branches',     { headers: h }).then(r => r.json()),
            fetch('/api/hr-masters/pay-components', { headers: h }).then(r => r.json()),
            fetch('/api/hr-masters/leave-types',  { headers: h }).then(r => r.json()),
        ]).then(([dRes, desRes, shRes, empRes, brRes, pcRes, ltRes]) => {
            if (dRes.status   === 'fulfilled' && dRes.value.success)   setDepartments(dRes.value.data || []);
            if (desRes.status === 'fulfilled' && desRes.value.success) setDesignations(desRes.value.data || []);
            if (shRes.status  === 'fulfilled' && shRes.value.success)  setShifts(shRes.value.data || []);
            if (empRes.status === 'fulfilled' && empRes.value.success) setAllEmployees(empRes.value.data || []);
            if (brRes.status  === 'fulfilled' && brRes.value.success)  setBranches(brRes.value.data || []);
            if (pcRes.status  === 'fulfilled' && pcRes.value.success)  setPayComponents(pcRes.value.data || []);
            // Auto-set leave quotas from HR Settings (only for new employees without existing balance)
            if (ltRes.status  === 'fulfilled' && ltRes.value.success && !employee?.emp_id) {
                (ltRes.value.data || []).forEach(lt => {
                    const code = (lt.leave_code || '').toUpperCase();
                    const days = lt.max_annual_days || 0;
                    if (code === 'CL') setClQuota(days);
                    else if (code === 'SL') setSlQuota(days);
                    else if (code === 'EL' || code === 'PL') setPlQuota(days);
                    else if (code === 'ML') setMlQuota(days);
                });
            }
        });
    }, []);

    const fetchLoans = async () => {
        if (!employee?.emp_id) return;
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`/api/employees/${employee.emp_id}/loans`, {
                headers: { Authorization: `Bearer ${token}` }
            }).then(r => r.json());
            if (res.success) {
                setLoans(res.data || []);
                if (res.summary) {
                    setLoanSummary(res.summary);
                }
                return res.data || [];
            }
        } catch (err) {
            console.error('Failed to fetch loans', err);
        }
    };

    useEffect(() => {
        fetchLoans();
        if (employee?.emp_id) {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };
            
            fetch(`/api/employees/${employee.emp_id}/assets`, { headers })
                .then(r => r.json())
                .then(res => { if (res.success) setAssignedAssets(res.data || []); })
                .catch(err => console.error(err));

            fetch(`/api/employees/${employee.emp_id}/tds`, { headers })
                .then(r => r.json())
                .then(res => { if (res.success) setTdsData(res.data); })
                .catch(err => console.error(err));

            fetch(`/api/employees/${employee.emp_id}/fnf`, { headers })
                .then(r => r.json())
                .then(res => { if (res.success) setFnfData(res.data); })
                .catch(err => console.error(err));
        }
    }, [employee?.emp_id]);

    // Missing fields
    const [dept, setDept] = useState(seed?.dept || 'Operations');
    const [email, setEmail] = useState(seed?.email || '');
    const [phone, setPhone] = useState(seed?.phone || '');
    const [joinDate, setJoinDate] = useState(ymdOf(seed?.doj));
    const [empCode, setEmpCode] = useState(seed?.emp_code || seed?.id || '');

    // Salary States (Mock logic removed)
    const [basic, setBasic] = useState(0);
    const [hra, setHra] = useState(0);
    const [lta, setLta] = useState(0);
    const [specialAllowance, setSpecialAllowance] = useState(0);

    const [pf, setPf] = useState(0);
    const [pt, setPt] = useState(0);
    const [tds, setTds] = useState(0);
    const [customEarnings, setCustomEarnings] = useState([]);
    const [customDeductions, setCustomDeductions] = useState([]);

    const [employerPf, setEmployerPf] = useState(0); // auto-calculated: 12% of Basic, max 1800
    const [gratuity, setGratuity] = useState(0);     // auto-calculated: 4.81% of Basic
    const [annualBonus, setAnnualBonus] = useState(0);
    const [leaveEncashment, setLeaveEncashment] = useState(0);
    const [transportAllowance, setTransportAllowance] = useState(0);
    const [medicalReimbursement, setMedicalReimbursement] = useState(0);
    const [conveyance, setConveyance] = useState(0);
    const [esiEmployee, setEsiEmployee] = useState(0);
    const [esiEmployer, setEsiEmployer] = useState(0);
    const [earnLeave, setEarnLeave] = useState(0);
    const [mobileReimbursement, setMobileReimbursement] = useState(0);

    // Leave allocations (yearly)
    const [clQuota, setClQuota] = useState(0);  // fetched from HR Settings → Leave Types
    const [slQuota, setSlQuota] = useState(0);
    const [plQuota, setPlQuota] = useState(0);
    const [mlQuota, setMlQuota] = useState(0);

    // TDS & Declarations State
    const [tdsData, setTdsData] = useState(null);

    // F&F Settlement State
    const [fnfData, setFnfData] = useState(null);

    // Asset Management State
    const [assignedAssets, setAssignedAssets] = useState([]);
    const [showAssetDrawer, setShowAssetDrawer] = useState(false);
    const [newAsset, setNewAsset] = useState({
        type: 'Laptop',
        model: '',
        serial: '',
        specialId: '', // For phone number or vehicle reg number
        assignedOn: new Date().toISOString().split('T')[0],
        value: ''
    });

    const [revokingAsset, setRevokingAsset] = useState(null);
    const [revokeForm, setRevokeForm] = useState({ condition: 'Good / Working', remarks: '' });
    const [viewingAsset, setViewingAsset] = useState(null);

    const handleAssignAsset = async () => {
        if (!newAsset.model || !newAsset.serial) {
            toast.error('Please fill all required asset details');
            return;
        }
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`/api/employees/${employee.emp_id}/assets`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}` 
                },
                body: JSON.stringify(newAsset)
            }).then(r => r.json());

            if (res.success) {
                setAssignedAssets([{ 
                    ...newAsset, 
                    id: `AST-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
                    status: 'Active' 
                }, ...assignedAssets]);
                setShowAssetDrawer(false);
                setNewAsset({ type: 'Laptop', model: '', serial: '', specialId: '', assignedOn: new Date().toISOString().split('T')[0], value: '' });
                toast.success('Asset assigned successfully!');
            } else {
                toast.error(res.message || 'Failed to assign asset');
            }
        } catch (err) {
            console.error(err);
            toast.error('Error assigning asset');
        }
    };

    const handleRevokeConfirm = () => {
        setAssignedAssets(assignedAssets.map(a => 
            a.id === revokingAsset.id 
                ? { ...a, status: 'Returned', returnCondition: revokeForm.condition, returnRemarks: revokeForm.remarks, returnedOn: new Date().toISOString().split('T')[0] } 
                : a
        ));
        setRevokingAsset(null);
        setRevokeForm({ condition: 'Good / Working', remarks: '' });
        toast.success('Asset revoked successfully');
    };

    const handleGrantAdvance = async () => {
        if (!advanceAmount || !advanceDate || !advanceEMI || !advanceMonths) {
            toast.error('Enter the amount, monthly deduction, months and date');
            return;
        }
        if (Number(advanceAmount) <= 0 || Number(advanceEMI) <= 0 || Number(advanceMonths) <= 0) {
            toast.error('Amount, monthly deduction and months must be more than 0');
            return;
        }
        if (Number(advanceEMI) > Number(advanceAmount)) {
            toast.error('Monthly deduction cannot be more than the advance amount');
            return;
        }
        if (!employee?.emp_id) {
            toast.error('Employee ID missing. Please save employee first.');
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const payload = {
                loan_type: advanceReason,
                total_amount: advanceAmount,
                monthly_emi: advanceEMI,
                disbursement_date: advanceDate,
                months_left: advanceMonths,
                status: 'ACTIVE'
            };
            const res = await fetch(`/api/employees/${employee.emp_id}/loans`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            }).then(r => r.json());

            if (res.success) {
                toast.success('Advance saved. The monthly deduction starts from the next payroll.');
                setShowAdvanceForm(false);
                const added = { ...payload, loan_id: res.data?.loan_id || `new-${Date.now()}`, total_amount: Number(advanceAmount), monthly_emi: Number(advanceEMI), months_left: Number(advanceMonths) };
                
                // reset form
                setAdvanceAmount('');
                setAdvanceEMI('');
                setAdvanceMonths('');
                setAdvanceReason('Salary Advance');
                
                // refresh list (the demo database stores nothing, so keep the new row if the server list lacks it)
                const fresh = await fetchLoans();
                if (!fresh || !fresh.some((l) => String(l.loan_id) === String(added.loan_id))) {
                    setLoans((prev) => [added, ...prev.filter((l) => String(l.loan_id) !== String(added.loan_id))]);
                    setLoanSummary((s) => ({ ...s, total_advance_granted: s.total_advance_granted + added.total_amount, pending_balance: s.pending_balance + added.total_amount }));
                }
            } else {
                toast.error(res.message || 'Failed to grant advance');
            }
        } catch (err) {
            console.error(err);
            toast.error('Error granting advance');
        }
    };

    // Auto-calculate salary structure from HR Settings → Pay Components rules
    useEffect(() => {
        if (basic <= 0) {
            setEmployerPf(0); setGratuity(0);
            setHra(0); setConveyance(0); setSpecialAllowance(0);
            setLta(0); setTransportAllowance(0); setMedicalReimbursement(0);
            setPf(0); setEsiEmployee(0); setEsiEmployer(0); setPt(0);
            return;
        }

        // Helper: calculate value from a component rule
        const calcVal = (comp) => {
            if (!comp || !comp.is_active) return null;
            const type = (comp.calc_type || '').toUpperCase();
            const val  = Number(comp.calc_value) || 0;
            if (type === 'PERCENT') return Math.round(basic * val / 100);
            if (type === 'FIXED')   return Math.round(val);
            return null;
        };

        // Map component codes to state setters
        const compMap = {
            'HRA':          setHra,
            'CONV':         setConveyance,
            'CONVEYANCE':   setConveyance,
            'SPL':          setSpecialAllowance,
            'SPECIAL':      setSpecialAllowance,
            'LTA':          setLta,
            'TRANSPORT':    setTransportAllowance,
            'TA':           setTransportAllowance,
            'MEDICAL':      setMedicalReimbursement,
            'PF':           setPf,
            'ESIEMP':       setEsiEmployee,
            'ESI_EMP':      setEsiEmployee,
            'ESIEMPR':      setEsiEmployer,
            'ESI_EMPR':     setEsiEmployer,
            'PT':           setPt,
        };

        if (payComponents.length > 0) {
            payComponents.forEach(comp => {
                const code = (comp.comp_code || '').toUpperCase().replace(/[-_ ]/g, '');
                const setter = compMap[code];
                if (setter) {
                    const v = calcVal(comp);
                    if (v !== null) setter(v);
                }
            });
        }

        // Always calculate employer-side contributions
        setEmployerPf(Math.min(Math.round(basic * 0.12), 1800));
        setGratuity(Math.round(basic * 0.0481));
    }, [basic, payComponents]);

    // Derived values
    const customEarnTotal = customEarnings.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
    const customDedTotal = customDeductions.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
    const grossSalary = basic + hra + lta + transportAllowance + medicalReimbursement + conveyance + specialAllowance + customEarnTotal;
    const totalDeductions = pf + esiEmployee + pt + tds + customDedTotal;
    
    const autoCalculateWageCode = () => {
        const input = window.prompt("Enter Target Annual CTC (in ₹):", "600000");
        if (!input || isNaN(input) || Number(input) <= 0) return;
        
        const targetCtcAnnual = Number(input);
        // Usually, CTC includes Employer PF & ESI.
        // Let's approximate Gross by removing standard employer shares.
        // Employer PF is 12% of Basic, Basic is 50% of Gross. So PF = 6% of Gross.
        // Gross + 6% of Gross = CTC  => Gross * 1.06 = CTC
        // So Gross = CTC / 1.06
        
        const grossAnnual = targetCtcAnnual / 1.06; 
        const grossMonthly = Math.round(grossAnnual / 12);
        
        // 50% Rule (Code on Wages)
        const calcBasic = Math.round(grossMonthly * 0.50);
        
        // Typical defaults
        const calcHra = Math.round(calcBasic * 0.40); // 40% of Basic
        const calcConv = 1600; 
        const calcSpl = grossMonthly - (calcBasic + calcHra + calcConv);
        
        // Deductions
        const calcPf = Math.round(calcBasic * 0.12);
        const calcEsi = grossMonthly <= 21000 ? Math.round(grossMonthly * 0.0075) : 0;
        
        setBasic(calcBasic);
        setHra(calcHra);
        setConveyance(calcConv);
        setSpecialAllowance(calcSpl > 0 ? calcSpl : 0);
        
        setPf(calcPf);
        setEsiEmployee(calcEsi);
        
        toast.success("Applied Labour Wage Code (50% Basic) rules!");
    };

    const netSalary = grossSalary - totalDeductions;
    const totalEmployerShare = employerPf + esiEmployer + earnLeave + (annualBonus/12) + mobileReimbursement + gratuity;
    const ctcMonthly = grossSalary + totalEmployerShare;
    const ctcAnnual = ctcMonthly * 12;

    const handleSave = async () => {
        if (!empName.trim()) { toast.error('Employee name is required'); return; }
        if (!deptId)         { toast.error('Please select a department'); return; }
        if (!joinDate)       { toast.error('Joining date is required'); return; }
        setIsSaving(true);
        const payload = {
            emp_code:            empCode,
            emp_name:            empName.trim(),
            father_name:         fatherName || null,
            gender:              gender,
            dob:                 dob || null,
            doj:                 joinDate,
            email:               officialEmail || email,
            personal_email:      personalEmail || null,
            mobile:              officialMobile || phone,
            alternate_mobile:    personalMobile || null,
            address:             currentAddress || null,
            dept_id:             Number(deptId),
            branch_id:           Number(branchId) || null,
            desig_id:            desigId ? Number(desigId) : null,
            shift_id:            Number(shiftId) || null,
            reporting_manager_id: reportingTo ? Number(reportingTo) : null,
        };
        const token = localStorage.getItem('token');
        const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
        try {
            let empId = employee?.emp_id;
            if (isEdit && empId) {
                const upRes = await fetch(`/api/employees/${empId}`, { method: 'PUT', headers, body: JSON.stringify(payload) }).then(r => r.json());
                if (upRes && !upRes.success) throw new Error(upRes.message || 'Failed to update employee');
            } else {
                const res = await fetch('/api/employees', { method: 'POST', headers, body: JSON.stringify(payload) }).then(r => r.json());
                if (!res.success) throw new Error(res.message || 'Failed to create employee');
                empId = res.data?.emp_id;
            }
            // Save salary structure if basic > 0
            if (empId && basic > 0) {
                const salPayload = {
                    basic,
                    hra,
                    da:               lta,
                    ta:               transportAllowance,
                    other_allowances: specialAllowance + medicalReimbursement + conveyance,
                    pf_employee:      pf,
                    pf_employer:      employerPf,
                    esi_employee:     esiEmployee,
                    esi_employer:     esiEmployer,
                    professional_tax: pt,
                    effective_from:   joinDate || new Date().toISOString().split('T')[0],
                };
                await fetch(`/api/employees/${empId}/salary-structure`, { method: 'POST', headers, body: JSON.stringify(salPayload) });
            }

            // Save leave balance
            if (empId) {
                const leavePayload = {
                    cl: clQuota,
                    sl: slQuota,
                    el: plQuota,
                    ml: mlQuota
                };
                await fetch(`/api/employees/${empId}/leave-balance`, { method: 'POST', headers, body: JSON.stringify(leavePayload) });
            }

            toast.success(isEdit ? 'Employee updated successfully!' : 'Employee onboarded successfully!');
            onClose();
        } catch (err) {
            toast.error(err.message || 'Failed to save employee.');
            console.error(err);
        } finally {
            setIsSaving(false);
        }
    };

    return (
    <EmployeeMasterContext.Provider value={{
        setActiveTab,
        aadharNumber,
        advanceAmount,
        advanceDate,
        advanceEMI,
        advanceMonths,
        advanceReason,
        allEmployees,
        annualBonus,
        assignedAssets,
        basic,
        bloodGroup,
        branchId,
        branches,
        contractEndDate,
        conveyance,
        ctcAnnual,
        ctcMonthly,
        currentAddress,
        customDeductions,
        customEarnings,
        departments,
        deptId,
        desigId,
        designations,
        dob,
        earnLeave,
        emergencyContact,
        empCode,
        empName,
        employee,
        employerPf,
        employmentType,
        esiEmployee,
        esiEmployer,
        fatherName,
        fnfData,
        gender,
        gratuity,
        grossSalary,
        handleAssignAsset,
        handleGrantAdvance,
        handleRevokeConfirm,
        hra,
        joinDate,
        leaveTypes,
        loanSummary,
        loans,
        maritalStatus,
        medicalReimbursement,
        mobileReimbursement,
        netSalary,
        newAsset,
        officialEmail,
        officialMobile,
        overview360,
        overview360Loading,
        panNumber,
        permanentAddress,
        personalEmail,
        personalMobile,
        pf,
        probationMonths,
        pt,
        reportingTo,
        revokeForm,
        revokingAsset,
        setAadharNumber,
        setAdvanceAmount,
        setAdvanceDate,
        setAdvanceEMI,
        setAdvanceMonths,
        setAdvanceReason,
        setAnnualBonus,
        setBasic,
        setBloodGroup,
        setBranchId,
        setContractEndDate,
        setConveyance,
        setCurrentAddress,
        setCustomDeductions,
        setCustomEarnings,
        setDeptId,
        setDesigId,
        setDob,
        setEarnLeave,
        setEmergencyContact,
        setEmpCode,
        setEmpName,
        setEmployerPf,
        setEmploymentType,
        setEsiEmployee,
        setEsiEmployer,
        setFatherName,
        setGender,
        setGratuity,
        setHra,
        setJoinDate,
        setMaritalStatus,
        setMedicalReimbursement,
        setMobileReimbursement,
        setNewAsset,
        setOfficialEmail,
        setOfficialMobile,
        setPanNumber,
        setPermanentAddress,
        setPersonalEmail,
        setPersonalMobile,
        setPf,
        setProbationMonths,
        setPt,
        setReportingTo,
        setRevokeForm,
        setRevokingAsset,
        setShiftId,
        setShowAdvanceForm,
        setShowAdvanceHistory,
        setShowAssetDrawer,
        setShowOverview,
        setSpecialAllowance,
        setTds,
        setTransportAllowance,
        setViewingAsset,
        shiftId,
        shifts,
        showAdvanceForm,
        specialAllowance,
        tds,
        tdsData,
        totalDeductions,
        totalEmployerShare,
        transportAllowance,
        viewingAsset,
    }}>
<div className="emp-form tw:w-full">
        <ProfileStyles />

        <ProfileHeader
            onClose={onClose}
            photo={photo} setPhoto={setPhoto} photoBusy={photoBusy} uploadPhoto={uploadPhoto} removePhoto={removePhoto}
            empName={empName}
            roleLine={`${[empRole, dept].filter(Boolean).join(', ') || 'New employee'}${empCode ? ` · ${empCode}` : ''}`}
            employee={employee} isEdit={isEdit}
            showOverview={showOverview} setShowOverview={setShowOverview}
            onSave={handleSave} isSaving={isSaving}
            activeTab={activeTab} setActiveTab={setActiveTab}
        />

        {/* ── BODY CONTENT — scrolled by parent container ──────────────────── */}
        <div className="tw:pt-[16px] tw:px-0 tw:pb-[24px]">
                {activeTab === 'personal' && (
                    <PersonalTab />
                )}
                {activeTab === 'family' && <FamilyTab empId={employee?.emp_id} />}
                {activeTab === 'kyc' && <KycTab empId={employee?.emp_id} />}
                {activeTab === 'timeline' && <TimelineTab employee={employee} />}

                {activeTab === 'jobhistory' && (
                    <JobHistoryTab empId={employee?.emp_id}
                        current={{ department: employee?.dept_name || employee?.dept, designation: employee?.desig_name || employee?.role, location: employee?.branch_name || employee?.location }} />
                )}

                {activeTab === 'structure' && (
                    <StructureTab />
                )}
                {activeTab === 'leaves' && (
                    <LeavesTab />
                )}
                {activeTab === 'assets' && (
                    <AssetsTab />
                )}
                
                {/* 5. LOANS & ADVANCES TAB */}
                {activeTab === 'advances' && (
                    <AdvancesTab />
                )}
                
                {/* 6. TDS DECLARATIONS TAB */}
                {activeTab === 'tds' && (
                    <TdsTab />
                )}
                
                {/* 8. LETTERS & DOCS TAB */}
                {activeTab === 'letters' && (
                    <LettersTab />
                )}

                {/* 7. F&F SETTLEMENT TAB */}
                {activeTab === 'fnf' && (
                    <FnfTab />
                )}
            </div>

            <ProfileFooter
                activeTab={activeTab}
                sendWelcomeEmail={sendWelcomeEmail} setSendWelcomeEmail={setSendWelcomeEmail}
                onClose={onClose} onSave={handleSave} isSaving={isSaving}
            />

        {/* 360 Overview Drawer */}
        {showOverview && (
            <OverviewSection />
        )}
        

        {/* ASSIGN ASSET DRAWER */}
        {showAssetDrawer && <AssetDrawer />}

        {/* REVOKE ASSET MODAL */}
        {revokingAsset && <RevokingAssetSection />}

        {/* VIEW DETAILS DRAWER */}
        {viewingAsset && <ViewingAssetSection />}
    </div>
    </EmployeeMasterContext.Provider>
    );
}
