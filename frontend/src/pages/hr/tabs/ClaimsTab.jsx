// "claims" tab of HRModule.
// Split out of HRModule.jsx so no single file grows too large. Behaviour is unchanged.
import { Banknote, Check, Paperclip, Receipt, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { Card, T } from '../shared';
import { useHRModule } from '../context';
import { cn } from '@/lib/utils';

export default function ClaimsTab() {
    const {
        claimsData,
        handleClaimAction,
        loansData,
    } = useHRModule();

    return (
        <div className="tw:flex tw:gap-[20px] tw:[animation:fadeIn_0.3s_ease]">

            {/* Left: Pending Claims */}
            <Card className="tw:bg-[#ffffff] tw:[border:1px_solid_var(--fl-line)] tw:rounded-[16px] tw:[box-shadow:0_1px_2px_rgba(16,24,40,0.05)] tw:overflow-hidden tw:flex-1 tw:p-0 tw:self-start">
                <div className="tw:py-[16px] tw:px-[24px] tw:[border-bottom:1px_solid_#f2f4f7] tw:flex tw:justify-between tw:items-center">
                    <div>
                        <h2 className="tw:m-0 tw:text-[16px] tw:font-medium tw:text-[#101828] tw:flex tw:items-center tw:gap-[8px]">
                            <Receipt size={18} color={T.primary}/> Pending Claims
                        </h2>
                        <div className="tw:text-[12px] tw:text-[#667085] tw:mt-[4px]">Reimbursements awaiting HR approval</div>
                    </div>
                </div>
                <table className="tw:w-full tw:text-left">
                    <thead>
                        <tr className="tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#eaecf0]">
                            <th className="tw:text-[12px]">Employee</th>
                            <th className="tw:text-[12px]">Claim Type</th>
                            <th className="tw:text-[12px] tw:text-right">Amount</th>
                            <th className="tw:text-[12px] tw:text-center">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {claimsData.map((row, i) => (
                            <tr key={i} className="tw:[border-bottom:1px_solid_#f2f4f7]">
                                <td className="tw:font-medium tw:text-[#101828]">{row.emp_name}</td>
        <td>
        <div className="tw:flex tw:items-center tw:gap-[6px]">
        <span className="tw:text-[13px] tw:text-[#344054]">{row.claim_type}</span>
        <Paperclip size={12} color={T.textLight} className="tw:cursor-pointer"/>
        </div>
        </td>
        <td align="right" className="tw:font-medium tw:text-[#101828]">₹{Number(row.amount).toLocaleString('en-IN')}</td>
        <td align="center">
        {row.status === 'Pending' ? (
        <div className="tw:flex tw:gap-[8px] tw:justify-center">
        <button onClick={() => handleClaimAction(row.claim_id, 'Approved')} className="tw:bg-[#dcfce7] tw:text-[#166534] tw:[border:none] tw:w-[28px] tw:h-[28px] tw:rounded-[6px] tw:cursor-pointer tw:flex tw:items-center tw:justify-center" title="Approve"><Check size={14}/></button>
        <button onClick={() => handleClaimAction(row.claim_id, 'Rejected')} className="tw:bg-[#fee2e2] tw:text-[#991b1b] tw:[border:none] tw:w-[28px] tw:h-[28px] tw:rounded-[6px] tw:cursor-pointer tw:flex tw:items-center tw:justify-center" title="Reject"><X size={14}/></button>
        </div>
        ) : (
        <span className={cn('tw:text-[12px] tw:font-medium tw:py-[4px] tw:px-[8px] tw:rounded-[12px]', row.status === 'Approved' ? 'tw:bg-[#dcfce7] tw:text-[#166534]' : 'tw:bg-[#fee2e2] tw:text-[#991b1b]')}>
        {row.status}
        </span>
        )}
        </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </Card>

            {/* Right: Active Loans */}
            <Card className="tw:bg-[#ffffff] tw:[border:1px_solid_var(--fl-line)] tw:rounded-[16px] tw:[box-shadow:0_1px_2px_rgba(16,24,40,0.05)] tw:overflow-hidden tw:flex-1 tw:p-0 tw:self-start">
                <div className="tw:py-[16px] tw:px-[24px] tw:[border-bottom:1px_solid_#f2f4f7] tw:flex tw:justify-between tw:items-center">
                    <div>
                        <h2 className="tw:m-0 tw:text-[16px] tw:font-medium tw:text-[#101828] tw:flex tw:items-center tw:gap-[8px]">
                            <Banknote size={18} color={T.primary}/> Active Loans
                        </h2>
                        <div className="tw:text-[12px] tw:text-[#667085] tw:mt-[4px]">Deducted via Payroll EMIs</div>
                    </div>
                    <button onClick={() => toast("Opening Loan Form...")} className="tw:py-[6px] tw:px-[12px] tw:bg-[#f8fafc] tw:[border:1px_solid_#eaecf0] tw:rounded-[6px] tw:text-[12px] tw:font-medium tw:cursor-pointer">+ Grant Loan</button>
                </div>
                <table className="tw:w-full tw:text-left">
                    <thead>
                        <tr className="tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#eaecf0]">
                            <th className="tw:text-[12px]">Employee</th>
                            <th className="tw:text-[12px] tw:text-right">Total</th>
                            <th className="tw:text-[12px] tw:text-right">EMI</th>
                            <th className="tw:text-[12px] tw:text-right">Balance</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loansData.map((row, i) => (
                            <tr key={i} className="tw:[border-bottom:1px_solid_#f2f4f7]">
                                <td className="tw:font-medium tw:text-[#101828]">{row.emp}</td>
                                <td align="right" className="tw:text-[#344054]">{row.total}</td>
                                <td align="right" className="tw:text-[#d92d20] tw:font-medium">{row.emi}</td>
                                <td align="right" className="tw:font-medium tw:text-[#101828]">{row.bal}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </Card>
        </div>
    );
}
