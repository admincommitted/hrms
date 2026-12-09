// "slabs" tab of PayrollSettings.
// Split out of PayrollSettings.jsx so no single file grows too large. Behaviour is unchanged.
import { Plus } from 'lucide-react';
import { usePayrollSettings } from '../context';
import PageHeader from '../parts/PageHeader';
import { FADE_IN } from '../parts/styles';

// a slab row: light background while the pointer is on it
const ROW = 'tw:[transition:all_0.2s] tw:hover:bg-[#f8fafc]';

export default function SlabsTab() {
    const {
        setIsTaxModalOpen,
        setTaxEditingItem,
    } = usePayrollSettings();

    return (
        <div className={FADE_IN}>
            <PageHeader title="Tax Slabs & PT" sub="Manage Professional Tax states and Income Tax slab rates.">
                <button onClick={() => { setTaxEditingItem(null); setIsTaxModalOpen(true); }} className="tw:flex tw:py-[10px] tw:px-[20px] tw:[border:none] tw:rounded-[8px] tw:bg-[#0f172a] tw:text-white tw:text-[13px] tw:font-medium tw:[box-shadow:0_4px_12px_rgba(15,23,42,0.2)] tw:cursor-pointer tw:items-center tw:gap-[8px]">
                    <Plus size={18} /> Add Tax Region
                </button>
            </PageHeader>

            <div className="tw:mb-[24px] tw:border tw:border-solid tw:border-line tw:rounded-card tw:bg-white tw:overflow-hidden tw:[box-shadow:0_4px_6px_-1px_rgba(0,0,0,0.05)]">
                <div className="tw:flex tw:py-[20px] tw:px-[24px] tw:[border-bottom:1px_solid_#e2e8f0] tw:bg-[#f8fafc] tw:items-center tw:justify-between">
                    <h3 className="tw:text-[15px] tw:font-medium">📍 Maharashtra (Professional Tax)</h3>
                    <span className="tw:py-[4px] tw:px-[12px] tw:[border:1px_solid_#86efac] tw:rounded-[20px] tw:bg-[#dcfce7] tw:text-[#166534] tw:text-[12px] tw:font-medium">Active</span>
                </div>
                <table className="tw:w-full tw:text-left">
                    <thead>
                        <tr className="tw:[border-bottom:1px_solid_#cbd5e1] tw:bg-white">
                            <th>Gross Salary Range</th>
                            <th>Tax Amount (Monthly)</th>
                            <th>Exception (Feb)</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr className={`tw:[border-bottom:1px_solid_#e2e8f0] ${ROW}`}>
                            <td className="tw:text-[#0f172a] tw:font-medium">Upto ₹ 7,500</td>
                            <td className="tw:text-[#10b981] tw:font-medium">Nil</td>
                            <td className="tw:text-[#94a3b8] tw:font-medium">-</td>
                        </tr>
                        <tr className={`tw:[border-bottom:1px_solid_#e2e8f0] ${ROW}`}>
                            <td className="tw:text-[#0f172a] tw:font-medium">₹ 7,501 to ₹ 10,000</td>
                            <td className="tw:text-[#ef4444] tw:font-medium">₹ 175</td>
                            <td className="tw:text-[#94a3b8] tw:font-medium">-</td>
                        </tr>
                        <tr className={ROW}>
                            <td className="tw:text-[#0f172a] tw:font-medium">More than ₹ 10,000</td>
                            <td className="tw:text-[#ef4444] tw:font-medium">₹ 200</td>
                            <td className="tw:text-[#ef4444] tw:font-medium">₹ 300</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    );
}
