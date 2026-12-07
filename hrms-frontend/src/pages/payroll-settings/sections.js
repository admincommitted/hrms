// Sections of HR Settings. Shown as sub-items under "Settings" in the HR sidebar.
import { Building2, Calculator, Clock, FileText, Fingerprint, Landmark, MapPin, Settings, ShieldCheck, Zap, Workflow } from 'lucide-react';

export const SETTINGS_GROUPS = [
    {
        label: 'HR & payroll',
        items: [
            { id: 'components',     label: 'Salary Components',       icon: Calculator },
            { id: 'slabs',          label: 'Tax Slabs & PT',          icon: Landmark },
            { id: 'leave_policies', label: 'Leave Policies',          icon: ShieldCheck },
            { id: 'statutory',      label: 'Statutory Configuration', icon: Settings },
            { id: 'policies',       label: 'Workflows & Policies',    icon: Workflow },
            { id: 'payslip',        label: 'Payslip Template',        icon: FileText },
        ],
    },
    {
        label: 'Organization setup',
        items: [
            { id: 'org',         label: 'Departments & Roles', icon: Building2 },
            { id: 'shifts',      label: 'Shifts & Attendance', icon: Clock },
            { id: 'holidays',    label: 'Company Holidays',    icon: MapPin },
            { id: 'biometrics',  label: 'Biometrics & Geo',    icon: Fingerprint },
            { id: 'automations', label: 'HR Automations',      icon: Zap },
        ],
    },
];

export const SETTINGS_SECTIONS = SETTINGS_GROUPS.flatMap((g) => g.items.map((i) => ({ ...i, group: g.label })));
export const DEFAULT_SETTINGS_SECTION = 'components';
