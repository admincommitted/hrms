// DeductionDrawer of EmployeePortal (shown while "showDeductionDrawer" is set).
// Split out of EmployeePortal.jsx so no single file grows too large. Behaviour is unchanged.
import { X } from 'lucide-react';
import { useEmployeePortal } from '../context';

export default function DeductionDrawer() {
    const {
        advancesData,
        setShowDeductionDrawer,
    } = useEmployeePortal();

    return (
        <><div onClick={() => setShowDeductionDrawer(false)} style={{ position: 'fixed', top: '70px', left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.4)', zIndex: 9998, backdropFilter: 'blur(2px)' }} />
            <div style={{ position: 'fixed', top: '70px', right: 0, bottom: 0, width: '380px', background: '#fff', zIndex: 9999, boxShadow: '-4px 0 24px rgba(0,0,0,0.1)', padding: '24px', display: 'flex', flexDirection: 'column', transition: 'transform 0.3s' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                    <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '500', color: '#0f172a' }}>Advance Deduction Log</h3>
                    <button onClick={() => setShowDeductionDrawer(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}><X size={20}/></button>
                </div>

                                        <div style={{ padding: '16px', background: '#f8fafc', borderRadius: '8px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', border: '1px solid #e2e8f0' }}>
                    <div>
                        <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase' }}>Recovered Till Date</div>
                        <div style={{ fontSize: '18px', fontWeight: '500', color: '#16a34a', marginTop: '4px' }}>
                            ₹ {advancesData && advancesData.length > 0 ? advancesData.reduce((acc, curr) => acc + (curr.amount_recovered || 0), 0).toLocaleString('en-IN') : '0'}
                        </div>
                    </div>
                </div>

                <div style={{ flex: 1, overflowY: 'auto', paddingRight: '4px' }}>
                    <h4 style={{ fontSize: '12px', fontWeight: '500', color: '#475569', marginBottom: '16px', textTransform: 'uppercase' }}>Recent Payroll Deductions</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', borderLeft: '2px solid #e2e8f0', marginLeft: '8px', paddingLeft: '16px' }}>
                        {advancesData && advancesData.length > 0 && advancesData.some(a => a.recovery_log && a.recovery_log.length > 0) ? advancesData.map(a => a.recovery_log?.map((log, i) => (
                            <div key={a.id + '-' + i} style={{ position: 'relative' }}>
                                <div style={{ position: 'absolute', left: '-21px', top: '4px', width: '8px', height: '8px', borderRadius: '50%', background: '#db2777', border: '2px solid #fff' }}></div>
                                <div style={{ fontSize: '13px', fontWeight: '500', color: '#0f172a' }}>{log.month || 'Deduction'}</div>
                                <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>Processed on {log.date || '-'}</div>
                                <div style={{ marginTop: '6px', fontSize: '12px', fontWeight: '500', color: '#ef4444' }}>- ₹ {log.amount || 0}</div>
                            </div>
                        ))) : <div style={{textAlign:'center', padding:'20px', color:'#94a3b8'}}>No advance deductions found</div>}
                    </div>
                </div>
            </div>
        </>
    );
}
