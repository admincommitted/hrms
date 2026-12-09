// Sidebar modules of the HR portal. A module with several tabs shows them as a tab strip at the top of the page;
// the rail has one icon per module. `icon` = the icon of the NAV_ITEMS entry named here.
// Any NAV_ITEMS entry not listed here is not shown in the sidebar.
export const MODULES = [
    { key: 'home',        label: 'Home',        icon: 'dashboard',   tabs: ['dashboard'],                       group: 0 },
    { key: 'employees',   label: 'Employees',   icon: 'employees',   tabs: ['employees', 'people', 'journeys'], group: 1 },
    { key: 'time',        label: 'Time',        icon: 'attendance',  tabs: ['attendance', 'timesheets'],        group: 1 },
    { key: 'approvals',   label: 'Approvals',   icon: 'approvals',   tabs: ['approvals'],                       group: 1 },
    { key: 'payroll',     label: 'Payroll',     icon: 'payroll',     tabs: ['payroll', 'claims', 'compliance'], group: 2 },
    { key: 'performance', label: 'Performance', icon: 'performance', tabs: ['performance', 'learning'],         group: 3 },
    { key: 'hiring',      label: 'Hiring',      icon: 'hiring',      tabs: ['hiring'],                          group: 3 },
    { key: 'engage',      label: 'Engage',      icon: 'engage',      tabs: ['engage'],                          group: 3 },
    { key: 'helpdesk',    label: 'Helpdesk',    icon: 'helpdesk',    tabs: ['helpdesk'],                        group: 4 },
    { key: 'reports',     label: 'Reports',     icon: 'reports',     tabs: ['reports'],                         group: 4 },
];

// Tab names inside a module
export const TAB_LABEL = {
    employees: 'Employee list', people: 'Directory & org chart', journeys: 'Onboarding & exit',
    attendance: 'Attendance', timesheets: 'Timesheets',
    payroll: 'Payroll run', claims: 'Claims & loans', compliance: 'Compliance & tax',
    performance: 'Goals & reviews', learning: 'Learning & skills',
};

export const moduleOf = (tab) => MODULES.find((m) => m.tabs.includes(tab)) || null;
