// EditModal of PayrollSettings (shown while "isModalOpen" is set).
// Split out of PayrollSettings.jsx so no single file grows too large. Behaviour is unchanged.
import { Info } from 'lucide-react';
import { usePayrollSettings } from '../context';
import SlideOver from './SlideOver';
import { CHECK_BOX, FIELD_INPUT } from './styles';

export default function EditModal() {
    const {
        editingComponent,
        setIsModalOpen,
    } = usePayrollSettings();

    return (
        <SlideOver width="tw:w-[480px]" title={editingComponent ? `Edit ${editingComponent.name}` : 'Create Salary Component'} onClose={() => setIsModalOpen(false)}
            footer={<>
                <button onClick={() => setIsModalOpen(false)} className="tw:py-[8px] tw:px-[16px] tw:[border:1px_solid_#cbd5e1] tw:rounded-[8px] tw:bg-white tw:text-[#475569] tw:text-[12px] tw:font-medium tw:cursor-pointer">Cancel</button>
                <button onClick={() => { setIsModalOpen(false); alert('Component Saved!'); }} className="tw:py-[8px] tw:px-[16px] tw:[border:none] tw:rounded-[8px] tw:bg-[#10b981] tw:text-white tw:text-[12px] tw:font-medium tw:cursor-pointer">{editingComponent ? 'Update Component' : 'Save Component'}</button>
            </>}>
            <div>
                <label className="tw:block">Component Name</label>
                <input type="text" defaultValue={editingComponent ? editingComponent.name : ''} placeholder="e.g. Travel Allowance" className={FIELD_INPUT} />
            </div>
            <div className="tw:flex tw:gap-[16px]">
                <div className="tw:flex-1">
                    <label className="tw:block">Component Type</label>
                    <select defaultValue={editingComponent ? editingComponent.type : 'Earning'} className={FIELD_INPUT}>
                        <option>Earning</option>
                        <option>Deduction</option>
                        <option>Employer Share</option>
                    </select>
                </div>
                <div className="tw:flex-1">
                    <label className="tw:block">Calculation Type</label>
                    <select defaultValue={editingComponent && (editingComponent.calc || '').includes('Formula') ? 'Formula Based' : 'Flat Amount'} className={FIELD_INPUT}>
                        <option>Flat Amount</option>
                        <option>Formula Based</option>
                    </select>
                </div>
            </div>

            <div className="tw:p-[16px] tw:[border:1px_dashed_#cbd5e1] tw:rounded-card tw:bg-[#f8fafc]">
                <label className="tw:flex tw:items-center tw:gap-[6px]">
                    Formula Editor <Info size={14} color="#3b82f6"/>
                </label>
                <textarea defaultValue={editingComponent && (editingComponent.calc || '').includes('Formula') ? (editingComponent.calc || '').replace('Formula (', '').replace(')', '') : ''} placeholder="e.g. (BASIC + DA) * 0.12" className="tw:w-full tw:min-h-[80px] tw:p-[10px] tw:text-[13px] tw:font-medium"></textarea>
                <div className="tw:mt-[6px] tw:text-[#64748b] tw:text-[12px] tw:font-medium">Use variables like BASIC, GROSS, NET, CTC</div>
            </div>

            <div>
                <label className="tw:block">Configuration Flags</label>
                <div className="tw:grid tw:gap-[16px] tw:grid-cols-[1fr_1fr]">
                    <label className="tw:flex tw:items-center tw:gap-[10px]"><input type="checkbox" defaultChecked={editingComponent ? editingComponent.printOnPayslip !== false : true} className={CHECK_BOX} /> Print on Monthly Payslip</label>
                    <label className="tw:flex tw:items-center tw:gap-[10px]"><input type="checkbox" defaultChecked={editingComponent ? editingComponent.hideIfZero : false} className={CHECK_BOX} /> Hide if Value is Zero (0)</label>
                    <label className="tw:flex tw:items-center tw:gap-[10px]"><input type="checkbox" defaultChecked={editingComponent ? editingComponent.annexure : true} className={CHECK_BOX} /> Show in CTC Annexure</label>
                    <label className="tw:flex tw:items-center tw:gap-[10px]"><input type="checkbox" defaultChecked={editingComponent ? editingComponent.taxable : false} className={CHECK_BOX} /> Is Taxable Component?</label>
                    <label className="tw:flex tw:items-center tw:gap-[10px]"><input type="checkbox" defaultChecked={true} className={CHECK_BOX} /> Prorate on Attendance</label>
                </div>
            </div>
        </SlideOver>
    );
}
