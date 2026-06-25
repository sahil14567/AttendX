import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';

export default function StudentProfile() {
  const { user, updateUser } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    department: user?.department || '',
    semester: user?.semester || '',
  });

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);
  const [savingPw, setSavingPw] = useState(false);

  const set = (f) => (e) => setForm(p => ({ ...p, [f]: e.target.value }));
  const setPw = (f) => (e) => setPwForm(p => ({ ...p, [f]: e.target.value }));

  const handleProfileSave = async () => {
    setSaving(true);
    try {
      const { data } = await api.put('/auth/profile', { ...form, semester: Number(form.semester) });
      updateUser(data.user);
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setSaving(false); }
  };

  const handlePasswordChange = async () => {
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      return toast.error('New passwords do not match');
    }
    if (pwForm.newPassword.length < 6) return toast.error('Password must be at least 6 characters');
    setSavingPw(true);
    try {
      await api.put('/auth/change-password', {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      toast.success('Password changed successfully');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password change failed');
    } finally { setSavingPw(false); }
  };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div>
      <div className="page-header">
        <div><h1>My Profile</h1><p>Manage your account details</p></div>
      </div>

      {/* Avatar card */}
      <div className="card" style={{ marginBottom: 'var(--space-6)', display: 'flex', alignItems: 'center', gap: 'var(--space-6)' }}>
        <div style={{
          width: 80, height: 80,
          borderRadius: '50%',
          background: 'var(--clr-primary-bg)',
          border: '3px solid var(--clr-primary)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 'var(--text-2xl)', fontWeight: 700, color: 'var(--clr-primary)',
          flexShrink: 0,
        }}>
          {initials}
        </div>
        <div>
          <div style={{ fontSize: 'var(--text-xl)', fontWeight: 700 }}>{user?.name}</div>
          <div style={{ color: 'var(--clr-text-2)', fontSize: 'var(--text-sm)', marginTop: 4 }}>{user?.email}</div>
          <div style={{ marginTop: 8, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <span className="badge badge-primary">🎓 Student</span>
            {user?.department && <span className="badge badge-neutral">{user.department}</span>}
            {user?.semester && <span className="badge badge-neutral">Sem {user.semester}</span>}
            {user?.rollNumber && <span className="badge badge-neutral" style={{ fontFamily: 'var(--font-mono)' }}>{user.rollNumber}</span>}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-6)' }}>
        {/* Profile form */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Personal Information</h2>
          </div>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className="form-control" value={form.name} onChange={set('name')} />
          </div>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input className="form-control" value={user?.email} disabled style={{ opacity: 0.5, cursor: 'not-allowed' }} />
            <div className="form-hint">Email cannot be changed</div>
          </div>
          <div className="form-group">
            <label className="form-label">Phone Number</label>
            <input className="form-control" value={form.phone} onChange={set('phone')} placeholder="+91 99999 00000" />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Department</label>
              <input className="form-control" value={form.department} onChange={set('department')} placeholder="Computer Science" />
            </div>
            <div className="form-group">
              <label className="form-label">Semester</label>
              <select className="form-control" value={form.semester} onChange={set('semester')}>
                <option value="">Select</option>
                {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <button className="btn btn-primary" onClick={handleProfileSave} disabled={saving}>
            {saving ? <><span className="spinner spinner-sm" /> Saving…</> : '💾 Save Changes'}
          </button>
        </div>

        {/* Password form */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Change Password</h2>
          </div>
          <div className="form-group">
            <label className="form-label">Current Password</label>
            <input className="form-control" type="password" value={pwForm.currentPassword} onChange={setPw('currentPassword')} placeholder="••••••••" />
          </div>
          <div className="form-group">
            <label className="form-label">New Password</label>
            <input className="form-control" type="password" value={pwForm.newPassword} onChange={setPw('newPassword')} placeholder="Min. 6 characters" />
          </div>
          <div className="form-group">
            <label className="form-label">Confirm New Password</label>
            <input className="form-control" type="password" value={pwForm.confirmPassword} onChange={setPw('confirmPassword')} placeholder="Repeat new password" />
          </div>
          <button className="btn btn-secondary" onClick={handlePasswordChange} disabled={savingPw}>
            {savingPw ? <><span className="spinner spinner-sm" /> Updating…</> : '🔒 Update Password'}
          </button>
        </div>
      </div>
    </div>
  );
}
