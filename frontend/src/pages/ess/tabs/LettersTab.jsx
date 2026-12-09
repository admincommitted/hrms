// "letters" tab of EmployeePortal.
// Split out of EmployeePortal.jsx so no single file grows too large. Behaviour is unchanged.
import { Download, FileText, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { useEmployeePortal } from '../context';

export default function LettersTab() {
    const {
        letterFilter,
        letterSearch,
        myLetters,
        setLetterFilter,
        setLetterSearch,
    } = useEmployeePortal();

    return (
        <div className="tw:flex tw:flex-col tw:gap-[20px]">
            <div className="tw:p-[16px] tw:bg-white tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:border tw:border-solid tw:border-[#e2e8f0]">
                <div className="tw:mb-[20px] tw:flex tw:justify-between tw:items-center">
                    <h3 className="tw:m-0 tw:text-[13px] tw:font-medium tw:text-[#1e293b] tw:tracking-[0.5px]">Official Letters & Documents</h3>
                    <div className="tw:flex tw:gap-[12px] tw:items-center">
                        <div className="tw:relative">
                            <Search size={14} className="tw:absolute tw:left-[10px] tw:top-[50%] tw:[transform:translateY(-50%)] tw:text-[#94a3b8]" />
                            <input 
                                type="text" 
                                placeholder="Search letters..." 
                                value={letterSearch}
                                onChange={e => setLetterSearch(e.target.value)}
 className="tw:mb-0 tw:py-[8px] tw:pr-[12px] tw:pl-[32px] tw:rounded-[4px] tw:text-[12px] tw:text-[#334155] tw:box-border tw:[outline:none] tw:w-[200px] tw:border tw:border-solid tw:border-[#cbd5e1] tw:focus:[border-color:var(--primary-color-start,#3b82f6)]" 
                            />
                        </div>
                        <select 
 className="tw:py-[6px] tw:pr-[24px] tw:pl-[12px] tw:text-[12px] tw:font-medium tw:bg-white tw:rounded-[6px] tw:cursor-pointer tw:text-[#0f172a] tw:[appearance:auto] tw:border tw:border-solid tw:border-[#e2e8f0] tw:focus:[border-color:var(--primary-color-start,#3b82f6)]"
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

                <div className="tw:overflow-x-auto">
                    <table className="tw:w-full tw:[border-collapse:collapse] tw:min-w-[700px]">
                        <thead>
                            <tr>
                                <th className="tw:text-left tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">Document Title</th>
                                <th className="tw:text-left tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">Category</th>
                                <th className="tw:text-left tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">Issue Date</th>
                                <th className="tw:text-left tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">Status</th>
                                <th className="tw:bg-[#f8fafc] tw:text-center tw:[border-bottom:1px_solid_#e2e8f0]">Action</th>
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

                                if (filteredLetters.length === 0) return <tr><td colSpan="5" className="tw:text-center tw:text-[#64748b]">No letters found.</td></tr>;

                                return filteredLetters.map((letter, i) => (
                                    <tr key={i} className="tw:[transition:background_0.2s] tw:hover:bg-[#f8fafc]">
                                        <td className="tw:font-medium tw:text-[#0f172a] tw:[border-bottom:1px_solid_#f1f5f9]">
                                            <div className="tw:flex tw:items-center tw:gap-[8px]">
                                                <div className="tw:p-[4px] tw:rounded-[4px] tw:flex" style={{ background: letter.bg, color: letter.color }}>
                                                    <FileText size={14} />
                                                </div>
                                                {letter.title}
                                            </div>
                                        </td>
                                        <td className="tw:text-[#334155] tw:[border-bottom:1px_solid_#f1f5f9]">{letter.type}</td>
                                        <td className="tw:text-[#334155] tw:[border-bottom:1px_solid_#f1f5f9]">{letter.date}</td>
                                        <td className="tw:text-[#334155] tw:[border-bottom:1px_solid_#f1f5f9]">
                                            {letter.status === 'New' ? (
                                                <span className="tw:py-[2px] tw:px-[8px] tw:text-[10px] tw:bg-[#ef4444] tw:text-white tw:rounded-[12px] tw:font-medium">NEW</span>
                                            ) : (
                                                <span className="tw:text-[11px] tw:text-[#64748b] tw:font-medium">Viewed</span>
                                            )}
                                        </td>
                                        <td className="tw:text-[#334155] tw:text-center tw:[border-bottom:1px_solid_#f1f5f9]">
                                            <div className="tw:flex tw:gap-[8px] tw:justify-center">
                                                <button className="tw:py-[4px] tw:px-[10px] tw:bg-white tw:text-[#db2777] tw:rounded-[4px] tw:text-[11px] tw:font-medium tw:cursor-pointer tw:flex tw:items-center tw:gap-[4px] tw:border tw:border-solid tw:border-[#db2777]" onClick={() => toast.success('Letter opened in a new window.')}>
                                                    <FileText size={12} /> View
                                                </button>
                                                <button className="tw:py-[4px] tw:px-[10px] tw:bg-[#db2777] tw:text-white tw:rounded-[4px] tw:text-[11px] tw:font-medium tw:cursor-pointer tw:flex tw:items-center tw:gap-[4px] tw:[border:none]" onClick={() => toast.success('Downloading letter...')}>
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
