import { Building2, Calculator, Clock, FileText, Fingerprint, Landmark, MapPin, Settings, ShieldCheck, Zap } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import HolidaysTab from './payroll-settings/tabs/HolidaysTab';
import AutomationsTab from './payroll-settings/tabs/AutomationsTab';
import ComponentsTab from './payroll-settings/tabs/ComponentsTab';
import SlabsTab from './payroll-settings/tabs/SlabsTab';
import LeavePoliciesTab from './payroll-settings/tabs/LeavePoliciesTab';
import PayslipTab from './payroll-settings/tabs/PayslipTab';
import StatutoryTab from './payroll-settings/tabs/StatutoryTab';
import PoliciesTab from './payroll-settings/tabs/PoliciesTab';
import OrgTab from './payroll-settings/tabs/OrgTab';
import ShiftsTab from './payroll-settings/tabs/ShiftsTab';
import BiometricsTab from './payroll-settings/tabs/BiometricsTab';
import EditModal from './payroll-settings/parts/EditModal';
import LeaveModal from './payroll-settings/parts/LeaveModal';
import ShiftModal from './payroll-settings/parts/ShiftModal';
import GeoModal from './payroll-settings/parts/GeoModal';
import TaxModal from './payroll-settings/parts/TaxModal';
import HolidayModal from './payroll-settings/parts/HolidayModal';
import { PayrollSettingsContext } from './payroll-settings/context';

