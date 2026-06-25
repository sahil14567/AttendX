import { useEffect, useState, useCallback } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const emptyForm = { name: '', email: '', password: '', department: '', phone: '', isActive: true };

export default function ManageTeachers() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null); // null | 'add' | 'edit'
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  const fetchTeachers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/teachers', { params: { search } });
      setTeachers(data.teachers);
    } catch { toast.error('Failed to load teachers'); }
    finally { setLoading(false); }
  }, [search]);

  useEffect(() => { fetchTeachers(); }, [fetchTeachers]);

  const openAdd = () => { setForm(emptyForm); setEditId(null); setModal('add'); };
  const openEdit = (t) => {
    setForm({ name: t.name, email: t.email, password: '', department: t.department || '', phone: t.phone || '', isActive: t.isActive });
    setEditId(t._id);
    setModal('edit');
  };

  const set = (f) => (e) => setForm((p) => ({ ...p, [f]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const handleSubmit = async () => {
    setSaving(true);
    try {
      if (modal === 'add') {
        await api.post('/admin/teachers', form);
        toast.success('Teacher added successfully');
      } else {
        const payload = { ...form };
        if (!payload.password) delete payload.password;
        await api.put(`/admin/teachers/${editId}`, payload);
        toast.success('Teacher updated successfully');
      }
      setModal(null);
      fetchTeachers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete teacher "${name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/admin/teachers/${id}`);
      toast.success('Teacher deleted');
      fetchTeachers();
    } catch { toast.error('Delete failed'); }
  };

  return (
    <div>
      <div className="page-header">
        <div><h1>Teachers</h1><p>Manage faculty members</p></div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Teacher</button>
      </div>

      <div className="toolbar">
        <div className="search-bar">
          <span className="search-icon">🔍</span>
          <input type="text" placeholder="Search teachers…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <span style={{ color: 'var(--clr-text-3)', fontSize: 'var(--text-sm)' }}>{teachers.length} found</span>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <div className="loading-screen"><div className="spinner" /></div>
        ) : teachers.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">👨‍🏫</div>
            <h3>No teachers found</h3>
            <p>Add a teacher to get started</p>
          </div>
        ) : (
          <div className="table-wrapper" style={{ border: 'none', borderRadius: 'var(--radius-lg)' }}>
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {teachers.map((t) => (
                  <tr key={t._id}>
                    <td style={{ fontWeight: 500 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                          width: 32, height: 32, borderRadius: '50%',
                          background: 'var(--clr-primary-bg)', border: '1px solid var(--clr-primary)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--clr-primary)', flexShrink: 0,
                        }}>
                          {t.name.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase()}
                        </div>
                        {t.name}
                      </div>
                    </td>
                    <td className="td-muted">{t.email}</td>
                    <td className="td-muted">{t.department || '—'}</td>
                    <td className="td-muted">{t.phone || '—'}</td>
                    <td>
                      <span className={`badge ${t.isActive ? 'badge-success' : 'badge-neutral'}`}>
                        {t.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="btn btn-sm btn-secondary" onClick={() => openEdit(t)}>Edit</button>
                        <button className="btn btn-sm btn-danger" onClick={() => handleDelete(t._id, t.name)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setModal(null)}>
          <div className="modal">
            <div className="modal-header">
              <h3 className="modal-title">{modal === 'add' ? 'Add Teacher' : 'Edit Teacher'}</h3>
              <button className="modal-close" onClick={() => setModal(null)}>×</button>
            </div>
            <div className="modal-body">
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input className="form-control" value={form.name} onChange={set('name')} placeholder="Dr. Jane Smith" />
                </div>
                <div className="form-group">
                  <label className="form-label">Email *</label>
                  <input className="form-control" type="email" value={form.email} onChange={set('email')} placeholder="jane@school.com" />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">{modal === 'edit' ? 'New Password' : 'Password *'}</label>
                  <input className="form-control" type="password" value={form.password} onChange={set('password')} placeholder={modal === 'edit' ? 'Leave blank to keep' : 'Min. 6 characters'} />
                </div>
                <div className="form-group">
                  <label className="form-label">Department</label>
                  <input className="form-control" value={form.department} onChange={set('department')} placeholder="Computer Science" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input className="form-control" value={form.phone} onChange={set('phone')} placeholder="+91 99999 00000" />
              </div>
              {modal === 'edit' && (
                <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <input type="checkbox" id="isActive" checked={form.isActive} onChange={set('isActive')} style={{ width: 18, height: 18, accentColor: 'var(--clr-primary)' }} />
                  <label htmlFor="isActive" className="form-label" style={{ margin: 0 }}>Active account</label>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
                {saving ? <><span className="spinner spinner-sm" /> Saving…</> : modal === 'add' ? 'Add Teacher' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
