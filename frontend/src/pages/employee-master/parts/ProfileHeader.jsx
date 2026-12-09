// The top card of the employee profile: back · photo · name, role, status · actions, then one row of section tabs.
import { Camera, ChevronLeft, Eye, Printer, Save, User, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { StatusPill } from '@/components/ui';
import { PROFILE_TABS } from '../profileTabs';

// the small buttons at the right of the header (.eph-btn)
const HEAD_BTN = [
    'tw:inline-flex tw:items-center tw:gap-[6px] tw:h-[34px] tw:px-[12px] tw:cursor-pointer',
    'tw:border tw:border-solid tw:border-line tw:rounded-ctl tw:bg-white tw:leading-[inherit] tw:text-[13px] tw:font-medium tw:text-ink2',
    'tw:[&_svg]:text-mute tw:hover:bg-[#f9fafb] tw:hover:border-[#d0d5dd] tw:disabled:opacity-[.55] tw:disabled:cursor-default',
].join(' ');

export default function ProfileHeader({
    onClose, photo, setPhoto, photoBusy, uploadPhoto, removePhoto,
    empName, roleLine, employee, isEdit, showOverview, setShowOverview, onSave, isSaving, activeTab, setActiveTab,
}) {
    return (
        <div className="tw:bg-white tw:p-0 tw:border tw:border-solid tw:border-line tw:rounded-card tw:[box-shadow:var(--fl-shadow2)] tw:overflow-hidden">

            {/* ── One line: back · photo · name, role, status · actions ─────────── */}
            <div className="tw:flex tw:items-center tw:gap-[14px] tw:pt-[14px] tw:pr-[20px] tw:pb-[14px] tw:pl-[14px] tw:max-[900px]:flex-wrap">
                <button type="button" onClick={onClose} title="Back to employees" aria-label="Back to employees"
                    className="tw:w-[34px] tw:h-[34px] tw:shrink-0 tw:grid tw:place-items-center tw:[border:0] tw:rounded-ctl tw:[background:none] tw:text-mute tw:cursor-pointer tw:hover:bg-line2 tw:hover:text-ink">
                    <ChevronLeft size={18} />
                </button>
                <span className="tw:group/ava tw:relative tw:inline-flex tw:shrink-0">
                    <label
                        title={photo ? 'Change photo' : 'Add photo'}
                        className={cn(
                            'tw:group/cam tw:relative tw:w-[44px] tw:h-[44px] tw:shrink-0 tw:rounded-[50%] tw:cursor-pointer tw:grid tw:place-items-center tw:overflow-hidden',
                            'tw:bg-brand-bg tw:text-brand tw:text-[15px] tw:font-semibold tw:m-0 tw:normal-case tw:tracking-[0]',
                            photo && 'tw:bg-[#f2f4f7]',
                            photoBusy && 'tw:cursor-progress',
                        )}
                    >
                        {photo
                            ? <img src={photo} alt="" onError={() => setPhoto(null)} className="tw:w-full tw:h-full tw:object-cover tw:rounded-[50%] tw:block" />
                            : <span>{empName ? empName.split(' ').filter(Boolean).map((n) => n[0]).slice(0, 2).join('').toUpperCase() : <User size={20} />}</span>}
                        <i className={cn(
                            'tw:absolute tw:inset-0 tw:grid tw:place-items-center tw:bg-[rgba(16,24,40,.45)] tw:text-white tw:opacity-0 tw:[transition:opacity_.15s] tw:not-italic tw:group-hover/cam:opacity-100',
                            photoBusy && 'tw:opacity-100 tw:[animation:ephPulse_1s_ease-in-out_infinite_alternate]',
                        )}><Camera size={13} /></i>
                        <input type="file" accept="image/jpeg,image/png,image/webp" className="tw:hidden" disabled={photoBusy}
                            onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) uploadPhoto(f); }} />
                    </label>
                    {photo && !photoBusy && (
                        <button type="button" onClick={removePhoto} title="Remove photo" aria-label="Remove photo"
                            className={cn(
                                'tw:absolute tw:top-[-3px] tw:right-[-3px] tw:w-[18px] tw:h-[18px] tw:min-h-0 tw:p-0 tw:grid tw:place-items-center tw:rounded-[50%]',
                                'tw:border tw:border-solid tw:border-[#eaecf0] tw:bg-white tw:text-[#667085] tw:[box-shadow:0_1px_2px_rgba(16,24,40,.1)] tw:cursor-pointer',
                                'tw:opacity-0 tw:group-hover/ava:opacity-100 tw:focus-visible:opacity-100 tw:hover:text-[#d92d20] tw:hover:border-[#fda29b]',
                            )}>
                            <X size={11} />
                        </button>
                    )}
                </span>
                <div className="tw:flex-1 tw:min-w-0 tw:flex tw:items-baseline tw:gap-[10px] tw:flex-wrap tw:max-[900px]:basis-[calc(100%-110px)]">
                    <h2 className="tw:m-0 tw:text-[18px] tw:font-semibold tw:text-ink tw:whitespace-nowrap">{empName || 'New employee'}</h2>
                    <span className="tw:text-[13.5px] tw:text-mute tw:whitespace-nowrap">{roleLine}</span>
                    <StatusPill kind={String(employee?.status || 'Active').toLowerCase().replace(/\s+/g, '-')} className="tw:self-center">{employee?.status || (isEdit ? 'Active' : 'Draft')}</StatusPill>
                </div>
                <div className="tw:flex tw:items-center tw:gap-[8px]">
                    <button type="button" onClick={() => setShowOverview(!showOverview)}
                        className={cn(HEAD_BTN, showOverview && 'tw:border-brand-line tw:bg-brand-bg tw:text-brand tw:hover:bg-brand-bg tw:hover:border-brand-line')}>
                        <Eye size={15} /> 360° view
                    </button>
                    <button type="button" onClick={() => window.print()} title="Print" aria-label="Print" className={cn(HEAD_BTN, 'tw:w-[34px] tw:p-0 tw:justify-center')}><Printer size={16} /></button>
                    <button type="button" onClick={onSave} disabled={isSaving}
                        className={cn(HEAD_BTN, 'tw:border-brand tw:bg-brand tw:text-white tw:px-[16px] tw:[&_svg]:text-white tw:hover:border-brand tw:hover:bg-brand tw:enabled:hover:bg-brand-hover')}>
                        <Save size={15} /> {isSaving ? 'Saving…' : 'Save'}
                    </button>
                </div>
            </div>

            {/* ── Every section as one row of tabs ──────────────────────────────── */}
            <div className="tw:flex tw:gap-[2px] tw:py-0 tw:px-[12px] tw:[border-top:1px_solid_var(--fl-line2)] tw:overflow-x-auto tw:[scrollbar-width:none] tw:[&::-webkit-scrollbar]:hidden" role="tablist" aria-label="Employee profile">
                {PROFILE_TABS.map((t) => {
                    const on = activeTab === t.id;
                    return (
                        <button key={t.id} type="button" role="tab" aria-selected={on} onClick={() => setActiveTab(t.id)}
                            className={cn(
                                'tw:relative tw:h-[44px] tw:px-[12px] tw:shrink-0 tw:[border:0] tw:[background:none] tw:cursor-pointer tw:whitespace-nowrap',
                                'tw:leading-[inherit] tw:text-[13.5px] tw:text-mute tw:hover:text-ink',
                                on && "tw:text-brand tw:font-medium tw:hover:text-brand tw:after:content-[''] tw:after:absolute tw:after:left-[10px] tw:after:right-[10px] tw:after:bottom-0 tw:after:h-[2px] tw:after:rounded-[2px_2px_0_0] tw:after:bg-brand",
                            )}>
                            {t.label}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
