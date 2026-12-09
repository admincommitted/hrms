// GeoModal of PayrollSettings (shown while "isGeoModalOpen" is set).
// Split out of PayrollSettings.jsx so no single file grows too large. Behaviour is unchanged.
import { MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import { usePayrollSettings } from '../context';
import SlideOver from './SlideOver';
import { FIELD_INPUT } from './styles';

export default function GeoModal() {
    const {
        geoEditingItem,
        setIsGeoModalOpen,
    } = usePayrollSettings();

    return (
        <SlideOver width="tw:w-[450px]" title={geoEditingItem ? 'Edit Geo-Fence Location' : 'Add Geo-Fence Location'} onClose={() => setIsGeoModalOpen(false)}
            footer={<>
                <button onClick={() => setIsGeoModalOpen(false)} className="tw:py-[10px] tw:px-[20px] tw:[border:1px_solid_#cbd5e1] tw:rounded-[8px] tw:bg-white tw:text-[#475569] tw:text-[13px] tw:font-medium tw:cursor-pointer">Cancel</button>
                <button onClick={() => { setIsGeoModalOpen(false); toast.success('Geo-Fence Location Saved!'); }} className="tw:py-[10px] tw:px-[24px] tw:[border:none] tw:rounded-[8px] tw:bg-[#ef4444] tw:text-white tw:text-[13px] tw:font-medium tw:cursor-pointer">{geoEditingItem ? 'Update Location' : 'Save Location'}</button>
            </>}>
            <div>
                <label className="tw:block">Location Name</label>
                <input type="text" defaultValue={geoEditingItem ? geoEditingItem.name : ''} placeholder="e.g. Corporate Head Office" className={FIELD_INPUT} />
            </div>

            <div className="tw:flex tw:gap-[16px]">
                <div className="tw:flex-1">
                    <label className="tw:block">Latitude</label>
                    <input type="text" defaultValue={geoEditingItem ? geoEditingItem.lat : ''} placeholder="e.g. 19.0760" className={FIELD_INPUT} />
                </div>
                <div className="tw:flex-1">
                    <label className="tw:block">Longitude</label>
                    <input type="text" defaultValue={geoEditingItem ? geoEditingItem.lng : ''} placeholder="e.g. 72.8777" className={FIELD_INPUT} />
                </div>
            </div>
            <button className="tw:flex tw:py-[8px] tw:px-[12px] tw:[border:1px_dashed_#bfdbfe] tw:rounded-[8px] tw:bg-[#eff6ff] tw:text-[#2563eb] tw:text-[12px] tw:font-medium tw:cursor-pointer tw:items-center tw:justify-center tw:gap-[8px]">
                <MapPin size={16} /> Fetch Current Location
            </button>

            <div>
                <label className="tw:block">Allowed Radius (in Meters)</label>
                <input type="number" defaultValue={geoEditingItem ? geoEditingItem.radius : '50'} className={FIELD_INPUT} />
                <div className="tw:mt-[6px] tw:text-[#94a3b8] tw:text-[12px]">Employees must be within this radius to punch their attendance from the mobile app.</div>
            </div>
        </SlideOver>
    );
}
