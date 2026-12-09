// "advances" tab of EmployeePortal.
// Split out of EmployeePortal.jsx so no single file grows too large. Behaviour is unchanged.
import { Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { useEmployeePortal } from '../context';

export default function AdvancesTab() {
    const {
        advanceForm,
        advancesData,
        setAdvanceForm,
    } = useEmployeePortal();

    return (
        (() => {
        const totalApproved = advancesData.filter(a => a.status === 'APPROVED' || a.status === 'Approved').reduce((s, a) => s + (a.amount || 0), 0);
        const amountRecovered = advancesData.filter(a => a.status === 'APPROVED' || a.status === 'Approved').reduce((s, a) => s + (a.recovered_amount || 0), 0);
        const pendingBalance = advancesData.filter(a => a.status === 'APPROVED' || a.status === 'Approved').reduce((s, a) => s + (a.balance_amount || 0), 0);
        const currentEMI = advancesData.filter(a => (a.status === 'APPROVED' || a.status === 'Approved') && (a.balance_amount || 0) > 0).reduce((s, a) => s + (a.monthly_recovery || 0), 0);

        return (
        <div className="tw:flex tw:flex-col tw:gap-[20px]">
        <div className="tw:grid tw:grid-cols-[repeat(4,1fr)] tw:gap-[16px]">
        <div className="tw:p-[16px] tw:bg-white tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:border tw:border-solid tw:border-[#e2e8f0]">
        <div className="tw:mb-[8px] tw:text-[11px] tw:font-medium tw:text-[#64748b]">Total Approved</div>
        <div className="tw:text-[24px] tw:font-medium tw:text-[#0f172a]">₹ {Number(totalApproved).toLocaleString('en-IN')}</div>
        </div>
        <div className="tw:p-[16px] tw:bg-white tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:border tw:border-solid tw:border-[#e2e8f0]">
        <div className="tw:flex tw:justify-between tw:items-start">
        <div>
        <div className="tw:mb-[8px] tw:text-[11px] tw:font-medium tw:text-[#64748b]">Amount Recovered</div>
        <div className="tw:text-[24px] tw:font-medium tw:text-[#0f172a]">₹ {Number(amountRecovered).toLocaleString('en-IN')}</div>
        </div>
        <div className="tw:py-[2px] tw:px-[6px] tw:text-[9px] tw:bg-[#fce7f3] tw:text-[#db2777] tw:rounded-[4px] tw:font-medium tw:cursor-pointer">VIEW LOG</div>
        </div>
        </div>
        <div className="tw:p-[16px] tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:bg-[#fce7f3] tw:border tw:border-solid tw:border-[#fbcfe8]">
        <div className="tw:mb-[8px] tw:text-[11px] tw:font-medium tw:text-[#9d174d]">Pending Balance</div>
        <div className="tw:text-[24px] tw:font-medium tw:text-[#be185d]">₹ {Number(pendingBalance).toLocaleString('en-IN')}</div>
        </div>
        <div className="tw:p-[16px] tw:bg-white tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:border tw:border-solid tw:border-[#e2e8f0]">
        <div className="tw:mb-[8px] tw:text-[11px] tw:font-medium tw:text-[#64748b]">Monthly EMI</div>
        <div className="tw:text-[24px] tw:font-medium tw:text-[#0f172a]">₹ {Number(currentEMI).toLocaleString('en-IN')}</div>
        </div>
        </div>

        <div className="tw:grid tw:grid-cols-[300px_1fr] tw:gap-[20px]">
        {/* Request Form */}
        <div className="tw:p-[16px] tw:bg-white tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:border tw:border-solid tw:border-[#e2e8f0]">
        <div className="tw:mb-[20px] tw:text-[12px] tw:font-medium tw:text-[#0f172a]">Request New Advance</div>
        <form onSubmit={(e) => { e.preventDefault(); toast.success('Advance request submitted to HR!'); }}>
        <div className="tw:mb-[16px]">
        <label className="tw:block">Amount Requested (₹)</label>
        <input type="number" required placeholder="E.G. 10000" className="tw:py-[8px] tw:px-[12px] tw:w-full tw:rounded-[4px] tw:text-[#334155] tw:box-border tw:[outline:none] tw:text-[13px] tw:border tw:border-solid tw:border-[#cbd5e1] tw:focus:[border-color:var(--primary-color-start,#3b82f6)]" value={advanceForm.amount} onChange={e => setAdvanceForm({...advanceForm, amount: e.target.value})} />
        </div>
        <div className="tw:mb-[16px]">
        <label className="tw:block">Repayment Plan</label>
        <select className="tw:py-[8px] tw:px-[12px] tw:w-full tw:rounded-[4px] tw:text-[#334155] tw:box-border tw:[outline:none] tw:text-[13px] tw:border tw:border-solid tw:border-[#cbd5e1] tw:focus:[border-color:var(--primary-color-start,#3b82f6)]" value={advanceForm.months} onChange={e => setAdvanceForm({...advanceForm, months: e.target.value})}>
           <option value="1">DEDUCT IN 1 MONTH</option>
           <option value="2">DEDUCT IN 2 MONTHS</option>
           <option value="3">DEDUCT IN 3 MONTHS</option>
           <option value="6">DEDUCT IN 6 MONTHS</option>
        </select>
        </div>
        <div className="tw:mb-[20px]">
        <label className="tw:block">Reason</label>
        <textarea required placeholder="MEDICAL, FESTIVAL, ETC." rows="3" className="tw:py-[8px] tw:px-[12px] tw:w-full tw:rounded-[4px] tw:text-[#334155] tw:box-border tw:[outline:none] tw:text-[13px] tw:border tw:border-solid tw:border-[#cbd5e1] tw:focus:[border-color:var(--primary-color-start,#3b82f6)]" value={advanceForm.reason} onChange={e => setAdvanceForm({...advanceForm, reason: e.target.value})}></textarea>
        </div>
        <button type="submit" className="tw:p-[10px] tw:text-white tw:rounded-[4px] tw:text-[12px] tw:font-medium tw:cursor-pointer tw:flex tw:items-center tw:gap-[6px] tw:bg-[#db2777] tw:w-full tw:justify-center tw:[border:none]">SUBMIT REQUEST</button>
        </form>
        </div>

        {/* History Table */}
        <div className="tw:p-[16px] tw:bg-white tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:flex tw:flex-col tw:border tw:border-solid tw:border-[#e2e8f0]">
        <div className="tw:mb-[20px] tw:flex tw:justify-between tw:items-center">
        <div className="tw:text-[12px] tw:font-medium tw:text-[#0f172a]">Advance History</div>
        <div className="tw:relative">
        <Search size={14} className="tw:absolute tw:left-[10px] tw:top-[50%] tw:[transform:translateY(-50%)] tw:text-[#94a3b8]" />
        <input type="text" placeholder="Search..." className="tw:mb-0 tw:py-[8px] tw:pr-[12px] tw:pl-[32px] tw:rounded-[4px] tw:text-[#334155] tw:box-border tw:[outline:none] tw:w-[200px] tw:text-[12px] tw:border tw:border-solid tw:border-[#cbd5e1] tw:focus:[border-color:var(--primary-color-start,#3b82f6)]" />
        </div>
        </div>

        <div className="tw:overflow-x-auto">
        <table className="tw:w-full tw:[border-collapse:collapse]">
        <thead>
           <tr>
               <th className="tw:text-left tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">APPLIED ON</th>
               <th className="tw:text-left tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">AMOUNT</th>
               <th className="tw:text-left tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">REASON & BACKUP</th>
               <th className="tw:text-left tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">STATUS</th>
           </tr>
        </thead>
        <tbody>
           {advancesData.length > 0 ? advancesData.map((adv, i) => {
               const statColor = adv.status === 'APPROVED' ? '#166534' : adv.status === 'PENDING' ? '#92400e' : '#991b1b';
               const statBg = adv.status === 'APPROVED' ? '#dcfce7' : adv.status === 'PENDING' ? '#fef3c7' : '#fee2e2';
               const dateStr = new Date(adv.advance_date || adv.created_at).toLocaleDateString('en-IN', {day:'2-digit', month:'short', year:'numeric'}).toUpperCase();

               return (
                   <tr key={i} className="tw:[border-bottom:1px_solid_#f1f5f9]">
                       <td className="tw:text-[#64748b] tw:[border-bottom:1px_solid_#f1f5f9]">{dateStr}</td>
                       <td className="tw:font-medium tw:text-[#0f172a] tw:[border-bottom:1px_solid_#f1f5f9]">₹ {Number(adv.amount).toLocaleString('en-IN')}</td>
                       <td className="tw:text-[#64748b] tw:[border-bottom:1px_solid_#f1f5f9]">{adv.reason?.toUpperCase()}</td>
                       <td className="tw:text-[#334155] tw:[border-bottom:1px_solid_#f1f5f9]">
                           <div className="tw:inline-flex tw:flex-col tw:gap-[4px]">
                               <span className="tw:py-[2px] tw:px-[8px] tw:rounded-[12px] tw:text-[10px] tw:font-medium tw:self-start" style={{ background: statBg, color: statColor }}>{adv.status?.toUpperCase() || 'PENDING'}</span>
                               {adv.status === 'APPROVED' && <span className="tw:text-[9px] tw:text-[#64748b] tw:font-medium">BY {adv.approved_by_name?.toUpperCase() || 'HR ADMIN'}</span>}
                           </div>
                       </td>
                   </tr>
               );
           }) : (
               <tr><td colSpan="4" className="tw:text-center tw:text-[#64748b]">No advance requests found.</td></tr>
           )}
        </tbody>
        </table>
        </div>
        </div>
        </div>
        </div>
        );
        })()
    );
}
