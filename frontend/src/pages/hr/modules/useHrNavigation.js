// Which tab of the HR portal is open, the last tab opened in each module and the open Settings section.
import { useEffect, useState } from 'react';
import { moduleOf } from './nav';

export function useHrNavigation() {
    const [activeTab, setActiveTab] = useState('dashboard');
    // Last tab opened inside each module, so the rail icon brings you back to it
    const [lastTab, setLastTab] = useState({});
    useEffect(() => { const m = moduleOf(activeTab); if (m && m.tabs.length > 1) setLastTab((x) => (x[m.key] === activeTab ? x : { ...x, [m.key]: activeTab })); }, [activeTab]);
    const [settingsSection, setSettingsSection] = useState(null);
    const [settingsOpen, setSettingsOpen] = useState(false);
    return { activeTab, setActiveTab, lastTab, settingsSection, setSettingsSection, settingsOpen, setSettingsOpen };
}
