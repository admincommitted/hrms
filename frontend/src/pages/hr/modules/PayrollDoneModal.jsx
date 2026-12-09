// "Payroll executed" confirmation dialog.
import { CheckCircle } from 'lucide-react';
import { Btn, T } from '../shared';

export default function PayrollDoneModal({ count, onClose }) {
    return (
        <div className="tw:fixed tw:top-[70px] tw:left-0 tw:right-0 tw:bottom-0 tw:bg-[rgba(15,23,42,0.5)] tw:flex tw:items-center tw:justify-center tw:z-[9999] tw:p-[24px]">
            <div className="tw:bg-[#ffffff] tw:rounded-[16px] tw:w-full tw:max-w-[480px] tw:p-[40px] tw:text-center tw:[box-shadow:0_20px_60px_rgba(0,0,0,0.2)]">
                <div className="tw:bg-[#ecfdf3] tw:w-[72px] tw:h-[72px] tw:rounded-[50%] tw:flex tw:items-center tw:justify-center tw:mt-0 tw:mx-auto tw:mb-[20px]">
                    <CheckCircle size={40} color={T.success} />
                </div>
                <div className="tw:text-[20px] tw:font-medium tw:text-[#101828] tw:mb-[10px]">Payroll Executed Successfully!</div>
                <div className="tw:text-[#344054] tw:text-[13px] tw:mb-[28px] tw:leading-[1.6]">
                    Journal vouchers posted to Accounts for September 2026.<br />
                    Payslips emailed to all <strong>{count} employees</strong>.
                </div>
                <div className="tw:flex tw:gap-[12px] tw:justify-center">
                    <Btn variant="ghost" onClick={onClose}>Close</Btn>
                    <Btn variant="primary" onClick={onClose}>View Posted Voucher</Btn>
                </div>
            </div>
        </div>
    );
}
