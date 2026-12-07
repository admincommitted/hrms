// "compliance" tab of HRModule.
// Split out of HRModule.jsx so no single file grows too large. Behaviour is unchanged.
import { CalendarClock, Landmark, PlayCircle } from 'lucide-react';
import { Card, T } from '../shared';
import { useHRModule } from '../context';

export default function ComplianceTab() {
    const {
        encashData,
        setLeaveProcessModal,
        setTaxRecalcModal,
        tdsData,
    } = useHRModule();

    return (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', animation: 'fadeIn 0.3s ease' }}>
            {/* Tax Engine & TDS */}
            <Card style={{ padding: 0, overflow: 'hidden', alignSelf: 'flex-start' }}>
                <div style={{ padding: '16px 24px', borderBottom: `1px solid ${T.borderLight}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 500, color: T.text, display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Landmark size={18} color={T.primary}/> Tax Engine (TDS)
                        </h2>
                        <div style={{ fontSize: '12px', color: T.textLight, marginTop: '4px' }}>FY 2026-27 Computed Tax Liability</div>
                    </div>
                    <button onClick={() => setTaxRecalcModal(true)} style={{ padding: '6px 12px', background: T.primary, color: '#fff', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 500, cursor: 'pointer' }}>Recalculate All</button>
                </div>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ background: '#f8fafc', borderBottom: `1px solid ${T.border}` }}>
                            <th style={{ padding: '12px 24px', fontSize: '11px', color: T.textLight, fontWeight: 500, textTransform: 'uppercase' }}>Employee</th>
                            <th style={{ padding: '12px 24px', fontSize: '11px', color: T.textLight, fontWeight: 500, textTransform: 'uppercase', textAlign: 'right' }}>Proj. Income</th>
                            <th style={{ padding: '12px 24px', fontSize: '11px', color: T.textLight, fontWeight: 500, textTransform: 'uppercase', textAlign: 'right' }}>Total Tax</th>
                            <th style={{ padding: '12px 24px', fontSize: '11px', color: T.textLight, fontWeight: 500, textTransform: 'uppercase', textAlign: 'right' }}>Monthly TDS</th>
                        </tr>
                    </thead>
                    <tbody>
                        {tdsData.map((row, i) => (
                            <tr key={i} style={{ borderBottom: `1px solid ${T.borderLight}` }}>
                                <td style={{ padding: '16px 24px', fontWeight: 500, color: T.text, fontSize: '13px' }}>{row.employee_name} <br/><span style={{fontSize: '11px', color: T.textLight, fontWeight: 500}}>{row.emp_code}</span></td>
                                <td align="right" style={{ padding: '16px 24px', color: T.textMid, fontSize: '13px' }}>₹ {Number(row.proj_income).toLocaleString()}</td>
                                <td align="right" style={{ padding: '16px 24px', color: T.danger, fontWeight: 500, fontSize: '13px' }}>{row.total_tax > 0 ? `₹ ${Number(row.total_tax).toLocaleString()}` : 'Nil'}</td>
                                <td align="right" style={{ padding: '16px 24px', fontWeight: 500, color: T.text, fontSize: '13px' }}>{row.monthly_tds > 0 ? `₹ ${Number(row.monthly_tds).toLocaleString()}` : 'Nil'}</td>
                            </tr>
                        ))}
                        {tdsData.length === 0 && (
                            <tr>
                                <td colSpan="4" style={{ padding: '24px', textAlign: 'center', color: T.textLight, fontSize: '13px' }}>No active employees found with salary structure.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </Card>

            {/* Year-End Leave Encashment */}
            <Card style={{ padding: 0, overflow: 'hidden', alignSelf: 'flex-start' }}>
                <div style={{ padding: '16px 24px', borderBottom: `1px solid ${T.borderLight}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 500, color: T.text, display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <CalendarClock size={18} color={T.primary}/> Leave Encashment
                        </h2>
                        <div style={{ fontSize: '12px', color: T.textLight, marginTop: '4px' }}>Process EL carry forward & payout</div>
                    </div>
                    <button onClick={() => setLeaveProcessModal(true)} style={{ padding: '6px 12px', background: T.success, color: '#fff', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}><PlayCircle size={14}/> Run Process</button>
                </div>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ background: '#f8fafc', borderBottom: `1px solid ${T.border}` }}>
                            <th style={{ padding: '12px 24px', fontSize: '11px', color: T.textLight, fontWeight: 500, textTransform: 'uppercase' }}>Employee</th>
                            <th style={{ padding: '12px 24px', fontSize: '11px', color: T.textLight, fontWeight: 500, textTransform: 'uppercase', textAlign: 'right' }}>EL Bal</th>
                            <th style={{ padding: '12px 24px', fontSize: '11px', color: T.textLight, fontWeight: 500, textTransform: 'uppercase', textAlign: 'right' }}>Carry Fwd</th>
                            <th style={{ padding: '12px 24px', fontSize: '11px', color: T.textLight, fontWeight: 500, textTransform: 'uppercase', textAlign: 'right' }}>Encashment</th>
                        </tr>
                    </thead>
                    <tbody>
                        {encashData.map((row, i) => (
                            <tr key={i} style={{ borderBottom: `1px solid ${T.borderLight}` }}>
                                <td style={{ padding: '16px 24px', fontWeight: 500, color: T.text, fontSize: '13px' }}>{row.employee_name} <br/><span style={{fontSize: '11px', color: T.textLight, fontWeight: 500}}>{row.emp_code}</span></td>
                                <td align="right" style={{ padding: '16px 24px', color: T.textMid, fontSize: '13px' }}>{row.el_bal} Days</td>
                                <td align="right" style={{ padding: '16px 24px', color: T.primary, fontWeight: 500, fontSize: '13px' }}>{row.carry_fwd} Days {row.el_bal > row.carry_fwd ? '(Max)' : ''}</td>
                                <td align="right" style={{ padding: '16px 24px', fontWeight: 500, color: T.success, fontSize: '13px' }}>{row.encash_days > 0 ? `${row.encash_days} Days (₹ ${Number(row.encash_amount).toLocaleString()})` : '-'}</td>
                            </tr>
                        ))}
                        {encashData.length === 0 && (
                            <tr>
                                <td colSpan="4" style={{ padding: '24px', textAlign: 'center', color: T.textLight, fontSize: '13px' }}>No leave encashment data available.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </Card>
        </div>
    );
}
