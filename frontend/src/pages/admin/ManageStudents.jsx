import { useEffect, useState, useCallback } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const emptyForm = { name: '', email: '', password: '', department: '', semester: '', rollNumber: '', phone: '', isActive: true };

export default function ManageStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [filterSem, setFilterSem] = useState('');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/students', {
        params: { search, department: filterDept, semester: filterSem },
      });
      setStudents(data.students);
    } catch { toast.error('Failed to load students'); }
    finally { setLoading(false); }
  }, [search, filterDept, filterSem]);

  useEffect(() => { fetchStudents(); }, [fetchStudents]);

  const openAdd = () => { setForm(emptyForm); setEditId(null); setModal('add'); };
  const openEdit = (s) => {
    setForm({ name: s.name, email: s.email, password: '', department: s.department||'', semester: s.semester||'', rollNumber: s.rollNumber||'', phone: s.phone||'', isActive: s.isActive });
    setEditId(s._id); setModal('edit');
  };

  const set = (f) => (e) => setForm((p) => ({ ...p, [f]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const handleSubmit = async () => {
    setSaving(true);
    try {
      const payload = { ...form, semester: Number(form.semester) || undefined };
      if (modal === 'add') {
        await api.post('/admin/students', payload);
        toast.success('Student added');
      } else {
        if (!payload.password) delete payload.password;
        await api.put(`/admin/students/${editId}`, payload);
        toast.success('Student updated');
      }
      setModal(null); fetchStudents();
    } catch (err) { toast.error(err.response?.data?.message || 'Operation failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete student "${name}"? Their attendance records will also be deleted.`)) return;
    try {
      await api.delete(`/admin/students/${id}`);
      toast.success('Student deleted'); fetchStudents();
    } catch { toast.error('Delete failed'); }
  };

  return (
    <div>
      <div className="page-header">
        <div><h1>Students</h1><p>Manage student enrollments</p></div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Student</button>
      </div>

      <div className="toolbar">
        <div className="search-bar">
          <span className="search-icon">🔍</span>
          <input type="text" placeholder="Search by name, email, roll no…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="form-control" style={{ width: 180, height: 38 }} value={filterDept} onChange={(e) => setFilterDept(e.target.value)}>
          <option value="">All Departments</option>
          <option>Computer Science</option>
          <option>Electronics</option>
          <option>Mechanical</option>
          <option>Civil</option>
          <option>Information Technology</option>
        </select>
        <select className="form-control" style={{ width: 130, height: 38 }} value={filterSem} onChange={(e) => setFilterSem(e.target.value)}>
          <option value="">All Semesters</option>
          {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
        </select>
        <span style={{ color: 'var(--clr-text-3)', fontSize: 'var(--text-sm)' }}>{students.length} found</span>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <div className="loading-screen"><div className="spinner" /></div>
        ) : students.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">👨‍🎓</div>
            <h3>No students found</h3>
            <p>Add students or adjust your filters</p>
          </div>
        ) : (
          <div className="table-wrapper" style={{ border: 'none', borderRadius: 'var(--radius-lg)' }}>
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Roll No</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Sem</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                          width: 32, height: 32, borderRadius: '50%',
                          background: 'var(--clr-success-bg)', border: '1px solid var(--clr-success)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--clr-success)', flexShrink: 0,
                        }}>
                          {s.name.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase()}
                        </div>
                        <span style={{ fontWeight: 500 }}>{s.name}</span>
                      </div>
                    </td>
                    <td><span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)' }}>{s.rollNumber || '—'}</span></td>
                    <td className="td-muted">{s.email}</td>
                    <td className="td-muted">{s.department || '—'}</td>
                    <td className="td-muted">{s.semester || '—'}</td>
                    <td><span className={`badge ${s.isActive ? 'badge-success' : 'badge-neutral'}`}>{s.isActive ? 'Active' : 'Inactive'}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="btn btn-sm btn-secondary" onClick={() => openEdit(s)}>Edit</button>
                        <button className="btn btn-sm btn-danger" onClick={() => handleDelete(s._id, s.name)}>Delete</button>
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
              <h3 className="modal-title">{modal === 'add' ? 'Add Student' : 'Edit Student'}</h3>
              <button className="modal-close" onClick={() => setModal(null)}>×</button>
            </div>
            <div className="modal-body">
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input className="form-control" value={form.name} onChange={set('name')} placeholder="John Doe" />
                </div>
                <div className="form-group">
                  <label className="form-label">Roll Number</label>
                  <input className="form-control" value={form.rollNumber} onChange={set('rollNumber')} placeholder="CS2021001" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Email *</label>
                <input className="form-control" type="email" value={form.email} onChange={set('email')} placeholder="john@example.com" />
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
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input className="form-control" value={form.phone} onChange={set('phone')} placeholder="+91 99999 00000" />
                </div>
                <div className="form-group">
                  <label className="form-label">{modal === 'edit' ? 'New Password' : 'Password *'}</label>
                  <input className="form-control" type="password" value={form.password} onChange={set('password')} placeholder={modal === 'edit' ? 'Leave blank to keep' : 'Min. 6 chars'} />
                </div>
              </div>
              {modal === 'edit' && (
                <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <input type="checkbox" id="studentActive" checked={form.isActive} onChange={set('isActive')} style={{ width: 18, height: 18, accentColor: 'var(--clr-primary)' }} />
                  <label htmlFor="studentActive" className="form-label" style={{ margin: 0 }}>Active account</label>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
                {saving ? <><span className="spinner spinner-sm" /> Saving…</> : modal === 'add' ? 'Add Student' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
