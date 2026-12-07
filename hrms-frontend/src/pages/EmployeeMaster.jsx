import { Briefcase, Calculator, Calendar, CalendarDays, Camera, ChevronLeft, Eye, FileText, Hash, IndianRupee, Laptop, LogOut, Mail, MapPin, Phone, Printer, Save, ShieldCheck, User, Wallet, X } from 'lucide-react';

// Profile tabs, grouped so they fit on one line. Each group has one or more sections.
// Section ids are the old tab ids, so the rest of this file keeps working unchanged.
const TAB_GROUPS = [
    { id: 'g-personal', label: 'Personal',            icon: User,        subs: [{ id: 'personal', label: 'Personal info' }, { id: 'family', label: 'Family & nominees', isNew: true }, { id: 'kyc', label: 'KYC & IDs', isNew: true }] },
    { id: 'g-job',      label: 'Job',                 icon: Briefcase,   subs: [{ id: 'timeline', label: 'Timeline' }, { id: 'jobhistory', label: 'Job history', isNew: true }] },
    { id: 'g-time',     label: 'Time off',            icon: Calendar,    subs: [{ id: 'leaves', label: 'Leaves' }] },
    { id: 'g-pay',      label: 'Pay',                 icon: IndianRupee, subs: [{ id: 'structure', label: 'Salary & CTC' }, { id: 'tds', label: 'TDS & declarations' }, { id: 'advances', label: 'Loans & advances' }] },
    { id: 'g-docs',     label: 'Assets & documents',  icon: Laptop,      subs: [{ id: 'assets', label: 'Assets' }, { id: 'letters', label: 'Letters & docs' }] },
    { id: 'g-exit',     label: 'Exit',                icon: LogOut,      subs: [{ id: 'fnf', label: 'F&F settlement' }] },
];
// These sections save on their own; the footer's "Save employee profile" does not apply to them
const SELF_SAVING = ['family', 'kyc', 'jobhistory', 'timeline'];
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
import './employee-master/profile.css';
import { setPhotoFor } from './hr/photos';
import OverviewSection from './employee-master/parts/OverviewSection';
import { fmtDate, todayYmd } from './employee-master/profileApi';
import AssetDrawer from './employee-master/parts/AssetDrawer';
import RevokingAssetSection from './employee-master/parts/RevokingAssetSection';
import ViewingAssetSection from './employee-master/parts/ViewingAssetSection';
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

// Short names for the single row of profile tabs
const TAB_SHORT = {
    personal: 'Personal info', timeline: 'Timeline', family: 'Family & nominees', kyc: 'KYC & IDs', jobhistory: 'Job history',
    leaves: 'Leaves', structure: 'Salary & CTC', tds: 'TDS', advances: 'Loans & advances',
    assets: 'Assets', letters: 'Letters & docs', fnf: 'Exit & F&F',
};

