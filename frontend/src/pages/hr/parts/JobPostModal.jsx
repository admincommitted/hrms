// JobPostModal of HRModule (shown while "showJobPostModal" is set).
// Split out of HRModule.jsx so no single file grows too large. Behaviour is unchanged.
import { X } from 'lucide-react';
import toast from 'react-hot-toast';
import { T } from '../shared';
import { useHRModule } from '../context';

export default function JobPostModal() {
    const {
        setShowJobPostModal,
    } = useHRModule();

    return (
        <div className="tw:fixed tw:top-0 tw:left-0 tw:right-0 tw:bottom-0 tw:bg-[rgba(15,23,42,0.6)] tw:[backdrop-filter:blur(4px)] tw:z-[9999] tw:flex tw:items-center tw:justify-center tw:[animation:fadeIn_0.2s_ease]">
            <div className="tw:bg-[#fff] tw:rounded-[16px] tw:w-[500px] tw:max-w-[90%] tw:[box-shadow:0_25px_50px_-12px_rgba(0,0,0,0.25)] tw:overflow-hidden">
                <div className="tw:py-[20px] tw:px-[24px] tw:[border-bottom:1px_solid_#e2e8f0] tw:flex tw:justify-between tw:items-center">
                    <h3 className="tw:m-0 tw:text-[18px] tw:font-medium tw:text-[#0f172a]">Create Job Post</h3>
                    <button onClick={() => setShowJobPostModal(false)} className="tw:[background:none] tw:[border:none] tw:cursor-pointer tw:text-[#64748b]"><X size={20}/></button>
                </div>
                <div className="tw:p-[24px] tw:flex tw:flex-col tw:gap-[16px]">
                    <div>
                        <label className="tw:block">Job Title</label>
                        <input type="text" placeholder="e.g. Senior Frontend Developer" className="tw:w-full tw:py-[10px] tw:px-[14px] tw:rounded-[8px] tw:text-[14px] tw:[outline:none]" style={{ border: '1px solid #cbd5e1' }} />
                    </div>
                    <div className="tw:grid tw:grid-cols-[1fr_1fr] tw:gap-[16px]">
                        <div>
                            <label className="tw:block">Department</label>
                            <select className="tw:w-full tw:py-[10px] tw:px-[14px] tw:rounded-[8px] tw:text-[14px] tw:[outline:none]" style={{ border: '1px solid #cbd5e1' }}>
                                <option>Engineering</option><option>Sales</option><option>HR</option>
                            </select>
                        </div>
                        <div>
                            <label className="tw:block">Location</label>
                            <select className="tw:w-full tw:py-[10px] tw:px-[14px] tw:rounded-[8px] tw:text-[14px] tw:[outline:none]" style={{ border: '1px solid #cbd5e1' }}>
                                <option>Remote</option><option>Mumbai</option><option>Delhi</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className="tw:block">Job Description</label>
                        <textarea rows="4" placeholder="Brief description of the role..." className="tw:w-full tw:py-[10px] tw:px-[14px] tw:rounded-[8px] tw:text-[14px] tw:[outline:none]" style={{ border: '1px solid #cbd5e1' }}></textarea>
                    </div>
                </div>
                <div className="tw:py-[16px] tw:px-[24px] tw:bg-[#f8fafc] tw:[border-top:1px_solid_#e2e8f0] tw:flex tw:justify-end tw:gap-[12px]">
                    <button onClick={() => setShowJobPostModal(false)} className="tw:py-[8px] tw:px-[16px] tw:bg-[#fff] tw:[border:1px_solid_#cbd5e1] tw:rounded-[8px] tw:font-medium tw:text-[#475569] tw:cursor-pointer">Cancel</button>
                    <button onClick={() => { setShowJobPostModal(false); toast.success('Job Post Published!'); }} className="tw:py-[8px] tw:px-[24px] tw:bg-[#2563eb] tw:[border:none] tw:rounded-[8px] tw:font-medium tw:text-[#fff] tw:cursor-pointer">Publish Job</button>
                </div>
            </div>
        </div>
    );
}
