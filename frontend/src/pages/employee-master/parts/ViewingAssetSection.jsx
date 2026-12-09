// ViewingAssetSection of EmployeeMaster (shown while "viewingAsset" is set).
// Split out of EmployeeMaster.jsx so no single file grows too large. Behaviour is unchanged.
import { History, X } from 'lucide-react';
import ReactDOM from 'react-dom';
import { useEmployeeMaster } from '../context';
import { cn } from '@/lib/utils';

export default function ViewingAssetSection() {
    const {
        setViewingAsset,
        viewingAsset,
    } = useEmployeeMaster();

    return (
        ReactDOM.createPortal(
        <div className="tw:fixed tw:top-[70px] tw:left-0 tw:w-[100vw] tw:h-[calc(100vh_-_70px)] tw:bg-[rgba(15,23,42,0.4)] tw:[backdrop-filter:blur(4px)] tw:z-[99999] tw:flex tw:justify-end tw:[animation:fadeIn_0.2s_ease]">
        <div className="tw:w-[400px] tw:bg-white tw:h-full tw:flex tw:flex-col tw:[box-shadow:-10px_0_40px_rgba(0,0,0,0.1)] tw:[animation:slideInRight_0.3s_ease]">
        <div className="tw:p-[24px] tw:flex tw:justify-between tw:items-center tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">
        <div>
           <h3 className="tw:mx-0 tw:mt-0 tw:mb-[4px] tw:text-[16px] tw:font-medium tw:text-[#0f172a]">Asset Details</h3>
           <p className="tw:m-0 tw:text-[12px] tw:text-[#64748b] tw:font-medium">{viewingAsset.id} • {viewingAsset.type}</p>
        </div>
        <button onClick={() => setViewingAsset(null)} className="tw:p-[4px] tw:[background:none] tw:cursor-pointer tw:flex tw:[border:none]"><X size={20} color="#64748b" /></button>
        </div>
        <div className="tw:p-[24px] tw:flex-1 tw:overflow-y-auto">
        <div className="tw:mb-[20px] tw:p-[16px] tw:bg-[#f8fafc] tw:rounded-card tw:border tw:border-solid tw:border-[#e2e8f0]">
           <div className="tw:mb-[4px] tw:text-[12px] tw:text-[#64748b] tw:font-medium">
               {viewingAsset.type === 'Mobile SIM' ? 'Service Provider & Plan' : 
                viewingAsset.type === 'Accommodation / House' ? 'Address / Location' : 
                viewingAsset.type === 'Vehicle / Car' ? 'Vehicle Make & Model' : 'Model / Description'}
           </div>
           <div className="tw:text-[15px] tw:text-[#0f172a] tw:font-medium">{viewingAsset.model}</div>
        </div>

        <div className="tw:mb-[20px] tw:grid tw:grid-cols-[1fr_1fr] tw:gap-[16px]">
           {viewingAsset.specialId && (
               <div className="tw:[grid-column:span_2]">
                   <div className="tw:mb-[4px] tw:text-[12px] tw:text-[#64748b] tw:font-medium">
                       {viewingAsset.type === 'Vehicle / Car' ? 'Registration Number' : 'Phone Number'}
                   </div>
                   <div className="tw:text-[14px] tw:text-[#2563eb] tw:font-medium">{viewingAsset.specialId}</div>
               </div>
           )}
           <div>
               <div className="tw:mb-[4px] tw:text-[12px] tw:text-[#64748b] tw:font-medium">
                   {viewingAsset.type === 'Mobile SIM' ? 'SIM Serial (ICCID)' : 
                    viewingAsset.type === 'Accommodation / House' ? 'Agreement / Property ID' : 
                    viewingAsset.type === 'Vehicle / Car' ? 'Chassis / Engine No.' : 'Serial Number'}
               </div>
               <div className="tw:text-[13px] tw:text-[#0f172a] tw:font-medium">{viewingAsset.serial}</div>
           </div>
           <div>
               <div className="tw:mb-[4px] tw:text-[12px] tw:text-[#64748b] tw:font-medium">Assigned On</div>
               <div className="tw:text-[13px] tw:text-[#0f172a] tw:font-medium">{viewingAsset.assignedOn}</div>
           </div>
           <div>
               <div className="tw:mb-[4px] tw:text-[12px] tw:text-[#64748b] tw:font-medium">Status</div>
               <div className={cn('tw:text-[13px] tw:font-medium', viewingAsset.status === 'Active' ? 'tw:text-[#16a34a]' : 'tw:text-[#64748b]')}>{viewingAsset.status.toUpperCase()}</div>
           </div>
           <div>
               <div className="tw:mb-[4px] tw:text-[12px] tw:text-[#64748b] tw:font-medium">Estimated Value</div>
               <div className="tw:text-[13px] tw:text-[#0f172a] tw:font-medium">{viewingAsset.value ? `₹ ${viewingAsset.value}` : 'N/A'}</div>
           </div>
        </div>

        {viewingAsset.status === 'Returned' && (
           <div className="tw:p-[16px] tw:bg-[#fff1f2] tw:rounded-card tw:border tw:border-solid tw:border-[#ffe4e6]">
               <div className="tw:mb-[12px] tw:text-[12px] tw:text-[#e11d48] tw:font-medium tw:flex tw:items-center tw:gap-[6px]"><History size={16} /> Return Information</div>
               <div className="tw:grid tw:gap-[12px]">
                   <div>
                       <div className="tw:text-[11px] tw:text-[#fb7185] tw:font-medium">Returned On</div>
                       <div className="tw:text-[13px] tw:text-[#881337] tw:font-medium">{viewingAsset.returnedOn}</div>
                   </div>
                   <div>
                       <div className="tw:text-[11px] tw:text-[#fb7185] tw:font-medium">Condition</div>
                       <div className="tw:text-[13px] tw:text-[#881337] tw:font-medium">{viewingAsset.returnCondition}</div>
                   </div>
                   {viewingAsset.returnRemarks && (
                       <div>
                           <div className="tw:text-[11px] tw:text-[#fb7185] tw:font-medium">Remarks</div>
                           <div className="tw:text-[12px] tw:text-[#be123c] tw:font-medium">{viewingAsset.returnRemarks}</div>
                       </div>
                   )}
               </div>
           </div>
        )}
        </div>
        </div>
        </div>,
        document.body
        )
    );
}
