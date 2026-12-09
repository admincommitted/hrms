// Tabs of the current module (Employees, Time, Payroll, Performance), shown under the top bar.
import { NAV_ITEMS } from '../shared';
import { TAB_LABEL } from './nav';

export default function ModuleTabs({ module, activeTab, setActiveTab }) {
    return (
        <div className="hm-tabs" role="tablist" aria-label={module.label}>
            {module.tabs.map((t) => (
                <button key={t} type="button" role="tab" aria-selected={activeTab === t}
                    className={`hm-tab${activeTab === t ? ' is-on' : ''}`} onClick={() => setActiveTab(t)}>
                    {NAV_ITEMS.find(n => n.id === t)?.icon}{TAB_LABEL[t]}
                </button>
            ))}
        </div>
    );
}
