// NotifSection of HRModule (shown while "showNotif" is set).
// Split out of HRModule.jsx so no single file grows too large. Behaviour is unchanged.
import { useEffect, useState } from 'react';
import { Bell, CheckSquare, Zap } from 'lucide-react';
import { api, ago } from '../../../services/suite.api';
import '../rules.css';
import { useHRModule } from '../context';

export default function NotifSection() {
    const {
        pendingCount,
        setActiveTab,
        setShowNotif,
    } = useHRModule();
    // Alerts raised by workflow rules (Settings › Automations)
    const [alerts, setAlerts] = useState([]);
    useEffect(() => { api('/api/hr/rules/alerts').then((a) => setAlerts(a.slice(0, 8))).catch(() => setAlerts([])); }, []);
    const unread = alerts.filter((a) => !a.is_read).length;
    const openAlert = (a) => {
        if (!a.is_read) api(`/api/hr/rules/alerts/${a.alert_id}`, { method: 'PATCH', body: { is_read: true } }).catch(() => {});
        setActiveTab(a.link_tab || 'employees'); setShowNotif(false);
    };
    const readAll = () => api('/api/hr/rules/alerts/read-all', { method: 'POST' }).then(() => setAlerts((l) => l.map((x) => ({ ...x, is_read: true })))).catch(() => {});

    return (
        <>
            <div className="tw:fixed tw:inset-0 tw:z-[998]" onClick={() => setShowNotif(false)} />
            <div className="tw:absolute tw:top-[48px] tw:right-0 tw:w-[320px] tw:bg-[#fff] tw:rounded-[12px] tw:[box-shadow:0_10px_40px_rgba(0,0,0,0.1)] tw:[border:1px_solid_#e2e8f0] tw:z-[999] tw:overflow-hidden tw:[animation:fadeIn_0.15s_ease]">
                <div className="tw:p-[16px] tw:[border-bottom:1px_solid_#e2e8f0] tw:flex tw:justify-between tw:items-center tw:bg-[#f8fafc]">
                    <span className="tw:text-[13px] tw:font-medium tw:text-[#0f172a]">Notifications</span>
                    {pendingCount > 0 && <span className="tw:bg-[#dbeafe] tw:text-[#1d4ed8] tw:text-[10px] tw:font-medium tw:py-[2px] tw:px-[8px] tw:rounded-[10px]">{pendingCount} New</span>}
                </div>
                <div className="tw:max-h-[300px] tw:overflow-y-auto">
                    {pendingCount > 0 ? (
                        <div onClick={() => { setActiveTab('approvals'); setShowNotif(false); }} className="tw:p-[16px] tw:[border-bottom:1px_solid_#f1f5f9] tw:cursor-pointer tw:[transition:background_0.2s]" onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                            <div className="tw:flex tw:gap-[12px]">
                                <div className="tw:w-[36px] tw:h-[36px] tw:rounded-[50%] tw:bg-[#fef3c7] tw:text-[#d97706] tw:flex tw:items-center tw:justify-center tw:shrink-0"><CheckSquare size={16}/></div>
                                <div>
                                    <div className="tw:text-[13px] tw:font-medium tw:text-[#0f172a]">Pending Approvals</div>
                                    <div className="tw:text-[12px] tw:text-[#475569] tw:mt-[4px] tw:leading-[1.4]">You have {pendingCount} requests waiting for your approval in the queue.</div>
                                    <div className="tw:text-[10px] tw:text-[#94a3b8] tw:font-medium tw:mt-[8px]">Just now</div>
                                </div>
                            </div>
                        </div>
                    ) : alerts.length ? null : (
                        <div className="tw:p-[32px] tw:text-center tw:text-[#94a3b8]">
                            <Bell size={24} className="tw:opacity-[0.3] tw:my-0 tw:mx-auto"/>
                            <div className="tw:text-[13px] tw:font-medium">No new notifications</div>
                        </div>
                    )}
                    {alerts.length > 0 && (
                        <div className="nt-alerts">
                            <div className="nt-head"><span>Alerts {unread ? `(${unread} new)` : ''}</span>{unread > 0 && <button type="button" onClick={readAll}>Mark all read</button>}</div>
                            {alerts.map((a) => (
                                <div key={a.alert_id} className={`nt-item${a.is_read ? '' : ' unread'}`} role="button" tabIndex={0} onClick={() => openAlert(a)} onKeyDown={(e) => { if (e.key === 'Enter') openAlert(a); }}>
                                    <i><Zap size={15} /></i>
                                    <div><b>{a.title}</b><p>{a.body}</p><small>{ago(a.created_at)}</small></div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