// `section` / `onSectionChange` come from the HR sidebar, which lists the settings sections.
// Without them the page shows its own section menu (kept for any other place that uses it).
const PayrollSettings = ({ section, onSectionChange }) => {
    const [ownTab, setOwnTab] = useState('components');
    const controlled = section != null;
    const activeTab = controlled ? section : ownTab;
    const setActiveTab = controlled ? (onSectionChange || (() => {})) : setOwnTab;
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
    const [leaveEditingItem, setLeaveEditingItem] = useState(null);
    const [isOrgModalOpen, setIsOrgModalOpen] = useState(false);
    const [orgModalType, setOrgModalType] = useState('Department');
    const [orgEditingItem, setOrgEditingItem] = useState(null);
    const [editingComponent, setEditingComponent] = useState(null);
    const [isHolidayModalOpen, setIsHolidayModalOpen] = useState(false);
    const [holidayForm, setHolidayForm] = useState({ holiday_name: '', holiday_date: '', holiday_type: 'National' });
    const [holidaySaving, setHolidaySaving] = useState(false);
    const [holidayYear, setHolidayYear] = useState(new Date().getFullYear());

    const [departments, setDepartments] = useState([]);
    const [roles, setRoles] = useState([]);
    const [designations, setDesignations] = useState([]);
    const [taxSlabs, setTaxSlabs] = useState([]);
    const [appSettings, setAppSettings] = useState({});
    const [shifts, setShifts] = useState([]);
    const [components, setComponents] = useState([]);
    const [holidays, setHolidays] = useState([]);
    const [leaveTypes, setLeaveTypes] = useState([]);
    const [settingsLoading, setSettingsLoading] = useState(true);
    const [companyProfile, setCompanyProfile] = useState({ name: '', address: '', logo: null });
    const [attPolicyShift, setAttPolicyShift] = useState('global');
    const [attPolicyValues, setAttPolicyValues] = useState({ inTime: '09:30', outTime: '18:30', lateGrace: 15, earlyOutGrace: 15, fullDayHrs: 8, halfDayHrs: 4.5, absentHrs: 2, maxLate: 3, otMins: 60, otRate: 1.5, weeklyOff: 'Sun', lateDed: 'halfday', sandwichRule: false, regularizeDays: 3, awlAction: 'lop' });
    const [bioDevices, setBioDevices] = useState([]);
    const [selectedBioId, setSelectedBioId] = useState(null);

    useEffect(() => {
        const token = localStorage.getItem('token');
        const h = { Authorization: `Bearer ${token}` };
        setSettingsLoading(true);
        Promise.allSettled([
            fetch('/api/hr-masters/pay-components', { headers: h }).then(r => r.json()),
            fetch(`/api/hr-masters/holidays?year=${holidayYear}`, { headers: h }).then(r => r.json()),
            fetch('/api/hr-masters/leave-types', { headers: h }).then(r => r.json()),
            fetch('/api/hr-masters/departments', { headers: h }).then(r => r.json()),
            fetch('/api/hr-masters/shifts', { headers: h }).then(r => r.json()),
            fetch('/api/hr-masters/company-profile', { headers: h }).then(r => r.json()),
            fetch('/api/hr-masters/designations', { headers: h }).then(r => r.json()),
            fetch('/api/hr-masters/tax-slabs', { headers: h }).then(r => r.json()),
            fetch('/api/hr-masters/app-settings', { headers: h }).then(r => r.json()),
            fetch('/api/hr-masters/devices', { headers: h }).then(r => r.json()),
        ]).then(([pcRes, hRes, ltRes, dRes, shRes, cpRes, desigRes, taxRes, appSetRes]) => {
            if (pcRes.status === 'fulfilled' && pcRes.value.success) {
                setComponents(pcRes.value.data.map(c => ({
                    id: c.comp_id,
                    name: c.comp_name,
                    code: c.comp_code,
                    type: c.comp_type === 'EARNING' ? 'Earning' : c.comp_type === 'DEDUCTION' ? 'Deduction' : 'Employer Share',
                    calc: `${c.calc_type} ${c.calc_value ? '(' + c.calc_value + ')' : ''}`.trim(),
                    taxable: !!c.is_taxable,
                    active: !!c.is_active,
                    annexure: true,
                    printOnPayslip: true,
                    hideIfZero: false,
                })));
            }
            if (hRes.status === 'fulfilled' && hRes.value.success) setHolidays(hRes.value.data || []);
            if (ltRes.status === 'fulfilled' && ltRes.value.success) {
            const data = ltRes.value.data || [];
            if (data.length === 0) {
                setLeaveTypes([
                    { leave_type_id: 1, leave_name: 'Casual Leave', leave_code: 'CL', max_annual_days: 12, is_paid: 1, carry_forward: 0, allow_half_day: 1, applicable_to: 'All' },
                    { leave_type_id: 2, leave_name: 'Sick Leave', leave_code: 'SL', max_annual_days: 12, is_paid: 1, carry_forward: 1, max_carry_days: 12, allow_half_day: 1, applicable_to: 'All' },
                    { leave_type_id: 3, leave_name: 'Maternity Leave', leave_code: 'ML', max_annual_days: 180, is_paid: 1, carry_forward: 0, allow_half_day: 0, applicable_to: 'Female' }
                ]);
            } else {
                setLeaveTypes(data);
            }
        }
            if (dRes.status === 'fulfilled' && dRes.value.success) setDepartments((dRes.value.data || []).map(d => d.dept_name));
            if (shRes.status === 'fulfilled' && shRes.value.success) {
                setShifts((shRes.value.data || []).map(s => ({
                    id: s.shift_id,
                    name: s.shift_name,
                    inTime: s.in_time ? new Date(s.in_time).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }) : '09:30 AM',
                    outTime: s.out_time ? new Date(s.out_time).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }) : '06:30 PM',
                    grace: '15 Mins',
                    workingDays: 'MON - SAT',
                    isDefault: s.shift_id === 1,
                })));
            }
            if (cpRes.status === 'fulfilled' && cpRes.value.success) {
                setCompanyProfile({
                    name: cpRes.value.data.company_name,
                    address: cpRes.value.data.address,
                    logo: cpRes.value.data.logo_url
                });
            }
            if (desigRes?.status === 'fulfilled' && desigRes.value.success) {
                setDesignations((desigRes.value.data || []).map(d => d.designation_name || d.desig_name));
            }
            if (taxRes?.status === 'fulfilled' && taxRes.value.success) {
                setTaxSlabs(taxRes.value.data || []);
            }
            if (appSetRes?.status === 'fulfilled' && appSetRes.value.success) {
                setAppSettings(appSetRes.value.data || {});
            }
            if (desigRes?.status === 'fulfilled' && desigRes.value.success) {
                setDesignations((desigRes.value.data || []).map(d => d.designation_name || d.desig_name));
            }
            if (taxRes?.status === 'fulfilled' && taxRes.value.success) {
                setTaxSlabs(taxRes.value.data || []);
            }
            if (appSetRes?.status === 'fulfilled' && appSetRes.value.success) {
                setAppSettings(appSetRes.value.data || {});
            }
        }).finally(() => setSettingsLoading(false));
    }, []);

    useEffect(() => {
        const token = localStorage.getItem('token');
        fetch(`/api/hr-masters/holidays?year=${holidayYear}`, { headers: { Authorization: `Bearer ${token}` } })
            .then(r => r.json())
            .then(res => {
                if (res.success) setHolidays(res.data || []);
            })
            .catch(err => console.error('Error fetching holidays', err));
    }, [holidayYear]);

    const [isTaxModalOpen, setIsTaxModalOpen] = useState(false);
    const [taxEditingItem, setTaxEditingItem] = useState(null);
    const [isGeoModalOpen, setIsGeoModalOpen] = useState(false);
    const [geoEditingItem, setGeoEditingItem] = useState(null);
    const [isShiftModalOpen, setIsShiftModalOpen] = useState(false);
    const [shiftEditingItem, setShiftEditingItem] = useState(null);

    
    const updateSetting = async (key, val) => {
        setAppSettings(prev => ({ ...prev, [key]: val }));
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('/api/hr-masters/app-settings', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({ [key]: val })
            }).then(r => r.json());
            if (res.success) {
                toast.success('Setting updated successfully!');
            } else {
                toast.error(res.message || 'Failed to update setting');
            }
        } catch (err) {
            toast.error('Error updating setting');
        }
    };

    
    const handleSaveHoliday = async () => {
        if (!holidayForm.holiday_name || !holidayForm.holiday_date) {
            toast.error('Holiday name and date are required');
            return;
        }
        setHolidaySaving(true);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('/api/hr-masters/holidays', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify(holidayForm)
            }).then(r => r.json());
            
            if (res.success) {
                toast.success('Holiday added successfully!');
                setIsHolidayModalOpen(false);
                setHolidayForm({ holiday_name: '', holiday_date: '', holiday_type: 'National' });
                // Re-fetch holidays
                const hRes = await fetch(`/api/hr-masters/holidays?year=${holidayYear}`, {
                    headers: { Authorization: `Bearer ${token}` }
                }).then(r => r.json());
                if (hRes.success) setHolidays(hRes.data || []);
            } else {
                toast.error(res.message || 'Failed to add holiday');
            }
        } catch (err) {
            toast.error('Error saving holiday');
            console.error(err);
        } finally {
            setHolidaySaving(false);
        }
    };

    const toggleHolidayStatus = async (id, currentStatus) => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`/api/hr-masters/holidays/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({ is_active: !currentStatus })
            }).then(r => r.json());
            
            if (res.success) {
                toast.success('Holiday status updated!');
                setHolidays(holidays.map(h => h.holiday_id === id ? { ...h, is_active: !currentStatus } : h));
            } else {
                toast.error(res.message || 'Failed to update holiday status');
            }
        } catch (err) {
            toast.error('Error updating holiday status');
            console.error(err);
        }
    };

    const openEditModal = (comp = null) => {
        setEditingComponent(comp);
        setIsModalOpen(true);
    };

    const renderTab = (id, icon, label) => (
        <button
            onClick={() => setActiveTab(id)}
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                width: '100%',
                padding: '12px 16px',
                background: activeTab === id ? '#f1f5f9' : 'transparent',
                border: 'none',
                borderLeft: activeTab === id ? '4px solid #2563eb' : '4px solid transparent',
                borderRadius: '0 8px 8px 0',
                color: activeTab === id ? '#0f172a' : '#64748b',
                fontWeight: activeTab === id ? '800' : '700',
                fontSize: '13px',
                cursor: 'pointer',
                transition: 'all 0.2s',
                textAlign: 'left',
            }}
            onMouseEnter={e => { if (activeTab !== id) e.currentTarget.style.background = '#f8fafc'; }}
            onMouseLeave={e => { if (activeTab !== id) e.currentTarget.style.background = 'transparent'; }}
        >
            {React.cloneElement(icon, { color: activeTab === id ? '#2563eb' : '#94a3b8' })}
            {label}
        </button>
    );

    return (
        <PayrollSettingsContext.Provider value={{
        appSettings,
        attPolicyShift,
        attPolicyValues,
        bioDevices,
        companyProfile,
        components,
        departments,
        designations,
        editingComponent,
        geoEditingItem,
        handleSaveHoliday,
        holidayForm,
        holidaySaving,
        holidayYear,
        holidays,
        leaveEditingItem,
        leaveTypes,
        openEditModal,
        selectedBioId,
        setAppSettings,
        setAttPolicyShift,
        setAttPolicyValues,
        setBioDevices,
        setGeoEditingItem,
        setHolidayForm,
        setHolidayYear,
        setIsGeoModalOpen,
        setIsHolidayModalOpen,
        setIsLeaveModalOpen,
        setIsModalOpen,
        setIsOrgModalOpen,
        setIsShiftModalOpen,
        setIsTaxModalOpen,
        setLeaveEditingItem,
        setOrgEditingItem,
        setOrgModalType,
        setSelectedBioId,
        setShiftEditingItem,
        setTaxEditingItem,
        settingsLoading,
        shiftEditingItem,
        shifts,
        taxEditingItem,
        toggleHolidayStatus,
        updateSetting,
    }}>
<div style={controlled ? { display: 'block' } : { display: 'flex', height: '100%', minHeight: '700px', background: '#f8fafc', borderRadius: '12px', overflow: 'hidden', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}>
            {/* Settings Sidebar (only when not driven by the HR sidebar) */}
            {!controlled && <div style={{ width: '280px', background: '#fff', borderRight: '1px solid #e2e8f0', padding: '24px 0', display: 'flex', flexDirection: 'column', gap: '4px', overflowY: 'auto' }}>
                <div style={{ padding: '0 24px', marginBottom: '8px' }}>
                    <h2 style={{ fontSize: '11px', fontWeight: '500', color: '#94a3b8', letterSpacing: '1px' }}>HR & Payroll</h2>
                </div>
                {renderTab('components', <Calculator size={18} />, 'Salary Components')}
                {renderTab('slabs', <Landmark size={18} />, 'Tax Slabs & PT')}
                {renderTab('leave_policies', <ShieldCheck size={18} />, 'Leave Policies')}
                {renderTab('statutory', <Settings size={18} />, 'Statutory Configuration')}
                {renderTab('policies', <ShieldCheck size={18} />, 'Workflows & Policies')}
                {renderTab('payslip', <FileText size={18} />, 'Payslip Template')}
                
                <div style={{ padding: '0 24px', margin: '24px 0 8px 0' }}>
                    <h2 style={{ fontSize: '11px', fontWeight: '500', color: '#94a3b8', letterSpacing: '1px' }}>Organization Setup</h2>
                </div>
                {renderTab('org', <Building2 size={18} />, 'Departments & Roles')}
                {renderTab('shifts', <Clock size={18} />, 'Shifts & Attendance')}
                {renderTab('holidays', <MapPin size={18} />, 'Company Holidays')}
                {renderTab('biometrics', <Fingerprint size={18} />, 'Biometrics & Geo')}
                {renderTab('automations', <Zap size={18} />, 'HR Automations')}
            </div>}

            {/* Main Content Area */}
            <div style={controlled ? {} : { flex: 1, padding: '32px 40px', overflowY: 'auto', background: '#f8fafc' }}>
                <div style={controlled ? {} : { maxWidth: '1000px', margin: '0 auto' }}>
                    

                    {/* ---------------- COMPANY HOLIDAYS TAB ---------------- */}
                    {activeTab === 'holidays' && (
                        <HolidaysTab />
                    )}

                    {/* ---------------- AUTOMATIONS TAB ---------------- */}
                    {activeTab === 'automations' && (
                        <AutomationsTab />
                    )}
                    
                    
                    {/* ---------------- COMPONENTS TAB ---------------- */}
                    {activeTab === 'components' && (
                        <ComponentsTab />
                    )}

                    {/* ---------------- TAX SLABS TAB ---------------- */}
                    {activeTab === 'slabs' && (
                        <SlabsTab />
                    )}

                    {/* ---------------- LEAVE POLICIES TAB ---------------- */}
                    {activeTab === 'leave_policies' && (
                        <LeavePoliciesTab />
                    )}

                    {/* ---------------- PAYSLIP TEMPLATE TAB ---------------- */}
                    {activeTab === 'payslip' && (
                        <PayslipTab />
                    )}

                    
                    {/* ---------------- STATUTORY CONFIGURATION TAB ---------------- */}
                    {activeTab === 'statutory' && (
                          <StatutoryTab />
                      )}
  
                      {/* ---------------- WORKFLOWS & POLICIES TAB ---------------- */}
                    {activeTab === 'policies' && (
    <PoliciesTab />
)}

                      {/* ---------------- ORG STRUCTURE TAB ---------------- */}
                    {/* ---------------- ORG STRUCTURE TAB ---------------- */}
                    {activeTab === 'org' && (
                        <OrgTab />
                    )}

                    {/* ---------------- SHIFT TIMINGS TAB ---------------- */}
                    {activeTab === 'shifts' && (
                        <ShiftsTab />
                    )}
                    
                    {activeTab === 'biometrics' && (
                        <BiometricsTab />
                    )}

                </div>
            </div>

            {/* Add/Edit Component Modal Slide-over */}
            {isModalOpen && (
                <EditModal />
            )}
            
            {isLeaveModalOpen && (
                <LeaveModal />
            )}
            
              {isShiftModalOpen && (
                  <ShiftModal />
              )}

              {isGeoModalOpen && (
                <GeoModal />
            )}

            {/* TAX REGION MODAL */}
            {isTaxModalOpen && (
                <TaxModal />
            )}

            {isHolidayModalOpen && (
                <HolidayModal />
            )}

        </div>
    </PayrollSettingsContext.Provider>
    );
};

export default PayrollSettings;
