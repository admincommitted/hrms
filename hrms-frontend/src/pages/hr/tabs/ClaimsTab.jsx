// "claims" tab of HRModule.
// Split out of HRModule.jsx so no single file grows too large. Behaviour is unchanged.
import { Banknote, Check, Paperclip, Receipt, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { Card, T } from '../shared';
import { useHRModule } from '../context';

export default function ClaimsTab() {
    const {
        claimsData,
        handleClaimAction,
        loansData,
    } = useHRModule();

    return (
        <div style={{ display: 'flex', gap: '20px', animation: 'fadeIn 0.3s ease' }}>

            {/* Left: Pending Claims */}
            <Card style={{ flex: 1, padding: 0, overflow: 'hidden', alignSelf: 'flex-start' }}>
                <div style={{ padding: '16px 24px', borderBottom: `1px solid ${T.borderLight}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 500, color: T.text, display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Receipt size={18} color={T.primary}/> Pending Claims
                        </h2>
                        <div style={{ fontSize: '12px', color: T.textLight, marginTop: '4px' }}>Reimbursements awaiting HR approval</div>
                    </div>
                </div>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ background: '#f8fafc', borderBottom: `1px solid ${T.border}` }}>
                            <th style={{ padding: '12px 24px', fontSize: '11px', color: T.textLight, fontWeight: 500, textTransform: 'uppercase' }}>Employee</th>
                            <th style={{ padding: '12px 24px', fontSize: '11px', color: T.textLight, fontWeight: 500, textTransform: 'uppercase' }}>Claim Type</th>
                            <th style={{ padding: '12px 24px', fontSize: '11px', color: T.textLight, fontWeight: 500, textTransform: 'uppercase', textAlign: 'right' }}>Amount</th>
                            <th style={{ padding: '12px 24px', fontSize: '11px', color: T.textLight, fontWeight: 500, textTransform: 'uppercase', textAlign: 'center' }}>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {claimsData.map((row, i) => (
                            <tr key={i} style={{ borderBottom: `1px solid ${T.borderLight}` }}>
                                <td style={{ padding: '16px 24px', fontWeight: 500, color: T.text, fontSize: '13px' }}>{row.emp_name}</td>
        <td style={{ padding: '16px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <span style={{ fontSize: '13px', color: T.textMid }}>{row.claim_type}</span>
        <Paperclip size={12} color={T.textLight} style={{ cursor: 'pointer' }}/>
        </div>
        </td>
        <td align="right" style={{ padding: '16px 24px', fontWeight: 500, color: T.text }}>₹{Number(row.amount).toLocaleString('en-IN')}</td>
        <td align="center" style={{ padding: '16px 24px' }}>
        {row.status === 'Pending' ? (
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
        <button onClick={() => handleClaimAction(row.claim_id, 'Approved')} style={{ background: '#dcfce7', color: '#166534', border: 'none', width: '28px', height: '28px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }} title="Approve"><Check size={14}/></button>
        <button onClick={() => handleClaimAction(row.claim_id, 'Rejected')} style={{ background: '#fee2e2', color: '#991b1b', border: 'none', width: '28px', height: '28px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }} title="Reject"><X size={14}/></button>
        </div>
        ) : (
        <span style={{ fontSize: '11px', fontWeight: 500, padding: '4px 8px', borderRadius: '12px', background: row.status === 'Approved' ? '#dcfce7' : '#fee2e2', color: row.status === 'Approved' ? '#166534' : '#991b1b' }}>
        {row.status}
        </span>
        )}
        </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </Card>

            {/* Right: Active Loans */}
            <Card style={{ flex: 1, padding: 0, overflow: 'hidden', alignSelf: 'flex-start' }}>
                <div style={{ padding: '16px 24px', borderBottom: `1px solid ${T.borderLight}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 500, color: T.text, display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Banknote size={18} color={T.primary}/> Active Loans
                        </h2>
                        <div style={{ fontSize: '12px', color: T.textLight, marginTop: '4px' }}>Deducted via Payroll EMIs</div>
                    </div>
                    <button onClick={() => toast("Opening Loan Form...")} style={{ padding: '6px 12px', background: '#f8fafc', border: `1px solid ${T.border}`, borderRadius: '6px', fontSize: '12px', fontWeight: 500, cursor: 'pointer' }}>+ Grant Loan</button>
                </div>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ background: '#f8fafc', borderBottom: `1px solid ${T.border}` }}>
                            <th style={{ padding: '12px 24px', fontSize: '11px', color: T.textLight, fontWeight: 500, textTransform: 'uppercase' }}>Employee</th>
                            <th style={{ padding: '12px 24px', fontSize: '11px', color: T.textLight, fontWeight: 500, textTransform: 'uppercase', textAlign: 'right' }}>Total</th>
                            <th style={{ padding: '12px 24px', fontSize: '11px', color: T.textLight, fontWeight: 500, textTransform: 'uppercase', textAlign: 'right' }}>EMI</th>
                            <th style={{ padding: '12px 24px', fontSize: '11px', color: T.textLight, fontWeight: 500, textTransform: 'uppercase', textAlign: 'right' }}>Balance</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loansData.map((row, i) => (
                            <tr key={i} style={{ borderBottom: `1px solid ${T.borderLight}` }}>
                                <td style={{ padding: '16px 24px', fontWeight: 500, color: T.text, fontSize: '13px' }}>{row.emp}</td>
                                <td align="right" style={{ padding: '16px 24px', color: T.textMid, fontSize: '13px' }}>{row.total}</td>
                                <td align="right" style={{ padding: '16px 24px', color: T.danger, fontWeight: 500, fontSize: '13px' }}>{row.emi}</td>
                                <td align="right" style={{ padding: '16px 24px', fontWeight: 500, color: T.text, fontSize: '13px' }}>{row.bal}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </Card>
        </div>
    );
}
