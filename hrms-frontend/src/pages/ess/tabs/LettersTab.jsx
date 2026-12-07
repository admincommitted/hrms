// "letters" tab of EmployeePortal.
// Split out of EmployeePortal.jsx so no single file grows too large. Behaviour is unchanged.
import { Download, FileText, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { useEmployeePortal } from '../context';

export default function LettersTab() {
    const {
        T,
        letterFilter,
        letterSearch,
        myLetters,
        setLetterFilter,
        setLetterSearch,
    } = useEmployeePortal();

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={T.card}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h3 style={{...T.header, margin: 0}}>Official Letters & Documents</h3>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                        <div style={{ position: 'relative' }}>
                            <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                            <input 
                                type="text" 
                                placeholder="Search letters..." 
                                value={letterSearch}
                                onChange={e => setLetterSearch(e.target.value)}
                                style={{...T.input, paddingLeft: '32px', width: '200px', marginBottom: 0}} 
                            />
                        </div>
                        <select 
                            style={{ padding: '6px 24px 6px 12px', fontSize: '12px', fontWeight: '500', background: '#fff', border: `1px solid ${T.border}`, borderRadius: '6px', cursor: 'pointer', color: '#0f172a', appearance: 'auto' }}
                            value={letterFilter}
                            onChange={(e) => setLetterFilter(e.target.value)}
                        >
                            <option value="All">All Categories</option>
                            <option value="Increment">Increment</option>
                            <option value="Promotion">Promotion</option>
                            <option value="Confirmation">Confirmation</option>
                            <option value="Onboarding">Onboarding</option>
                            <option value="Disciplinary">Disciplinary</option>
                        </select>
                    </div>
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '700px' }}>
                        <thead>
                            <tr>
                                <th style={T.th}>Document Title</th>
                                <th style={T.th}>Category</th>
                                <th style={T.th}>Issue Date</th>
                                <th style={T.th}>Status</th>
                                <th style={{...T.th, textAlign: 'center'}}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {(() => {
                                const allLetters = myLetters;

                                const filteredLetters = allLetters.filter(l => {
                                    const matchesSearch = String(l.title || '').toLowerCase().includes(letterSearch.toLowerCase());
                                    const matchesFilter = letterFilter === 'All' || l.type === letterFilter;
                                    return matchesSearch && matchesFilter;
                                });

                                if (filteredLetters.length === 0) return <tr><td colSpan="5" style={{ textAlign: 'center', padding: '32px', color: '#64748b', fontSize: '13px' }}>No letters found.</td></tr>;

                                return filteredLetters.map((letter, i) => (
                                    <tr key={i} style={{ transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                        <td style={{...T.td, fontWeight: '500', color: '#0f172a'}}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <div style={{ padding: '4px', borderRadius: '4px', background: letter.bg, color: letter.color, display: 'flex' }}>
                                                    <FileText size={14} />
                                                </div>
                                                {letter.title}
                                            </div>
                                        </td>
                                        <td style={T.td}>{letter.type}</td>
                                        <td style={T.td}>{letter.date}</td>
                                        <td style={T.td}>
                                            {letter.status === 'New' ? (
                                                <span style={{ fontSize: '10px', background: '#ef4444', color: '#fff', padding: '2px 8px', borderRadius: '12px', fontWeight: 500 }}>NEW</span>
                                            ) : (
                                                <span style={{ fontSize: '11px', color: '#64748b', fontWeight: '500' }}>Viewed</span>
                                            )}
                                        </td>
                                        <td style={{...T.td, textAlign: 'center'}}>
                                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                                                <button style={{ padding: '4px 10px', background: '#fff', color: T.primary, border: `1px solid ${T.primary}`, borderRadius: '4px', fontSize: '11px', fontWeight: '500', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }} onClick={() => toast.success('Letter opened in a new window.')}>
                                                    <FileText size={12} /> View
                                                </button>
                                                <button style={{ padding: '4px 10px', background: T.primary, color: '#fff', border: 'none', borderRadius: '4px', fontSize: '11px', fontWeight: '500', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }} onClick={() => toast.success('Downloading letter...')}>
                                                    <Download size={12} /> Download
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ));
                            })()}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
