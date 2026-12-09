// The sections of the employee profile, as one row of tabs.
// Section ids are the old tab ids (EmployeeMaster opens one of them with initialTab).
import { Briefcase, Calendar, IndianRupee, Laptop, LogOut, User } from 'lucide-react';

// Grouped as they are in the HR app's menu; each group has one or more sections.
export const TAB_GROUPS = [
    { id: 'g-personal', label: 'Personal',            icon: User,        subs: [{ id: 'personal', label: 'Personal info' }, { id: 'family', label: 'Family & nominees', isNew: true }, { id: 'kyc', label: 'KYC & IDs', isNew: true }] },
    { id: 'g-job',      label: 'Job',                 icon: Briefcase,   subs: [{ id: 'timeline', label: 'Timeline' }, { id: 'jobhistory', label: 'Job history', isNew: true }] },
    { id: 'g-time',     label: 'Time off',            icon: Calendar,    subs: [{ id: 'leaves', label: 'Leaves' }] },
    { id: 'g-pay',      label: 'Pay',                 icon: IndianRupee, subs: [{ id: 'structure', label: 'Salary & CTC' }, { id: 'tds', label: 'TDS & declarations' }, { id: 'advances', label: 'Loans & advances' }] },
    { id: 'g-docs',     label: 'Assets & documents',  icon: Laptop,      subs: [{ id: 'assets', label: 'Assets' }, { id: 'letters', label: 'Letters & docs' }] },
    { id: 'g-exit',     label: 'Exit',                icon: LogOut,      subs: [{ id: 'fnf', label: 'F&F settlement' }] },
];

// Short names for the single row of profile tabs
const TAB_SHORT = {
    personal: 'Personal info', timeline: 'Timeline', family: 'Family & nominees', kyc: 'KYC & IDs', jobhistory: 'Job history',
    leaves: 'Leaves', structure: 'Salary & CTC', tds: 'TDS', advances: 'Loans & advances',
    assets: 'Assets', letters: 'Letters & docs', fnf: 'Exit & F&F',
};

/** Every section in tab order: { id, label } */
export const PROFILE_TABS = TAB_GROUPS.flatMap((g) => g.subs).map((t) => ({ id: t.id, label: TAB_SHORT[t.id] || t.label }));

// These sections save on their own; the footer's "Save employee profile" does not apply to them
export const SELF_SAVING = ['family', 'kyc', 'jobhistory', 'timeline'];
