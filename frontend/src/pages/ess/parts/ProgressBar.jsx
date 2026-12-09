// A leave balance line: name, used / total and a thin bar in the leave's colour.
export default function ProgressBar({ label, used, total, color }) {
    return (
        <div className="tw:mb-[12px]">
            <div className="tw:mb-[6px] tw:flex tw:justify-between tw:text-[12px] tw:font-medium">
                <span className="tw:text-[#334155]">{label}</span>
                <span className="tw:text-[#64748b] tw:text-[11px]">{used} / {total}</span>
            </div>
            <div className="tw:w-full tw:h-[4px] tw:bg-[#f1f5f9] tw:rounded-[2px] tw:overflow-hidden">
                <div className="tw:h-full tw:rounded-[2px]" style={{ width: `${(used/total)*100}%`, background: color }}></div>
            </div>
        </div>
    );
}
