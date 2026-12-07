// "org" tab of PayrollSettings.
// Split out of PayrollSettings.jsx so no single file grows too large. Behaviour is unchanged.
import { Briefcase, Building2, Edit3 } from 'lucide-react';
import { usePayrollSettings } from '../context';

export default function OrgTab() {
    const {
        departments,
        designations,
        setIsOrgModalOpen,
        setOrgEditingItem,
        setOrgModalType,
    } = usePayrollSettings();

    return (
        <div style={{ animation: 'fadeIn 0.3s ease' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', background: '#fff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                <div>
                    <h1 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: '500', color: '#0f172a', letterSpacing: '-0.5px' }}>Global Departments & Roles</h1>
                    <p style={{ margin: 0, color: '#64748b', fontSize: '13px', fontWeight: '500' }}>Manage global master lists. Create once and use them across all branches and companies automatically.</p>
                </div>
            </div>

            <div style={{ display: 'flex', gap: '24px' }}>
                <div style={{ flex: 1, background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '24px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid #f1f5f9', paddingBottom: '16px' }}>
                        <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '500', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{ background: '#eff6ff', color: '#2563eb', padding: '6px', borderRadius: '8px' }}><Building2 size={16}/></div> Departments
                        </h3>
                        <button onClick={() => { setOrgModalType('Department'); setOrgEditingItem(null); setIsOrgModalOpen(true); }} style={{ background: '#eff6ff', border: '1px solid #bfdbfe', padding: '8px 16px', borderRadius: '8px', fontSize: '12px', fontWeight: '500', cursor: 'pointer', color: '#2563eb', boxShadow: '0 2px 4px rgba(37,99,235,0.1)' }}>+ Add dept</button>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {departments.map(dept => (
                            <div key={dept} style={{ padding: '16px 20px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', fontWeight: '500', color: '#1e293b', display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'all 0.2s', cursor: 'pointer' }} onMouseEnter={e => e.currentTarget.style.borderColor = '#cbd5e1'} onMouseLeave={e => e.currentTarget.style.borderColor = '#e2e8f0'}>
                                {dept} 
                                <button onClick={() => { setOrgModalType('Department'); setOrgEditingItem(dept); setIsOrgModalOpen(true); }} style={{ background: '#f8fafc', padding: '6px', borderRadius: '6px', border: 'none', cursor: 'pointer' }}><Edit3 size={14} color="#64748b" /></button>
                            </div>
                        ))}
                    </div>
                </div>
                <div style={{ flex: 1, background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '24px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid #f1f5f9', paddingBottom: '16px' }}>
                        <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '500', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{ background: '#ecfdf5', color: '#10b981', padding: '6px', borderRadius: '8px' }}><Briefcase size={16}/></div> Designations
                        </h3>
                        <button onClick={() => { setOrgModalType('Designation'); setOrgEditingItem(null); setIsOrgModalOpen(true); }} style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', padding: '8px 16px', borderRadius: '8px', fontSize: '12px', fontWeight: '500', cursor: 'pointer', color: '#10b981', boxShadow: '0 2px 4px rgba(16,185,129,0.1)' }}>+ Add role</button>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {designations.map(desig => (
                            <div key={desig} style={{ padding: '16px 20px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', fontWeight: '500', color: '#1e293b', display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'all 0.2s', cursor: 'pointer' }} onMouseEnter={e => e.currentTarget.style.borderColor = '#cbd5e1'} onMouseLeave={e => e.currentTarget.style.borderColor = '#e2e8f0'}>
                                {desig} 
                                <button onClick={() => { setOrgModalType('Designation'); setOrgEditingItem(desig); setIsOrgModalOpen(true); }} style={{ background: '#f8fafc', padding: '6px', borderRadius: '6px', border: 'none', cursor: 'pointer' }}><Edit3 size={14} color="#64748b" /></button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
