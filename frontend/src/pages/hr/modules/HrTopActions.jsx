// The buttons at the right of the HR portal's top bar: notifications (with their drop-down) and Settings.
import { Bell, Settings } from 'lucide-react';
import NotifSection from '../parts/NotifSection';

export default function HrTopActions({ showNotif, setShowNotif, pendingCount, settingsOn, onOpenSettings }) {
    return (
        <>
            <div className="gh-action-wrap">
                <button type="button" className={`gh-icon-btn${showNotif ? ' is-open' : ''}`} onClick={() => setShowNotif(!showNotif)}
                    aria-label={`Notifications${pendingCount ? `, ${pendingCount} pending` : ''}`} title="Notifications">
                    <Bell size={18} />
                    {pendingCount > 0 && <span className="gh-dot">{pendingCount > 99 ? '99+' : pendingCount}</span>}
                </button>
                {showNotif && <NotifSection />}
            </div>
            <button type="button" className={`gh-icon-btn${settingsOn ? ' is-on' : ''}`} title="Settings" aria-label="Settings"
                onClick={onOpenSettings}>
                <Settings size={18} />
            </button>
        </>
    );
}
