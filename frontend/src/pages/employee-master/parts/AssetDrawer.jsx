// AssetDrawer of EmployeeMaster (shown while "showAssetDrawer" is set).
// Split out of EmployeeMaster.jsx so no single file grows too large. Behaviour is unchanged.
import ReactDOM from 'react-dom';
import { X } from 'lucide-react';
import { useEmployeeMaster } from '../context';

export default function AssetDrawer() {
    const {
        handleAssignAsset,
        newAsset,
        setNewAsset,
        setShowAssetDrawer,
    } = useEmployeeMaster();

    return (
        ReactDOM.createPortal(
        <div className="tw:fixed tw:top-[70px] tw:left-0 tw:w-[100vw] tw:h-[calc(100vh_-_70px)] tw:bg-[rgba(15,23,42,0.4)] tw:[backdrop-filter:blur(4px)] tw:z-[99999] tw:flex tw:justify-end tw:[animation:fadeIn_0.2s_ease]">
        <div className="tw:w-[400px] tw:bg-white tw:h-full tw:flex tw:flex-col tw:[box-shadow:-10px_0_40px_rgba(0,0,0,0.1)] tw:[animation:slideInRight_0.3s_ease]">

        <div className="tw:p-[24px] tw:flex tw:justify-between tw:items-center tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">
        <div>
        <h3 className="tw:mx-0 tw:mt-0 tw:mb-[4px] tw:text-[16px] tw:font-medium tw:text-[#0f172a]">Assign New Asset</h3>
        <p className="tw:m-0 tw:text-[12px] tw:text-[#64748b] tw:font-medium">Allocate IT or physical assets to the employee.</p>
        </div>
        <button onClick={() => setShowAssetDrawer(false)} className="tw:p-[4px] tw:[background:none] tw:cursor-pointer tw:flex tw:[border:none]">
        <X size={20} color="#64748b" />
        </button>
        </div>

        <div className="tw:p-[24px] tw:flex-1 tw:overflow-y-auto tw:flex tw:flex-col tw:gap-[20px]">

        <div>
        <label className="tw:block tw:text-[12px]">Asset Type</label>
        <select value={newAsset.type} onChange={e => setNewAsset({...newAsset, type: e.target.value})} className="tw:p-[12px] tw:w-full tw:text-[13px] tw:font-medium tw:[outline:none] tw:text-[#0f172a] tw:bg-white tw:focus:bg-white">
            <option>Laptop</option>
            <option>Mobile Phone</option>
            <option>Mobile SIM</option>
            <option>Vehicle / Car</option>
            <option>Accommodation / House</option>
            <option>ID Card</option>
            <option>Other</option>
        </select>
        </div>

        {(newAsset.type === 'Mobile Phone' || newAsset.type === 'Mobile SIM' || newAsset.type === 'Vehicle / Car') && (
        <div>
            <label className="tw:block tw:text-[12px]">
                {newAsset.type === 'Vehicle / Car' ? 'Vehicle Reg No (e.g. MH-01-XX-1111)' : 'Mobile / Phone Number'} <span className="tw:text-[#ef4444]">*</span>
            </label>
            <input type="text" value={newAsset.specialId} onChange={e => setNewAsset({...newAsset, specialId: e.target.value})} placeholder={newAsset.type === 'Vehicle / Car' ? "e.g. DL-1C-AA-1111" : "e.g. 9876543210"} className="tw:p-[12px] tw:w-full tw:text-[13px] tw:font-medium tw:[outline:none] tw:text-[#0f172a] tw:box-border" />
        </div>
        )}

        <div>
        <label className="tw:block tw:text-[12px]">
            {newAsset.type === 'Mobile SIM' ? 'Service Provider & Plan' : 
             newAsset.type === 'Accommodation / House' ? 'Address / Location' : 
             newAsset.type === 'Vehicle / Car' ? 'Vehicle Make & Model' : 'Model / Description'} <span className="tw:text-[#ef4444]">*</span>
        </label>
        <input type="text" value={newAsset.model} onChange={e => setNewAsset({...newAsset, model: e.target.value})} placeholder={newAsset.type === 'Mobile SIM' ? "e.g. Airtel Postpaid 599" : newAsset.type === 'Accommodation / House' ? "e.g. Flat 402, Sec 5, Rohini" : newAsset.type === 'Vehicle / Car' ? "e.g. Maruti Suzuki Dzire" : "e.g. Dell Latitude 7420"} className="tw:p-[12px] tw:w-full tw:text-[13px] tw:font-medium tw:[outline:none] tw:text-[#0f172a] tw:box-border" />
        </div>

        <div>
        <label className="tw:block tw:text-[12px]">
            {newAsset.type === 'Mobile SIM' ? 'SIM Serial (ICCID)' : 
             newAsset.type === 'Accommodation / House' ? 'Agreement / Property ID' : 
             newAsset.type === 'Vehicle / Car' ? 'Chassis / Engine Number' : 'Serial Number / IMEI'} <span className="tw:text-[#ef4444]">*</span>
        </label>
        <input type="text" value={newAsset.serial} onChange={e => setNewAsset({...newAsset, serial: e.target.value})} placeholder="Unique identifier" className="tw:p-[12px] tw:w-full tw:text-[13px] tw:font-medium tw:[outline:none] tw:text-[#0f172a] tw:box-border" />
        </div>

        <div>
        <label className="tw:block tw:text-[12px]">Date of Assignment</label>
        <input type="date" value={newAsset.assignedOn} onChange={e => setNewAsset({...newAsset, assignedOn: e.target.value})} className="tw:p-[12px] tw:w-full tw:text-[13px] tw:font-medium tw:[outline:none] tw:text-[#0f172a] tw:box-border" />
        </div>

        <div>
        <label className="tw:block tw:text-[12px]">Asset Value (Optional)</label>
        <div className="tw:relative">
            <span className="tw:absolute tw:left-[12px] tw:top-[50%] tw:[transform:translateY(-50%)] tw:text-[#94a3b8] tw:text-[14px] tw:font-medium">₹</span>
            <input type="number" value={newAsset.value} onChange={e => setNewAsset({...newAsset, value: e.target.value})} placeholder="Estimated Cost" className="tw:py-[12px] tw:pr-[12px] tw:pl-[28px] tw:w-full tw:text-[13px] tw:font-medium tw:[outline:none] tw:text-[#0f172a] tw:box-border" />
        </div>
        </div>

        </div>

        <div className="tw:py-[20px] tw:px-[24px] tw:bg-[#f8fafc] tw:flex tw:gap-[12px] tw:[border-top:1px_solid_#e2e8f0]">
        <button onClick={() => setShowAssetDrawer(false)} className="tw:p-[12px] tw:flex-1 tw:bg-white tw:rounded-[8px] tw:text-[12px] tw:font-medium tw:text-[#475569] tw:cursor-pointer tw:border tw:border-solid tw:border-[#e2e8f0]">
        Cancel
        </button>
        <button onClick={handleAssignAsset} className="tw:p-[12px] tw:flex-[2] tw:bg-[#2563eb] tw:rounded-[8px] tw:text-[12px] tw:font-medium tw:text-white tw:cursor-pointer tw:[box-shadow:0_4px_12px_rgba(37,99,235,0.25)] tw:[border:none]">
        Assign asset
        </button>
        </div>

        </div>
        </div>,
        document.body
        )
    );
}
