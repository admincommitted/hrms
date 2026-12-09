// Profile photo of an employee: crop to a square, shrink to 256 px, upload; or remove it.
import { useState } from 'react';
import toast from 'react-hot-toast';
import { setPhotoFor } from '../hr/photos';

export default function useProfilePhoto(employee, empName) {
    const [photo, setPhoto] = useState(employee?.profile_pic || employee?.photo || employee?.photo_url || null);
    const [photoBusy, setPhotoBusy] = useState(false);
    const photoHeaders = () => ({ 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token') || ''}` });

    const uploadPhoto = async (file) => {
        if (!employee?.emp_id) { toast.error('Save the employee first, then add a photo.'); return; }
        if (!/^image\/(jpeg|png|webp)$/.test(file.type)) { toast.error('Choose a JPG, PNG or WebP image.'); return; }
        if (file.size > 10 * 1024 * 1024) { toast.error('That image is larger than 10 MB.'); return; }
        setPhotoBusy(true);
        try {
            const url = URL.createObjectURL(file);
            const img = await new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = url; });
            const side = Math.min(img.naturalWidth, img.naturalHeight);
            const c = document.createElement('canvas');
            c.width = c.height = 256;
            const g = c.getContext('2d');
            g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256);
            g.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, 256, 256);
            URL.revokeObjectURL(url);
            const res = await fetch(`/api/employees/${employee.emp_id}/photo`, {
                method: 'PUT', headers: photoHeaders(), body: JSON.stringify({ image: c.toDataURL('image/jpeg', 0.86) }),
            });
            const j = await res.json().catch(() => ({}));
            if (!res.ok || !j.success) throw new Error(j.message || 'Could not save the photo.');
            setPhoto(j.data.profile_pic);
            setPhotoFor({ empId: employee.emp_id, code: employee.emp_code, name: empName }, j.data.profile_pic);
            toast.success('Photo updated');
        } catch (err) {
            toast.error(err?.message && err.message !== '[object Event]' ? err.message : 'Could not read that image.');
        } finally {
            setPhotoBusy(false);
        }
    };

    const removePhoto = async () => {
        if (!employee?.emp_id || !window.confirm('Remove this photo?')) return;
        setPhotoBusy(true);
        try {
            const res = await fetch(`/api/employees/${employee.emp_id}/photo`, { method: 'DELETE', headers: photoHeaders() });
            const j = await res.json().catch(() => ({}));
            if (!res.ok || !j.success) throw new Error(j.message || 'Could not remove the photo.');
            setPhoto(null);
            setPhotoFor({ empId: employee.emp_id, code: employee.emp_code, name: empName }, null);
            toast.success('Photo removed');
        } catch (err) {
            toast.error(err.message);
        } finally {
            setPhotoBusy(false);
        }
    };

    return { photo, setPhoto, photoBusy, uploadPhoto, removePhoto };
}
