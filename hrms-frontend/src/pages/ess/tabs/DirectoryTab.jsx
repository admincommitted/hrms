// "directory" tab of EmployeePortal.
// Split out of EmployeePortal.jsx so no single file grows too large. Behaviour is unchanged.
import { Mail, Phone, Search } from 'lucide-react';
import { useEmployeePortal } from '../context';

export default function DirectoryTab() {
    const {
        T,
        directoryData,
        directorySearch,
        setDirectorySearch,
    } = useEmployeePortal();

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={T.card}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h3 style={{...T.header, margin: 0}}>Employee Directory</h3>
                        <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>Find and connect with your colleagues.</div>
                    </div>
                    <div style={{ position: 'relative' }}>
                        <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                        <input 
                            type="text" 
                            placeholder="Search by name, role or dept..." 
                            value={directorySearch}
                            onChange={e => setDirectorySearch(e.target.value)}
                            style={{...T.input, paddingLeft: '32px', width: '250px', marginBottom: 0}} 
                        />
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
                {directoryData
                    .filter(emp => emp.emp_status === 'A') // Only Active
                    .filter(emp => {
                        const term = directorySearch.toLowerCase();
                        const fullName = `${emp.first_name || ''} ${emp.last_name || ''}`.toLowerCase();
                        return fullName.includes(term) || 
                               (emp.desig_name || '').toLowerCase().includes(term) || 
                               (emp.dept_name || '').toLowerCase().includes(term);
                    })
                    .map(emp => {
                        const fullName = `${emp.first_name || ''} ${emp.last_name || ''}`.trim() || 'Unknown Employee';
                        const initials = fullName.split(' ').map(n => n[0]).join('').substring(0,2).toUpperCase();
                        const avatarColor = ['#3b82f6', '#ec4899', '#10b981', '#f59e0b', '#8b5cf6', '#6366f1'][emp.emp_id % 6];

                        return (
                            <div key={emp.emp_id} style={{...T.card, display: 'flex', flexDirection: 'column', gap: '16px', transition: 'transform 0.2s', cursor: 'pointer'}} onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'} onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
                                <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                                    <div style={{ width: '50px', height: '50px', borderRadius: '50%', background: avatarColor, color: '#fff', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '16px', fontWeight: '500' }}>
                                        {emp.photo_url ? <img src={emp.photo_url} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} /> : initials}
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '14px', fontWeight: '500', color: '#0f172a' }}>{fullName}</div>
                                        <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '500' }}>{emp.desig_name || 'Employee'}</div>
                                        <div style={{ fontSize: '10px', color: '#3b82f6', fontWeight: '500', marginTop: '2px' }}>{emp.dept_name || 'Operations'}</div>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderTop: '1px solid #f1f5f9', paddingTop: '12px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#475569' }}>
                                        <Mail size={14} color="#94a3b8" />
                                        <a href={`mailto:${emp.official_email || emp.personal_email}`} style={{ color: '#475569', textDecoration: 'none' }}>{emp.official_email || emp.personal_email || 'N/A'}</a>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#475569' }}>
                                        <Phone size={14} color="#94a3b8" />
                                        <a href={`tel:${emp.mobile_no || emp.personal_mobile}`} style={{ color: '#475569', textDecoration: 'none' }}>{emp.mobile_no || emp.personal_mobile || 'N/A'}</a>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                }
                {directoryData.length > 0 && directoryData.filter(emp => emp.emp_status === 'A').length === 0 && (
                    <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: '#64748b' }}>No active employees found.</div>
                )}
            </div>
        </div>
    );
}
