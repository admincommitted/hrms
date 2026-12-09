// The figures of the 360° view (CTC, leave left, loans, assets), read when the view is opened.
import { useEffect, useState } from 'react';

export default function useOverview360(showOverview, empId) {
    const [overview360, setOverview360] = useState(null);
    const [overview360Loading, setOverview360Loading] = useState(false);

    useEffect(() => {
        if (!showOverview || !empId) return;
        setOverview360Loading(true);
        const token = localStorage.getItem('token');
        const h = { Authorization: 'Bearer ' + token };
        Promise.allSettled([
            fetch(`/api/employees/${empId}/salary-structure`, { headers: h }).then(r => r.json()),
            fetch(`/api/employees/${empId}/leave-balance`, { headers: h }).then(r => r.json()),
            fetch(`/api/employees/${empId}/loans`, { headers: h }).then(r => r.json()),
            fetch(`/api/employees/${empId}/assets`, { headers: h }).then(r => r.json()),
        ]).then(([salRes, lbRes, loanRes, assetRes]) => {
            const sal = salRes.status === 'fulfilled' && salRes.value.success ? salRes.value.data : null;
            const leaveBal = lbRes.status === 'fulfilled' && lbRes.value.success ? lbRes.value.data : [];
            const loans = loanRes.status === 'fulfilled' && loanRes.value.success ? loanRes.value.data : [];
            const assets = assetRes.status === 'fulfilled' && assetRes.value.success ? assetRes.value.data : [];
            
            // Calculate total leave balance
            const totalLeave = leaveBal.reduce((sum, lb) => sum + (lb.closing_bal || 0), 0);
            const maxLeave = leaveBal.reduce((sum, lb) => sum + (lb.max_annual_days || lb.credited || 21), 0) || 42;
            
            // Get pending loans
            const activeLoans = loans.filter(l => l.status === 'Approved' && l.balance_amount > 0);
            const totalPendingLoan = activeLoans.reduce((sum, l) => sum + (l.balance_amount || 0), 0);
            const totalEMI = activeLoans.reduce((sum, l) => sum + (l.monthly_recovery || 0), 0);
            
            setOverview360({
                ctcAnnual: sal?.ctc_annual || 0,
                totalLeave,
                maxLeave,
                activeLoans,
                totalPendingLoan,
                totalEMI,
                assets,
            });
        }).finally(() => setOverview360Loading(false));
    }, [showOverview, empId]);

    return { overview360, overview360Loading };
}
