// "assets" tab of EmployeeMaster.
// Split out of EmployeeMaster.jsx so no single file grows too large. Behaviour is unchanged.
import { CreditCard, Laptop, Phone, Plus } from 'lucide-react';
import { useEmployeeMaster } from '../context';
import { cn } from '@/lib/utils';

export default function AssetsTab() {
    const {
        assignedAssets,
        setRevokingAsset,
        setShowAssetDrawer,
        setViewingAsset,
    } = useEmployeeMaster();

    return (
        <div className="tw:flex tw:flex-col tw:gap-[20px] tw:[animation:fadeIn_0.3s_ease]">

            {/* Header */}
            <div className="tw:pb-[8px] tw:flex tw:justify-between tw:items-end tw:[border-bottom:1px_solid_#e2e8f0]">
                <div>
                    <h3 className="tw:mx-0 tw:mt-0 tw:mb-[2px] tw:text-[14px] tw:font-medium tw:text-[#0f172a] tw:tracking-[normal]">IT & Physical Assets</h3>
                    <p className="tw:m-0 tw:text-[11px] tw:text-[#64748b] tw:font-medium tw:tracking-[normal]">Manage laptops, mobiles, and other company assets assigned to this employee.</p>
                </div>
                <button onClick={() => setShowAssetDrawer(true)} className="tw:py-[8px] tw:px-[16px] tw:bg-[#2563eb] tw:text-white tw:rounded-[8px] tw:text-[12px] tw:font-medium tw:cursor-pointer tw:flex tw:items-center tw:gap-[6px] tw:[box-shadow:0_4px_10px_rgba(37,99,235,0.2)] tw:[border:none]">
                    <Plus size={14} /> Assign new asset
                </button>
            </div>

            {/* Assets List */}
            <div className="tw:flex tw:flex-col tw:gap-[12px]">
                {assignedAssets.map((asset, index) => (
                    <div key={index} className="tw:py-[16px] tw:px-[20px] tw:bg-white tw:rounded-card tw:flex tw:items-center tw:justify-between tw:[transition:all_0.2s] tw:cursor-pointer tw:border tw:border-solid tw:border-line tw:[box-shadow:var(--fl-shadow4)]" onMouseEnter={e => e.currentTarget.style.borderColor = '#2563eb'} onMouseLeave={e => e.currentTarget.style.borderColor = '#e2e8f0'}>

                        <div className="tw:flex tw:items-center tw:gap-[16px]">
                            <div className="tw:w-[48px] tw:h-[48px] tw:rounded-card tw:bg-[#eff6ff] tw:flex tw:items-center tw:justify-center tw:text-[#2563eb]">
                                {asset.type === 'Laptop' ? <Laptop size={24} /> : asset.type === 'ID Card' ? <CreditCard size={24} /> : <Phone size={24} />}
                            </div>
                            <div>
                                <div className="tw:mb-[4px] tw:flex tw:items-center tw:gap-[8px]">
                                    <h4 className="tw:m-0 tw:text-[14px] tw:font-medium tw:text-[#0f172a]">{asset.model}</h4>
                                    <span className={cn('tw:py-[2px] tw:px-[8px] tw:text-[11px] tw:font-medium tw:rounded-[20px]', asset.status === 'Active' ? 'tw:bg-[#dcfce7] tw:text-[#16a34a]' : 'tw:bg-[#f1f5f9] tw:text-[#64748b]')}>{asset.status.toUpperCase()}</span>
                                </div>
                                <div className="tw:flex tw:gap-[16px] tw:text-[12px] tw:text-[#64748b] tw:font-medium">
                                    <span><strong className="tw:text-[#94a3b8]">ID:</strong> {asset.id}</span>
                                    <span><strong className="tw:text-[#94a3b8]">Serial:</strong> {asset.serial}</span>
                                    <span><strong className="tw:text-[#94a3b8]">Assigned:</strong> {asset.assignedOn}</span>
                                </div>
                            </div>
                        </div>

                        <div className="tw:flex tw:gap-[8px]">
                            <button onClick={(e) => { e.stopPropagation(); setViewingAsset(asset); }} className="tw:py-[6px] tw:px-[12px] tw:bg-[#f8fafc] tw:text-[#475569] tw:rounded-[6px] tw:text-[12px] tw:font-medium tw:cursor-pointer tw:border tw:border-solid tw:border-[#e2e8f0]">
                                View details
                            </button>
                            {asset.status === 'Active' && (
                                <button onClick={(e) => { e.stopPropagation(); setRevokingAsset(asset); }} className="tw:py-[6px] tw:px-[12px] tw:bg-[#fff1f2] tw:text-[#e11d48] tw:rounded-[6px] tw:text-[12px] tw:font-medium tw:cursor-pointer tw:border tw:border-solid tw:border-[#ffe4e6]">
                                    Revoke
                                </button>
                            )}
                        </div>

                    </div>
                ))}
            </div>

        </div>
    );
}
