// TaxModal of PayrollSettings (shown while "isTaxModalOpen" is set).
// Split out of PayrollSettings.jsx so no single file grows too large. Behaviour is unchanged.
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { usePayrollSettings } from '../context';
import SlideOver from './SlideOver';
import { FIELD_INPUT } from './styles';

export default function TaxModal() {
    const {
        setIsTaxModalOpen,
        taxEditingItem,
    } = usePayrollSettings();

    return (
        <SlideOver width="tw:w-[500px]" title={taxEditingItem ? `Edit Tax Region: ${taxEditingItem.name}` : 'Add New Tax Region'} onClose={() => setIsTaxModalOpen(false)}
            footer={<>
                <button onClick={() => setIsTaxModalOpen(false)} className="tw:py-[10px] tw:px-[20px] tw:[border:1px_solid_#cbd5e1] tw:rounded-[8px] tw:bg-white tw:text-[#475569] tw:text-[13px] tw:font-medium tw:cursor-pointer">Cancel</button>
                <button onClick={() => { setIsTaxModalOpen(false); toast.success('Tax Region Saved Successfully!'); }} className="tw:py-[10px] tw:px-[24px] tw:[border:none] tw:rounded-[8px] tw:bg-[#0f172a] tw:text-white tw:text-[13px] tw:font-medium tw:cursor-pointer">{taxEditingItem ? 'Update Tax Region' : 'Save Tax Region'}</button>
            </>}>
            <div className="tw:flex tw:gap-[16px]">
                <div className="tw:flex-1">
                    <label className="tw:block">Region / State</label>
                    <input type="text" defaultValue={taxEditingItem ? taxEditingItem.name : ''} placeholder="e.g. Karnataka" className={FIELD_INPUT} />
                </div>
                <div className="tw:flex-1">
                    <label className="tw:block">Tax Type</label>
                    <select defaultValue={taxEditingItem ? taxEditingItem.type : 'Professional Tax'} className={FIELD_INPUT}>
                        <option>Professional Tax</option>
                        <option>Income Tax (TDS)</option>
                        <option>LWF (Labor Fund)</option>
                    </select>
                </div>
            </div>

            <div>
                <h3 className="tw:mb-[12px] tw:pt-0 tw:pb-[8px] tw:px-0 tw:[border-bottom:2px_solid_#e2e8f0] tw:text-[14px] tw:font-medium">Slab Rates</h3>
                <div className="tw:flex tw:p-[16px] tw:[border:1px_solid_#e2e8f0] tw:rounded-card tw:bg-[#f8fafc] tw:flex-col tw:gap-[12px]">
                    <div className="tw:flex tw:items-center tw:gap-[12px]">
                        <input type="text" placeholder="Min Range (e.g. 0)" defaultValue="0" className="tw:p-[8px] tw:text-[12px] tw:flex-1" />
                        <span className="tw:text-[#64748b] tw:text-[12px] tw:font-medium">TO</span>
                        <input type="text" placeholder="Max Range (e.g. 7500)" defaultValue="7500" className="tw:p-[8px] tw:text-[12px] tw:flex-1" />
                    </div>
                    <div className="tw:flex tw:items-center tw:gap-[12px]">
                        <input type="text" placeholder="Monthly Tax (₹)" defaultValue="0" className="tw:p-[8px] tw:text-[12px] tw:flex-1" />
                        <input type="text" placeholder="Exception Month Tax (e.g. Feb)" className="tw:p-[8px] tw:text-[12px] tw:flex-1" />
                    </div>
                </div>
                <button className="tw:flex tw:mt-[12px] tw:py-[8px] tw:px-[16px] tw:[border:1px_dashed_#bfdbfe] tw:rounded-[6px] tw:bg-[#eff6ff] tw:text-[#2563eb] tw:text-[12px] tw:font-medium tw:cursor-pointer tw:items-center tw:gap-[6px]">
                    <Plus size={14}/> Add Another Slab
                </button>
            </div>
        </SlideOver>
    );
}