export default function EmployeeMaster({ employee, onClose, initialTab, initialAction, prefill }) {
    const isEdit = !!employee;
    const seed = employee || prefill || null;   // a new employee can start from a hired candidate

    // Tabs inside the Master
    const [activeTab, setActiveTab] = useState(initialTab || 'personal');
    const [showOverview, setShowOverview] = useState(false);
    const [overview360, setOverview360] = useState(null);
    const [overview360Loading, setOverview360Loading] = useState(false);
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

    // Basic Info States
    // ── Profile photo: crop to a square, shrink to 256 px, upload ───────────
    const [photo, setPhoto] = useState(employee?.profile_pic || employee?.photo || employee?.photo_url || null);
    const [photoBusy, setPhotoBusy] = useState(false);
    const photoHeaders = () => ({ 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token') || ''}` });
    const uploadPhoto = async (file) => {
        if (!employee?.emp_id) { toast.error('Save the employee first, then add a photo.'); return; }
        if (!/^image\/(jpeg|png|webp)$/.test(file.type)) { toast.error('Choose a JPG, PNG or WebP image.'); return; }
        if (file.size > 10 * 1024 * 1024) { toast.error('That image is larger than 10 MB.'); return; }
        setPhotoBusy(true);
        try {
            const url = URL.createObjectURL(file);
            const img = await new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = url; });
            const side = Math.min(img.naturalWidth, img.naturalHeight);
            const c = document.createElement('canvas');
            c.width = c.height = 256;
            const g = c.getContext('2d');
            g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256);
            g.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, 256, 256);
            URL.revokeObjectURL(url);
            const res = await fetch(`/api/employees/${employee.emp_id}/photo`, {
                method: 'PUT', headers: photoHeaders(), body: JSON.stringify({ image: c.toDataURL('image/jpeg', 0.86) }),
            });
            const j = await res.json().catch(() => ({}));
            if (!res.ok || !j.success) throw new Error(j.message || 'Could not save the photo.');
            setPhoto(j.data.profile_pic);
            setPhotoFor({ empId: employee.emp_id, code: employee.emp_code, name: empName }, j.data.profile_pic);
            toast.success('Photo updated');
        } catch (err) {
            toast.error(err?.message && err.message !== '[object Event]' ? err.message : 'Could not read that image.');
        } finally {
            setPhotoBusy(false);
        }
    };
    const removePhoto = async () => {
        if (!employee?.emp_id || !window.confirm('Remove this photo?')) return;
        setPhotoBusy(true);
        try {
            const res = await fetch(`/api/employees/${employee.emp_id}/photo`, { method: 'DELETE', headers: photoHeaders() });
            const j = await res.json().catch(() => ({}));
            if (!res.ok || !j.success) throw new Error(j.message || 'Could not remove the photo.');
            setPhoto(null);
            setPhotoFor({ empId: employee.emp_id, code: employee.emp_code, name: empName }, null);
            toast.success('Photo removed');
        } catch (err) {
            toast.error(err.message);
        } finally {
            setPhotoBusy(false);
        }
    };

    const [empName, setEmpName] = useState(seed?.full_name || seed?.name || '');
    const [empRole, setEmpRole] = useState(seed?.role || '');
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
        if (!showOverview || !employee?.emp_id) return;
        setOverview360Loading(true);
        const token = localStorage.getItem('token');
        const h = { Authorization: 'Bearer ' + token };
        const empId = employee.emp_id;
        Promise.allSettled([
            fetch(`/api/employees/${empId}/salary-structure`, { headers: h }).then(r => r.json()),
            fetch(`/api/employees/${empId}/leave-balance`, { headers: h }).then(r => r.json()),
            fetch(`/api/employees/${empId}/loans`, { headers: h }).then(r => r.json()),
            fetch(`/api/employees/${empId}/assets`, { headers: h }).then(r => r.json()),
        ]).then(([salRes, lbRes, loanRes, assetRes]) => {
            const sal = salRes.status === 'fulfilled' && salRes.value.success ? salRes.value.data : null;
            const leaveBal = lbRes.status === 'fulfilled' && lbRes.value.success ? lbRes.value.data : [];
            const loans = loanRes.status === 'fulfilled' && loanRes.value.success ? loanRes.value.data : [];
            const assets = assetRes.status === 'fulfilled' && assetRes.value.success ? assetRes.value.data : [];
            
            // Calculate total leave balance
            const totalLeave = leaveBal.reduce((sum, lb) => sum + (lb.closing_bal || 0), 0);
            const maxLeave = leaveBal.reduce((sum, lb) => sum + (lb.max_annual_days || lb.credited || 21), 0) || 42;
            
            // Get pending loans
            const activeLoans = loans.filter(l => l.status === 'Approved' && l.balance_amount > 0);
            const totalPendingLoan = activeLoans.reduce((sum, l) => sum + (l.balance_amount || 0), 0);
            const totalEMI = activeLoans.reduce((sum, l) => sum + (l.monthly_recovery || 0), 0);
            
            setOverview360({
                ctcAnnual: sal?.ctc_annual || 0,
                totalLeave,
                maxLeave,
                activeLoans,
                totalPendingLoan,
                totalEMI,
                assets,
            });
        }).finally(() => setOverview360Loading(false));
    }, [showOverview, employee?.emp_id]);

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

    const inputStyle = { width: '100%', padding: '4px 10px', border: '1px solid #d1d1d1', borderBottomColor: '#616161', borderRadius: '4px', fontSize: '13px', height: '32px', outline: 'none', boxSizing: 'border-box', color: '#0f172a', backgroundColor: '#ffffff', transition: 'all 0.2s', boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.02)' };
    const labelStyle = { display: 'block', fontSize: '13px', fontWeight: '500', color: '#424242', marginBottom: '4px' };
    
    const tabStyle = (isActive) => ({
        padding: '13px 16px',
        background: 'transparent',
        color: isActive ? '#242424' : '#616161',
        borderWidth: 0,
        borderBottom: isActive ? '3px solid #2563eb' : '3px solid transparent',
        borderRadius: 0,
        fontWeight: isActive ? '600' : '400',
        cursor: 'pointer',
        fontSize: '13px',
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        outline: 'none',
        transition: 'all 0.15s ease',
        textTransform: 'none',
        letterSpacing: '0',
        whiteSpace: 'nowrap',
        flexShrink: 0,
    });

    
    
    
    
    const renderSalaryRow = (label, value, setter, isSubtotal = false, highlightColor = null, borderColor = '#e2e8f0') => (
        <div style={{ display: 'flex', alignItems: 'center', padding: '12px 24px', borderBottom: `1px solid ${borderColor}`, transition: 'all 0.2s', background: isSubtotal ? '#f8fafc' : 'transparent' }}>
            <div style={{ flex: 1, fontWeight: isSubtotal ? '800' : '600', color: highlightColor || '#1e293b', fontSize: isSubtotal ? '13px' : '12px', textTransform: 'uppercase' }}>{label}</div>
            
            {/* Monthly Column */}
            <div style={{ width: '180px', display: 'flex', justifyContent: 'flex-end' }}>
                {setter ? 
                    <div style={{ position: 'relative', width: '130px' }}>
                        <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', fontSize: '13px', fontWeight: 500 }}>{'₹'}</span>
                        <input type="number" value={value || ''} onChange={e => setter(Number(e.target.value))} style={{ width: '100%', textAlign: 'right', padding: '6px 10px 6px 24px', border: '1px solid #e2e8f0', borderRadius: '6px', outline: 'none', fontSize: '13px', background: '#fff', fontWeight: '500', color: '#1e293b', transition: 'all 0.2s', boxSizing: 'border-box' }} onFocus={(e) => { e.target.style.borderColor = '#2563eb'; e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.1)'; }} onBlur={(e) => { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none'; }} />
                    </div>
                    : <span style={{ fontWeight: '500', fontSize: '14px', color: highlightColor || '#1e293b' }}>{'₹'} {value.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                }
            </div>

            {/* Annual Column */}
            <div style={{ width: '150px', textAlign: 'right', fontWeight: '500', color: highlightColor || '#1e293b', fontSize: '14px', display: 'flex', justifyContent: 'flex-end' }}>
                {'₹'} {(value * 12).toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}
            </div>
        </div>
    );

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
        inputStyle,
        joinDate,
        labelStyle,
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
        renderSalaryRow,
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
<div className="emp-form" style={{ width: '100%' }}>
        <style>{`
            @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
            
            .print-only { display: none; }
            
            /* Hide number input arrows */
            input[type=number]::-webkit-inner-spin-button, 
            input[type=number]::-webkit-outer-spin-button { 
                -webkit-appearance: none; 
                margin: 0; 
            }
            input[type=number] { 
                -moz-appearance: textfield; 
            }

            @keyframes slideInRight {
                from { transform: translateX(100%); }
                to { transform: translateX(0); }
            }
            @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            .emp-form {
                font-family: 'IBM Plex Sans', sans-serif !important;
            }
            .emp-form input, .emp-form select, .emp-form textarea, .emp-form input::placeholder, .emp-form table, .emp-form th, .emp-form td {
                font-family: 'IBM Plex Sans', sans-serif !important;
            }
            .emp-form input, .emp-form select, .emp-form textarea {
                text-transform: uppercase;
            }
            .emp-form input::placeholder {
                color: #94a3b8 !important;
            }
            .emp-form input:focus, .emp-form select:focus, .emp-form textarea:focus {
                background-color: #fff !important;
                border-color: #2563eb !important;
                box-shadow: 0 0 0 3px rgba(99,102,241,0.15) !important;
            }
            .emp-form input:hover, .emp-form select:hover, .emp-form textarea:hover {
                border-color: #64748b !important;
            }

            @media print {
                #salary-breakup-container .monthly-annual-pill {
                    padding: 0 !important; font-size: 11px !important; font-weight: 800 !important;
                    box-shadow: none !important; border: none !important;
                    background: transparent !important; color: #475569 !important;
                }
                #salary-breakup-container .monthly-annual-pill svg { display: none !important; }
                .no-print-custom { display: none !important; }
                  #salary-breakup-container input::placeholder { color: transparent !important; }
                  #salary-breakup-container select, #salary-breakup-container .no-print-custom { display: none !important; }
                  #salary-breakup-container input::placeholder { color: transparent !important; }
                  #salary-breakup-container input[type="text"] {
                      border: none !important; background: transparent !important;
                      box-shadow: none !important; padding: 0 !important;
                      height: auto !important; font-size: 10px !important;
                      color: #0f172a !important; text-align: left !important;
                  }
                  #salary-breakup-container input[type="number"] {
                    border: none !important; background: transparent !important;
                    box-shadow: none !important; padding: 0 !important;
                    height: auto !important; font-size: 10px !important;
                    color: #0f172a !important; text-align: right !important;
                    -moz-appearance: textfield;
                }
                #salary-breakup-container input[type="number"]::-webkit-outer-spin-button,
                #salary-breakup-container input[type="number"]::-webkit-inner-spin-button {
                    -webkit-appearance: none; margin: 0;
                }
                #salary-breakup-container .monthly-annual-pill { padding: 2px 6px !important; font-size: 11px !important; border: none !important; }
                .print-only h1 { font-size: 16px !important; margin-bottom: 2px !important; }
                .print-only div[style*="font-size: 10px"] { font-size: 8px !important; margin-bottom: 4px !important; }
                .print-only div[style*="ANNEXURE"] { padding: 2px 12px !important; font-size: 9px !important; }
                @page { margin: 15mm; size: A4 portrait; }
                .print-only { display: block !important; }
                .no-print { display: none !important; }
                body * { visibility: hidden; }
                #salary-breakup-container, #salary-breakup-container * { visibility: visible; }
                #salary-breakup-container { position: absolute; left: 50%; top: 15mm; width: 95%; transform: translateX(-50%); gap: 0px !important; padding: 0 !important; }
                .action-bar { display: none !important; }
                #salary-breakup-container div[style*="padding: 12px 24px"] { padding: 1px 8px !important; border-bottom: 1px solid #f1f5f9 !important; }
                #salary-breakup-container div[style*="padding: 16px 24px"] { padding: 4px 8px !important; }
                #salary-breakup-container div[style*="padding: 24px"] { padding: 6px 8px !important; gap: 2px !important; margin-top: 4px !important; }
                #salary-breakup-container h4 { font-size: 11px !important; margin: 0 0 2px 0 !important; }
                #salary-breakup-container [style*="fontSize: 12px"] { font-size: 9px !important; }
                #salary-breakup-container [style*="fontSize: 13px"] { font-size: 10px !important; }
                #salary-breakup-container [style*="fontSize: 14px"] { font-size: 10px !important; }
                #salary-breakup-container [style*="fontSize: 20px"] { font-size: 14px !important; }
                #salary-breakup-container [style*="fontSize: 24px"] { font-size: 16px !important; }
                #salary-breakup-container [style*="fontSize: 28px"] { font-size: 16px !important; }
                #salary-breakup-container .mt-4 { margin-top: 4px !important; }
                #salary-breakup-container .mb-4 { margin-bottom: 4px !important; }
            }
        `}</style>

        {/* ── STICKY HEADER WRAPPER — profile + tabs stay fixed ──────────── */}
        <div className="ep-head eph1">

        {/* ── One line: back · photo · name, role, status · actions ─────────── */}
        <div className="eph1-row">
            <button type="button" className="eph1-back" onClick={onClose} title="Back to employees" aria-label="Back to employees"><ChevronLeft size={18} /></button>
            <span className="eph1-ava-wrap">
                <label className={`eph-ava eph1-ava${photo ? ' has-photo' : ''}${photoBusy ? ' is-busy' : ''}`} title={photo ? 'Change photo' : 'Add photo'}>
                    {photo
                        ? <img src={photo} alt="" onError={() => setPhoto(null)} />
                        : <span>{empName ? empName.split(' ').filter(Boolean).map((n) => n[0]).slice(0, 2).join('').toUpperCase() : <User size={20} />}</span>}
                    <i className="eph-cam"><Camera size={13} /></i>
                    <input type="file" accept="image/jpeg,image/png,image/webp" style={{ display: 'none' }} disabled={photoBusy}
                        onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) uploadPhoto(f); }} />
                </label>
                {photo && !photoBusy && (
                    <button type="button" className="eph1-ava-x" onClick={removePhoto} title="Remove photo" aria-label="Remove photo"><X size={11} /></button>
                )}
            </span>
            <div className="eph1-who">
                <h2>{empName || 'New employee'}</h2>
                <span className="eph1-role">{[empRole, dept].filter(Boolean).join(', ') || 'New employee'}{empCode ? ` · ${empCode}` : ''}</span>
                <span className={`ep-status ${String(employee?.status || 'Active').toLowerCase().replace(/\s+/g, '-')}`}>{employee?.status || (isEdit ? 'Active' : 'Draft')}</span>
            </div>
            <div className="eph-actions">
                <button type="button" className={`eph-btn${showOverview ? ' is-on' : ''}`} onClick={() => setShowOverview(!showOverview)}>
                    <Eye size={15} /> 360° view
                </button>
                <button type="button" className="eph-btn icon" onClick={() => window.print()} title="Print" aria-label="Print"><Printer size={16} /></button>
                <button type="button" className="eph-btn primary" onClick={handleSave} disabled={isSaving}><Save size={15} /> {isSaving ? 'Saving…' : 'Save'}</button>
            </div>
        </div>

        {/* ── Every section as one row of tabs ──────────────────────────────── */}
        <div className="eph1-tabs" role="tablist" aria-label="Employee profile">
            {TAB_GROUPS.flatMap((g) => g.subs).map((t) => (
                <button key={t.id} type="button" role="tab" aria-selected={activeTab === t.id}
                    className={`eph1-tab${activeTab === t.id ? ' is-active' : ''}`} onClick={() => setActiveTab(t.id)}>
                    {TAB_SHORT[t.id] || t.label}
                </button>
            ))}
        </div>
        </div>{/* END sticky header wrapper */}

        {/* ── BODY CONTENT — scrolled by parent container ──────────────────── */}
        <div className="ep-content">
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

            {/* We recreate the footer directly to avoid broken HTML */}
            <div className="ep-footer">
                {SELF_SAVING.includes(activeTab) ? (
                    <span style={{ fontSize: '13px', color: '#616161' }}>This section has its own Save button. Changes here are saved straight away.</span>
                ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <input type="checkbox" id="welcomeMail" checked={sendWelcomeEmail} onChange={e=>setSendWelcomeEmail(e.target.checked)} style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: '#2563eb' }} />
                    <label htmlFor="welcomeMail" style={{ fontSize: '14px', fontWeight: 500, color: '#475569', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', textTransform: 'none' }}>
                        {activeTab === 'fnf' ? 'Send Relieving & Experience Letter to Staff' : 'Send Welcome & Onboarding Email to Staff'} 
                        <span style={{ padding: '2px 8px', background: '#dbeafe', color: '#1d4ed8', borderRadius: '4px', fontSize: '11px', fontWeight: '500' }}>Automated</span>
                    </label>
                </div>
                )}
                <div style={{ display: 'flex', gap: '12px' }}>
                    <button onClick={onClose} style={{ padding: '10px 24px', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', fontWeight: 500, cursor: 'pointer', color: '#334155', transition: 'all 0.2s', textTransform: 'none' }}>Cancel</button>
                    {!SELF_SAVING.includes(activeTab) && <button onClick={handleSave} disabled={isSaving} style={{ padding: '10px 24px', background: isSaving ? '#2563eb' : '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 500, cursor: isSaving ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '8px', opacity: isSaving ? 0.8 : 1, boxShadow: '0 2px 4px rgba(37,99,235,0.3)', transition: 'all 0.2s', textTransform: 'none' }}>
                        <Save size={16}/> {isSaving ? 'Saving...' : (activeTab === 'fnf' ? 'Save & Complete F&F' : 'Save Employee Profile')}
                    </button>}
                </div>
            </div>
        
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
