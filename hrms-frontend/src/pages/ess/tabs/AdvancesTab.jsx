// "advances" tab of EmployeePortal.
// Split out of EmployeePortal.jsx so no single file grows too large. Behaviour is unchanged.
import { Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { useEmployeePortal } from '../context';

export default function AdvancesTab() {
    const {
        T,
        advanceForm,
        advancesData,
        setAdvanceForm,
    } = useEmployeePortal();

    return (
        (() => {
        const totalApproved = advancesData.filter(a => a.status === 'APPROVED' || a.status === 'Approved').reduce((s, a) => s + (a.amount || 0), 0);
        const amountRecovered = advancesData.filter(a => a.status === 'APPROVED' || a.status === 'Approved').reduce((s, a) => s + (a.recovered_amount || 0), 0);
        const pendingBalance = advancesData.filter(a => a.status === 'APPROVED' || a.status === 'Approved').reduce((s, a) => s + (a.balance_amount || 0), 0);
        const currentEMI = advancesData.filter(a => (a.status === 'APPROVED' || a.status === 'Approved') && (a.balance_amount || 0) > 0).reduce((s, a) => s + (a.monthly_recovery || 0), 0);

        return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
        <div style={T.card}>
        <div style={{ fontSize: '11px', fontWeight: '500', color: '#64748b', textTransform: 'uppercase', marginBottom: '8px' }}>Total Approved</div>
        <div style={{ fontSize: '24px', fontWeight: '500', color: '#0f172a' }}>₹ {Number(totalApproved).toLocaleString('en-IN')}</div>
        </div>
        <div style={T.card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
        <div style={{ fontSize: '11px', fontWeight: '500', color: '#64748b', textTransform: 'uppercase', marginBottom: '8px' }}>Amount Recovered</div>
        <div style={{ fontSize: '24px', fontWeight: '500', color: '#0f172a' }}>₹ {Number(amountRecovered).toLocaleString('en-IN')}</div>
        </div>
        <div style={{ fontSize: '9px', background: '#fce7f3', color: '#db2777', padding: '2px 6px', borderRadius: '4px', fontWeight: '500', cursor: 'pointer' }}>VIEW LOG</div>
        </div>
        </div>
        <div style={{...T.card, background: '#fce7f3', border: '1px solid #fbcfe8'}}>
        <div style={{ fontSize: '11px', fontWeight: '500', color: '#9d174d', textTransform: 'uppercase', marginBottom: '8px' }}>Pending Balance</div>
        <div style={{ fontSize: '24px', fontWeight: '500', color: '#be185d' }}>₹ {Number(pendingBalance).toLocaleString('en-IN')}</div>
        </div>
        <div style={T.card}>
        <div style={{ fontSize: '11px', fontWeight: '500', color: '#64748b', textTransform: 'uppercase', marginBottom: '8px' }}>Monthly EMI</div>
        <div style={{ fontSize: '24px', fontWeight: '500', color: '#0f172a' }}>₹ {Number(currentEMI).toLocaleString('en-IN')}</div>
        </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '20px' }}>
        {/* Request Form */}
        <div style={T.card}>
        <div style={{ fontSize: '12px', fontWeight: '500', color: '#0f172a', textTransform: 'uppercase', marginBottom: '20px' }}>Request New Advance</div>
        <form onSubmit={(e) => { e.preventDefault(); toast.success('Advance request submitted to HR!'); }}>
        <div style={{ marginBottom: '16px' }}>
        <label style={{ display: 'block', fontSize: '10px', fontWeight: '500', color: '#64748b', marginBottom: '6px', textTransform: 'uppercase' }}>Amount Requested (₹)</label>
        <input type="number" required placeholder="E.G. 10000" style={{...T.input, fontSize: '13px'}} value={advanceForm.amount} onChange={e => setAdvanceForm({...advanceForm, amount: e.target.value})} />
        </div>
        <div style={{ marginBottom: '16px' }}>
        <label style={{ display: 'block', fontSize: '10px', fontWeight: '500', color: '#64748b', marginBottom: '6px', textTransform: 'uppercase' }}>Repayment Plan</label>
        <select style={{...T.input, fontSize: '13px'}} value={advanceForm.months} onChange={e => setAdvanceForm({...advanceForm, months: e.target.value})}>
           <option value="1">DEDUCT IN 1 MONTH</option>
           <option value="2">DEDUCT IN 2 MONTHS</option>
           <option value="3">DEDUCT IN 3 MONTHS</option>
           <option value="6">DEDUCT IN 6 MONTHS</option>
        </select>
        </div>
        <div style={{ marginBottom: '20px' }}>
        <label style={{ display: 'block', fontSize: '10px', fontWeight: '500', color: '#64748b', marginBottom: '6px', textTransform: 'uppercase' }}>Reason</label>
        <textarea required placeholder="MEDICAL, FESTIVAL, ETC." rows="3" style={{...T.input, fontSize: '13px', resize: 'none'}} value={advanceForm.reason} onChange={e => setAdvanceForm({...advanceForm, reason: e.target.value})}></textarea>
        </div>
        <button type="submit" style={{ ...T.btnPrimary, background: '#db2777', width: '100%', justifyContent: 'center', padding: '10px' }}>SUBMIT REQUEST</button>
        </form>
        </div>

        {/* History Table */}
        <div style={{ ...T.card, display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div style={{ fontSize: '12px', fontWeight: '500', color: '#0f172a', textTransform: 'uppercase' }}>Advance History</div>
        <div style={{ position: 'relative' }}>
        <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
        <input type="text" placeholder="Search..." style={{...T.input, paddingLeft: '32px', width: '200px', marginBottom: 0, fontSize: '12px'}} />
        </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
           <tr>
               <th style={{ ...T.th, paddingLeft: 0 }}>APPLIED ON</th>
               <th style={T.th}>AMOUNT</th>
               <th style={T.th}>REASON & BACKUP</th>
               <th style={T.th}>STATUS</th>
           </tr>
        </thead>
        <tbody>
           {advancesData.length > 0 ? advancesData.map((adv, i) => {
               const statColor = adv.status === 'APPROVED' ? '#166534' : adv.status === 'PENDING' ? '#92400e' : '#991b1b';
               const statBg = adv.status === 'APPROVED' ? '#dcfce7' : adv.status === 'PENDING' ? '#fef3c7' : '#fee2e2';
               const dateStr = new Date(adv.advance_date || adv.created_at).toLocaleDateString('en-IN', {day:'2-digit', month:'short', year:'numeric'}).toUpperCase();

               return (
                   <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                       <td style={{ ...T.td, paddingLeft: 0, color: '#64748b', fontSize: '12px' }}>{dateStr}</td>
                       <td style={{ ...T.td, fontWeight: '500', color: '#0f172a' }}>₹ {Number(adv.amount).toLocaleString('en-IN')}</td>
                       <td style={{ ...T.td, color: '#64748b', fontSize: '12px' }}>{adv.reason?.toUpperCase()}</td>
                       <td style={T.td}>
                           <div style={{ display: 'inline-flex', flexDirection: 'column', gap: '4px' }}>
                               <span style={{ padding: '2px 8px', borderRadius: '12px', fontSize: '10px', fontWeight: 500, background: statBg, color: statColor, alignSelf: 'flex-start' }}>{adv.status?.toUpperCase() || 'PENDING'}</span>
                               {adv.status === 'APPROVED' && <span style={{ fontSize: '9px', color: '#64748b', fontWeight: '500' }}>BY {adv.approved_by_name?.toUpperCase() || 'HR ADMIN'}</span>}
                           </div>
                       </td>
                   </tr>
               );
           }) : (
               <tr><td colSpan="4" style={{ textAlign: 'center', padding: '32px', color: '#64748b', fontSize: '13px' }}>No advance requests found.</td></tr>
           )}
        </tbody>
        </table>
        </div>
        </div>
        </div>
        </div>
        );
        })()
    );
}
