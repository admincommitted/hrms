// RevokingAssetSection of EmployeeMaster (shown while "revokingAsset" is set).
// Split out of EmployeeMaster.jsx so no single file grows too large. Behaviour is unchanged.
import ReactDOM from 'react-dom';
import { useEmployeeMaster } from '../context';

export default function RevokingAssetSection() {
    const {
        handleRevokeConfirm,
        revokeForm,
        revokingAsset,
        setRevokeForm,
        setRevokingAsset,
    } = useEmployeeMaster();

    return (
        ReactDOM.createPortal(
        <div className="tw:fixed tw:top-[70px] tw:left-0 tw:w-[100vw] tw:h-[calc(100vh_-_70px)] tw:bg-[rgba(15,23,42,0.6)] tw:[backdrop-filter:blur(4px)] tw:z-[99999] tw:flex tw:justify-center tw:items-center tw:[animation:fadeIn_0.2s_ease]">
        <div className="tw:p-[24px] tw:w-[400px] tw:bg-white tw:rounded-[16px] tw:[box-shadow:0_20px_40px_rgba(0,0,0,0.2)]">
        <h3 className="tw:mx-0 tw:mt-0 tw:mb-[8px] tw:text-[18px] tw:font-medium tw:text-[#0f172a]">Revoke Asset</h3>
        <p className="tw:mx-0 tw:mt-0 tw:mb-[20px] tw:text-[12px] tw:text-[#64748b] tw:font-medium">You are revoking <strong>{revokingAsset.model} ({revokingAsset.id})</strong>.</p>

        <label className="tw:block tw:text-[12px]">Return Condition</label>
        <select value={revokeForm.condition} onChange={e => setRevokeForm({...revokeForm, condition: e.target.value})} className="tw:mb-[16px] tw:p-[12px] tw:w-full tw:text-[13px] tw:font-medium tw:[outline:none] tw:text-[#0f172a] tw:bg-white tw:focus:bg-white">
        <option>Good / Working</option>
        <option>Damaged / Needs Repair</option>
        <option>Lost / Stolen</option>
        </select>

        <label className="tw:block tw:text-[12px]">Remarks (Optional)</label>
        <textarea value={revokeForm.remarks} onChange={e => setRevokeForm({...revokeForm, remarks: e.target.value})} placeholder="Any damages, missing accessories, etc." rows={3} className="tw:mb-[24px] tw:p-[12px] tw:w-full tw:text-[13px] tw:font-medium tw:[outline:none] tw:text-[#0f172a] tw:box-border" />

        <div className="tw:flex tw:gap-[12px]">
        <button onClick={() => setRevokingAsset(null)} className="tw:p-[12px] tw:flex-1 tw:bg-[#f8fafc] tw:rounded-[8px] tw:text-[12px] tw:font-medium tw:text-[#475569] tw:cursor-pointer tw:border tw:border-solid tw:border-[#e2e8f0]">Cancel</button>
        <button onClick={handleRevokeConfirm} className="tw:p-[12px] tw:flex-1 tw:bg-[#e11d48] tw:rounded-[8px] tw:text-[12px] tw:font-medium tw:text-white tw:cursor-pointer tw:[box-shadow:0_4px_12px_rgba(225,29,72,0.25)] tw:[border:none]">Confirm revoke</button>
        </div>
        </div>
        </div>,
        document.body
        )
    );
}
