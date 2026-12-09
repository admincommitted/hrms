// The bar under the employee profile: the welcome-mail tick (or a note for sections that save themselves) and Cancel / Save.
import { Save } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SELF_SAVING } from '../profileTabs';

// both buttons of the bar are 40 px high with 18 px sides and 10 px corners (.ep-footer button)
const BAR_BTN = 'tw:h-[40px] tw:py-0 tw:px-[18px] tw:rounded-[10px] tw:font-medium';

export default function ProfileFooter({ activeTab, sendWelcomeEmail, setSendWelcomeEmail, onClose, onSave, isSaving }) {
    const selfSaving = SELF_SAVING.includes(activeTab);
    return (
        <div className="tw:flex tw:justify-between tw:items-center tw:gap-[12px] tw:flex-wrap tw:py-[16px] tw:px-[24px] tw:bg-white tw:border tw:border-solid tw:border-line tw:rounded-card tw:[box-shadow:var(--fl-shadow2)]">
            {selfSaving ? (
                <span className="tw:text-[13px] tw:text-[#616161]">This section has its own Save button. Changes here are saved straight away.</span>
            ) : (
                <div className="tw:flex tw:items-center tw:gap-[8px]">
                    <input type="checkbox" id="welcomeMail" checked={sendWelcomeEmail} onChange={e=>setSendWelcomeEmail(e.target.checked)} className="tw:w-[18px] tw:h-[18px] tw:cursor-pointer tw:accent-[#2563eb]" />
                    <label htmlFor="welcomeMail" className="tw:cursor-pointer tw:flex tw:items-center tw:gap-[8px]">
                        {activeTab === 'fnf' ? 'Send Relieving & Experience Letter to Staff' : 'Send Welcome & Onboarding Email to Staff'}
                        <span className="tw:py-[2px] tw:px-[8px] tw:bg-[#dbeafe] tw:text-[#1d4ed8] tw:rounded-[4px] tw:text-[12px] tw:font-medium">Automated</span>
                    </label>
                </div>
            )}
            <div className="tw:flex tw:gap-[12px]">
                <button onClick={onClose} className={cn(BAR_BTN, 'tw:bg-white tw:cursor-pointer tw:text-[#334155] tw:border tw:border-solid tw:border-[#e2e8f0]')}>Cancel</button>
                {!selfSaving && (
                    <button onClick={onSave} disabled={isSaving}
                        className={cn(BAR_BTN, 'tw:bg-[#2563eb] tw:text-white tw:flex tw:items-center tw:gap-[8px] tw:[box-shadow:0_2px_4px_rgba(37,99,235,0.3)] tw:[border:none]', isSaving ? 'tw:cursor-not-allowed tw:opacity-[0.8]' : 'tw:cursor-pointer tw:opacity-[1]')}>
                        <Save size={16}/> {isSaving ? 'Saving...' : (activeTab === 'fnf' ? 'Save & Complete F&F' : 'Save Employee Profile')}
                    </button>
                )}
            </div>
        </div>
    );
}
