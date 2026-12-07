// Reports: Analytics (charts) and the existing downloadable reports.
import { useState } from 'react';
import { BarChart3, FileText } from 'lucide-react';
import AnalyticsView from './AnalyticsView';
import ReportsTab from './ReportsTab';

export default function ReportsHub() {
    const [view, setView] = useState('analytics');
    return (
        <div className="su">
            <div className="su-head">
                <div className="su-seg" role="tablist" aria-label="Reports">
                    <button type="button" role="tab" aria-selected={view === 'analytics'} className={view === 'analytics' ? 'is-on' : ''} onClick={() => setView('analytics')}><BarChart3 size={15} /> Analytics</button>
                    <button type="button" role="tab" aria-selected={view === 'reports'} className={view === 'reports' ? 'is-on' : ''} onClick={() => setView('reports')}><FileText size={15} /> Reports</button>
                </div>
            </div>
            {view === 'analytics' ? <AnalyticsView /> : <ReportsTab />}
        </div>
    );
}
