// "components" tab of PayrollSettings.
// Split out of PayrollSettings.jsx so no single file grows too large. Behaviour is unchanged.
import { CheckCircle2, Edit3, Plus, Search, SlidersHorizontal, Trash2, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { usePayrollSettings } from '../context';
import PageHeader from '../parts/PageHeader';
import { FADE_IN } from '../parts/styles';

// colours of the type pill (Earning / Deduction / Employer Share)
const TYPE_TONE = {
    Earning: 'tw:bg-[#dcfce7] tw:[border:1px_solid_#86efac] tw:text-[#166534]',
    Deduction: 'tw:bg-[#fee2e2] tw:[border:1px_solid_#fca5a5] tw:text-[#991b1b]',
    other: 'tw:bg-[#eff6ff] tw:[border:1px_solid_#a5b4fc] tw:text-[#3730a3]',
};

/** A small tag after the component name (Taxable, Prints, Hidden, Hide on 0). */
function Tag({ className, children }) {
    return <span className={`tw:py-[2px] tw:px-[6px] tw:rounded-[10px] tw:text-[11px] ${className}`}>{children}</span>;
}

export default function ComponentsTab() {
    const {
        components,
        openEditModal,
    } = usePayrollSettings();

    return (
        <div className={FADE_IN}>
            <PageHeader title="Salary Components" sub="Define all Earnings, Deductions, and Employer Contributions globally.">
                <button onClick={() => openEditModal()} className="tw:flex tw:py-[10px] tw:px-[20px] tw:[border:none] tw:rounded-[8px] tw:bg-[#2563eb] tw:text-white tw:text-[13px] tw:font-medium tw:[box-shadow:0_4px_12px_rgba(37,99,235,0.2)] tw:cursor-pointer tw:items-center tw:gap-[8px] tw:active:[transform:scale(0.97)]">
                    <Plus size={18} /> Add New Component
                </button>
            </PageHeader>

            <div className="tw:flex tw:mb-[20px] tw:p-[16px] tw:border tw:border-solid tw:border-line tw:rounded-card tw:bg-white tw:[box-shadow:0_1px_3px_rgba(0,0,0,0.02)] tw:gap-[16px]">
                <div className="tw:flex tw:py-[10px] tw:px-[16px] tw:[border:1px_solid_#cbd5e1] tw:rounded-card tw:bg-[#f8fafc] tw:flex-1 tw:items-center tw:gap-[12px]">
                    <Search size={18} color="#64748b" />
                    <input type="text" placeholder="Search Components..." className="tw:w-full tw:bg-transparent tw:text-[#0f172a] tw:text-[14px] tw:font-medium tw:outline-none" />
                </div>
                <button onClick={() => toast.success("Action triggered!")} className="tw:flex tw:py-[10px] tw:px-[16px] tw:[border:1px_solid_#cbd5e1] tw:rounded-[8px] tw:bg-white tw:hover:bg-[#f1f5f9] tw:text-[#334155] tw:text-[13px] tw:font-medium tw:cursor-pointer tw:items-center tw:gap-[8px]">
                    <SlidersHorizontal size={16} /> Filter
                </button>
            </div>

            <div className="tw:border tw:border-solid tw:border-line tw:rounded-card tw:bg-white tw:overflow-hidden tw:[box-shadow:0_4px_6px_-1px_rgba(0,0,0,0.05)]">
                <table className="tw:w-full">
                    <thead>
                        <tr className="tw:[border-bottom:1px_solid_#cbd5e1] tw:bg-[#f8fafc]">
                            <th>Component Name</th>
                            <th>Type</th>
                            <th>Calculation</th>
                            <th className="tw:text-center">Status</th>
                            <th className="tw:text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {components.map((comp, index) => (
                            <tr key={comp.id} className={`${index === components.length - 1 ? 'tw:[border-bottom:none]' : 'tw:[border-bottom:1px_solid_#e2e8f0]'} tw:[transition:all_0.2s] tw:hover:bg-[#f8fafc]`}>
                                <td className="tw:text-[#0f172a] tw:font-medium">
                                    <div className="tw:flex tw:items-center tw:gap-[8px]">
                                        {comp.name}
                                        {comp.taxable && <Tag className="tw:[border:1px_solid_#fca5a5] tw:bg-[#fef2f2] tw:text-[#dc2626]">Taxable</Tag>}
                                        {comp.printOnPayslip !== false ? <Tag className="tw:[border:1px_solid_#bbf7d0] tw:bg-[#f0fdf4] tw:text-[#166534]">Prints</Tag> : <Tag className="tw:[border:1px_solid_#cbd5e1] tw:bg-[#f1f5f9] tw:text-[#64748b]">Hidden</Tag>}
                                        {comp.hideIfZero && <Tag className="tw:[border:1px_solid_#fde68a] tw:bg-[#fef3c7] tw:text-[#92400e]">Hide on 0</Tag>}
                                    </div>
                                </td>
                                <td>
                                    <span className={`tw:text-[12px] tw:font-medium tw:py-[4px] tw:px-[12px] tw:rounded-[20px] ${TYPE_TONE[comp.type] || TYPE_TONE.other}`}>
                                        {comp.type}
                                    </span>
                                </td>
                                <td className="tw:text-[#475569] tw:font-medium">{comp.calc}</td>
                                <td className="tw:text-center">
                                    {comp.active ? <CheckCircle2 size={18} color="#10b981" /> : <XCircle size={18} color="#94a3b8" />}
                                </td>
                                <td className="tw:text-right">
                                    <div className="tw:flex tw:justify-end tw:gap-[8px]">
                                        <button onClick={() => openEditModal(comp)} className="tw:p-[6px] tw:[border:1px_solid_#bfdbfe] tw:rounded-[6px] tw:bg-[#eff6ff] tw:text-[#2563eb] tw:cursor-pointer" title="Edit"><Edit3 size={16}/></button>
                                        <button onClick={() => alert('Delete ' + comp.name)} className="tw:p-[6px] tw:[border:1px_solid_#fecaca] tw:rounded-[6px] tw:bg-[#fef2f2] tw:text-[#dc2626] tw:cursor-pointer" title="Delete"><Trash2 size={16}/></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
