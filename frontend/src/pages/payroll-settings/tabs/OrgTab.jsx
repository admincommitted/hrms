// "org" tab of PayrollSettings.
// Split out of PayrollSettings.jsx so no single file grows too large. Behaviour is unchanged.
import { Briefcase, Building2, Edit3 } from 'lucide-react';
import { usePayrollSettings } from '../context';
import PageHeader from '../parts/PageHeader';
import { FADE_IN } from '../parts/styles';

/** One master list (departments or designations): title with its add button, then one row per name. */
function OrgList({ icon, iconClassName, title, addLabel, addClassName, items, onAdd, onEdit }) {
    return (
        <div className="tw:p-[24px] tw:border tw:border-solid tw:border-line tw:rounded-card tw:bg-white tw:[box-shadow:0_4px_6px_-1px_rgba(0,0,0,0.05)] tw:flex-1">
            <div className="tw:flex tw:mb-[20px] tw:pt-0 tw:pb-[16px] tw:px-0 tw:[border-bottom:1px_solid_#f1f5f9] tw:items-center tw:justify-between">
                <h3 className="tw:flex tw:text-[16px] tw:font-medium tw:items-center tw:gap-[8px]">
                    <div className={`tw:p-[6px] tw:rounded-card ${iconClassName}`}>{icon}</div> {title}
                </h3>
                <button onClick={onAdd} className={`tw:py-[8px] tw:px-[16px] tw:rounded-[8px] tw:text-[12px] tw:font-medium tw:cursor-pointer ${addClassName}`}>{addLabel}</button>
            </div>
            <div className="tw:flex tw:flex-col tw:gap-[12px]">
                {items.map(item => (
                    <div key={item} className="tw:flex tw:py-[16px] tw:px-[20px] tw:[border:1px_solid_#e2e8f0] tw:hover:border-[#cbd5e1] tw:rounded-card tw:text-[#1e293b] tw:text-[14px] tw:font-medium tw:[transition:all_0.2s] tw:cursor-pointer tw:items-center tw:justify-between">
                        {item}
                        <button onClick={() => onEdit(item)} className="tw:p-[6px] tw:[border:none] tw:rounded-[6px] tw:bg-[#f8fafc] tw:cursor-pointer"><Edit3 size={14} color="#64748b" /></button>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default function OrgTab() {
    const {
        departments,
        designations,
        setIsOrgModalOpen,
        setOrgEditingItem,
        setOrgModalType,
    } = usePayrollSettings();

    const open = (type, item) => { setOrgModalType(type); setOrgEditingItem(item); setIsOrgModalOpen(true); };

    return (
        <div className={FADE_IN}>
            <PageHeader title="Global Departments & Roles" sub="Manage global master lists. Create once and use them across all branches and companies automatically." />

            <div className="tw:flex tw:gap-[24px]">
                <OrgList icon={<Building2 size={16}/>} iconClassName="tw:bg-[#eff6ff] tw:text-[#2563eb]" title="Departments"
                    addLabel="+ Add dept" addClassName="tw:[border:1px_solid_#bfdbfe] tw:bg-[#eff6ff] tw:text-[#2563eb] tw:[box-shadow:0_2px_4px_rgba(37,99,235,0.1)]"
                    items={departments} onAdd={() => open('Department', null)} onEdit={(dept) => open('Department', dept)} />
                <OrgList icon={<Briefcase size={16}/>} iconClassName="tw:bg-[#ecfdf5] tw:text-[#10b981]" title="Designations"
                    addLabel="+ Add role" addClassName="tw:[border:1px_solid_#a7f3d0] tw:bg-[#ecfdf5] tw:text-[#10b981] tw:[box-shadow:0_2px_4px_rgba(16,185,129,0.1)]"
                    items={designations} onAdd={() => open('Designation', null)} onEdit={(desig) => open('Designation', desig)} />
            </div>
        </div>
    );
}
