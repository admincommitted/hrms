// Approvals tab: filters, selection, the remark dialog that confirms an approve / reject, and the action history.
import { useState } from 'react';
import toast from 'react-hot-toast';
import { leaveApi } from '../../../services/hrms.service';

export function useLeaveApprovals(leaves, setLeaves) {
    // Approvals feature states
    const [leaveSearch, setLeaveSearch] = useState('');
    const [leaveStatusFilter, setLeaveStatusFilter] = useState('All');
    const [leaveTypeFilter, setLeaveTypeFilter] = useState('All');
    const [selectedLeaves, setSelectedLeaves] = useState([]);
    // Remark modal state
    const [remarkModal, setRemarkModal] = useState(null);
    const [remarkText, setRemarkText] = useState('');
    const [actionLogs, setActionLogs] = useState([]);
    const [showActionHistory, setShowActionHistory] = useState(false);

    const filteredLeaves = leaves.filter(l => {
        const q = leaveSearch.toLowerCase();
        const matchSearch = !q || (l.emp && l.emp.toLowerCase().includes(q));
        const matchStatus = leaveStatusFilter === 'All' || l.status === leaveStatusFilter;
        const matchType   = leaveTypeFilter   === 'All' || l.type  === leaveTypeFilter;
        return matchSearch && matchStatus && matchType;
    });

    const handleLeaveAction = (idOrIds, action) => {
        const ids = Array.isArray(idOrIds) ? idOrIds : [idOrIds];
        setRemarkModal({ ids, action });
        setRemarkText('');
    };

    const confirmLeaveAction = () => {
        if (!remarkModal) return;
        const { ids, action } = remarkModal;

        const now = new Date();
        const timeString = now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) + ', ' + now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });

        const apiFn = (id) =>
            action === 'Approved'
                ? leaveApi.approve(id)
                : leaveApi.reject(id, { reason: remarkText });

        Promise.allSettled(ids.map(id => apiFn(id))).then(results => {
            const succeeded = ids.filter((_, i) => results[i].status === 'fulfilled');
            const failed = ids.filter((_, i) => results[i].status === 'rejected');

            if (succeeded.length > 0) {
                let newLogs = [];
                setLeaves(prev => prev.map(l => {
                    if (succeeded.includes(l.id)) {
                        newLogs.push({
                            id: `log-${l.id}-${Date.now()}`,
                            emp: l.emp,
                            action: action,
                            type: l.type,
                            date: timeString,
                            avatar: l.avatar,
                            remark: remarkText
                        });
                        return { ...l, status: action, processedAt: timeString, processedBy: 'Admin (You)', remark: remarkText };
                    }
                    return l;
                }));
                if (newLogs.length > 0) {
                    setActionLogs(prev => [...newLogs.reverse(), ...prev]);
                }
                toast.success(`${succeeded.length} request(s) ${action === 'Approved' ? 'approved' : 'rejected'}`);
            }

            if (failed.length > 0) {
                toast.error(`${failed.length} request(s) failed. Please try again.`);
            }

            setRemarkModal(null);
            setSelectedLeaves([]);
        });
    };

    return {
        leaveSearch, setLeaveSearch, leaveStatusFilter, setLeaveStatusFilter, leaveTypeFilter, setLeaveTypeFilter,
        selectedLeaves, setSelectedLeaves, remarkModal, setRemarkModal, remarkText, setRemarkText,
        actionLogs, showActionHistory, setShowActionHistory, filteredLeaves, handleLeaveAction, confirmLeaveAction,
    };
}
