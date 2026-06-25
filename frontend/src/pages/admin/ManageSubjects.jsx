import { useEffect, useState, useCallback } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const emptyForm = { subjectName: '', subjectCode: '', department: '', semester: '', teacherId: '', credits: 3 };

export default function ManageSubjects() {
  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [subRes, teachRes] = await Promise.all([
        api.get('/subjects', { params: { search } }),
        api.get('/admin/teachers'),
      ]);
      setSubjects(subRes.data.subjects);
      setTeachers(teachRes.data.teachers);
    } catch { toast.error('Failed to load data'); }
    finally { setLoading(false); }
  }, [search]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const openAdd = () => { setForm(emptyForm); setEditId(null); setModal('add'); };
  const openEdit = (s) => {
    setForm({ subjectName: s.subjectName, subjectCode: s.subjectCode, department: s.department||'', semester: s.semester||'', teacherId: s.teacherId?._id||'', credits: s.credits||3 });
    setEditId(s._id); setModal('edit');
  };

  const set = (f) => (e) => setForm((p) => ({ ...p, [f]: e.target.value }));

  const handleSubmit = async () => {
    setSaving(true);
    try {
      const payload = { ...form, semester: Number(form.semester)||undefined, credits: Number(form.credits) };
      if (modal === 'add') {
        await api.post('/subjects', payload);
        toast.success('Subject created');
      } else {
        await api.put(`/subjects/${editId}`, payload);
        toast.success('Subject updated');
      }
      setModal(null); fetchAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete subject "${name}"?`)) return;
    try {
      await api.delete(`/subjects/${id}`);
      toast.success('Subject deleted'); fetchAll();
    } catch { toast.error('Delete failed'); }
  };

  return (
    <div>
      <div className="page-header">
        <div><h1>Subjects</h1><p>Manage curriculum subjects and teacher assignments</p></div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Subject</button>
      </div>

      <div className="toolbar">
        <div className="search-bar">
          <span className="search-icon">🔍</span>
          <input type="text" placeholder="Search subjects…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <span style={{ color: 'var(--clr-text-3)', fontSize: 'var(--text-sm)' }}>{subjects.length} subjects</span>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <div className="loading-screen"><div className="spinner" /></div>
        ) : subjects.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📚</div>
            <h3>No subjects yet</h3>
            <p>Add your first subject to get started</p>
          </div>
        ) : (
          <div className="table-wrapper" style={{ border: 'none', borderRadius: 'var(--radius-lg)' }}>
            <table>
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Code</th>
                  <th>Department</th>
                  <th>Semester</th>
                  <th>Teacher</th>
                  <th>Credits</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {subjects.map((s) => (
                  <tr key={s._id}>
                    <td style={{ fontWeight: 500 }}>{s.subjectName}</td>
                    <td><span className="badge badge-primary" style={{ fontFamily: 'var(--font-mono)' }}>{s.subjectCode}</span></td>
                    <td className="td-muted">{s.department || '—'}</td>
                    <td className="td-muted">{s.semester || '—'}</td>
                    <td className="td-muted">{s.teacherId?.name || <span style={{ color: 'var(--clr-warning)' }}>Unassigned</span>}</td>
                    <td className="td-muted">{s.credits}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="btn btn-sm btn-secondary" onClick={() => openEdit(s)}>Edit</button>
                        <button className="btn btn-sm btn-danger" onClick={() => handleDelete(s._id, s.subjectName)}>Delete</button>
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
              <h3 className="modal-title">{modal === 'add' ? 'Add Subject' : 'Edit Subject'}</h3>
              <button className="modal-close" onClick={() => setModal(null)}>×</button>
            </div>
            <div className="modal-body">
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Subject Name *</label>
                  <input className="form-control" value={form.subjectName} onChange={set('subjectName')} placeholder="Data Structures" />
                </div>
                <div className="form-group">
                  <label className="form-label">Subject Code *</label>
                  <input className="form-control" value={form.subjectCode} onChange={set('subjectCode')} placeholder="CS301" style={{ fontFamily: 'var(--font-mono)' }} />
                </div>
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
                  <label className="form-label">Assign Teacher</label>
                  <select className="form-control" value={form.teacherId} onChange={set('teacherId')}>
                    <option value="">Unassigned</option>
                    {teachers.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Credits</label>
                  <input className="form-control" type="number" min={1} max={6} value={form.credits} onChange={set('credits')} />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
                {saving ? <><span className="spinner spinner-sm" /> Saving…</> : modal === 'add' ? 'Create Subject' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
