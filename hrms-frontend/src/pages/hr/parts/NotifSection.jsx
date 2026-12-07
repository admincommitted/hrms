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
            <div style={{ position: 'fixed', inset: 0, zIndex: 998 }} onClick={() => setShowNotif(false)} />
            <div style={{ position: 'absolute', top: '48px', right: 0, width: '320px', background: '#fff', borderRadius: '12px', boxShadow: '0 10px 40px rgba(0,0,0,0.1)', border: '1px solid #e2e8f0', zIndex: 999, overflow: 'hidden', animation: 'fadeIn 0.15s ease' }}>
                <div style={{ padding: '16px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc' }}>
                    <span style={{ fontSize: '13px', fontWeight: 500, color: '#0f172a' }}>Notifications</span>
                    {pendingCount > 0 && <span style={{ background: '#dbeafe', color: '#1d4ed8', fontSize: '10px', fontWeight: 500, padding: '2px 8px', borderRadius: '10px' }}>{pendingCount} New</span>}
                </div>
                <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                    {pendingCount > 0 ? (
                        <div onClick={() => { setActiveTab('approvals'); setShowNotif(false); }} style={{ padding: '16px', borderBottom: '1px solid #f1f5f9', cursor: 'pointer', transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                            <div style={{ display: 'flex', gap: '12px' }}>
                                <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#fef3c7', color: '#d97706', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><CheckSquare size={16}/></div>
                                <div>
                                    <div style={{ fontSize: '13px', fontWeight: 500, color: '#0f172a' }}>Pending Approvals</div>
                                    <div style={{ fontSize: '12px', color: '#475569', marginTop: '4px', lineHeight: '1.4' }}>You have {pendingCount} requests waiting for your approval in the queue.</div>
                                    <div style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 500, marginTop: '8px' }}>Just now</div>
                                </div>
                            </div>
                        </div>
                    ) : alerts.length ? null : (
                        <div style={{ padding: '32px', textAlign: 'center', color: '#94a3b8' }}>
                            <Bell size={24} style={{ opacity: 0.3, marginBottom: '8px', margin: '0 auto' }}/>
                            <div style={{ fontSize: '13px', fontWeight: 500 }}>No new notifications</div>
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
