// The icon rail on the left of the HR portal: company mark, one button per module, Settings at the bottom.
import React from 'react';
import { Settings } from 'lucide-react';
import { NAV_ITEMS } from '../shared';
import { initialsOf } from '../../../branding';
import { MODULES, TAB_LABEL } from './nav';

export default function HrSidebar({ brand, activeTab, lastTab, pendingCount, openTickets, onOpenTab, onOpenSettings }) {
    return (
        <aside className="hr-sidebar hs hs--rail" aria-label="HR navigation">
            {/* Company mark at the top of the rail */}
            <div className="hs-brand" title={brand.company_name || 'HRMS'}>
                {brand.logo_url
                    ? <img className="hs-logo img" src={brand.logo_url} alt={brand.company_name || ''} />
                    : <span className="hs-logo" aria-hidden="true">{initialsOf(brand.company_name)}</span>}
            </div>

            <nav className="hs-nav">
                {MODULES.map((mod, mi) => {
                    const item = NAV_ITEMS.find(n => n.id === mod.icon);
                    const isActive = mod.tabs.includes(activeTab);
                    const badgeNum = mod.key === 'approvals' ? pendingCount
                        : mod.key === 'helpdesk' ? (openTickets || null) : null;
                    return (
                        <React.Fragment key={mod.key}>
                            {mi > 0 && MODULES[mi - 1].group !== mod.group && <hr className="hs-sep" />}
                            <button type="button"
                                onClick={() => onOpenTab(isActive ? activeTab : (lastTab[mod.key] || mod.tabs[0]))}
                                className={`hs-item${isActive ? ' is-active' : ''}`}
                                aria-current={isActive ? 'page' : undefined}
                                title={mod.tabs.length > 1 ? `${mod.label}: ${mod.tabs.map(t => TAB_LABEL[t]).join(', ')}` : mod.label}>
                                <span className="hs-icon">
                                    {item?.icon}
                                    {badgeNum > 0 && <span className="hs-badge">{badgeNum > 99 ? '99+' : badgeNum}</span>}
                                </span>
                                <span className="hs-label">{mod.label}</span>
                            </button>
                        </React.Fragment>
                    );
                })}
            </nav>

            <div className="hs-foot">
                <button type="button" title="Settings"
                    onClick={onOpenSettings}
                    className={`hs-item${activeTab === 'settings' ? ' is-active' : ''}`}
                    aria-current={activeTab === 'settings' ? 'page' : undefined}>
                    <span className="hs-icon"><Settings size={18} /></span>
                    <span className="hs-label">Settings</span>
                </button>
            </div>
        </aside>
    );
}
