import { useEffect, useState } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function MarkAttendance() {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [subjectInfo, setSubjectInfo] = useState(null);
  const toast = useToast();

  useEffect(() => {
    api.get('/teacher/subjects').then(r => setSubjects(r.data.subjects));
  }, []);

  const loadStudents = async () => {
    if (!selectedSubject) return;
    setLoading(true);
    try {
      const [studRes, attRes] = await Promise.all([
        api.get(`/teacher/subject/${selectedSubject}/students`),
        api.get(`/attendance/subject/${selectedSubject}`, { params: { date } }),
      ]);
      const studentList = studRes.data.students;
      setStudents(studentList);
      setSubjectInfo(studRes.data.subject);

      // Pre-fill existing attendance
      const existing = {};
      attRes.data.records.forEach(r => {
        existing[r.studentId._id] = r.status;
      });

      // Default all to Present if no existing record
      const initial = {};
      studentList.forEach(s => {
        initial[s._id] = existing[s._id] || 'Present';
      });
      setAttendance(initial);
    } catch { toast.error('Failed to load students'); }
    finally { setLoading(false); }
  };

  useEffect(() => { if (selectedSubject) loadStudents(); }, [selectedSubject, date]);

  const toggle = (id, status) => setAttendance(p => ({ ...p, [id]: status }));

  const markAll = (status) => {
    const all = {};
    students.forEach(s => { all[s._id] = status; });
    setAttendance(all);
  };

  const handleSubmit = async () => {
    if (!selectedSubject || students.length === 0) return;
    setSaving(true);
    try {
      const attendanceList = students.map(s => ({
        studentId: s._id,
        status: attendance[s._id] || 'Absent',
      }));
      await api.post('/attendance/mark', { subjectId: selectedSubject, date, attendanceList });
      toast.success(`Attendance saved for ${students.length} students!`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save attendance');
    } finally { setSaving(false); }
  };

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    (s.rollNumber || '').toLowerCase().includes(search.toLowerCase())
  );

  const presentCount = Object.values(attendance).filter(v => v === 'Present').length;
  const absentCount = Object.values(attendance).filter(v => v === 'Absent').length;

  return (
    <div>
      <div className="page-header">
        <div><h1>Mark Attendance</h1><p>Record daily attendance for your subjects</p></div>
      </div>

      {/* Controls */}
      <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Select Subject *</label>
            <select className="form-control" value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)}>
              <option value="">Choose a subject…</option>
              {subjects.map(s => (
                <option key={s._id} value={s._id}>{s.subjectName} ({s.subjectCode})</option>
              ))}
            </select>
          </div>
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Date *</label>
            <input type="date" className="form-control" value={date} onChange={e => setDate(e.target.value)} max={new Date().toISOString().split('T')[0]} />
          </div>
        </div>
      </div>

      {selectedSubject && (
        <>
          {/* Stats bar */}
          {students.length > 0 && (
            <div style={{ display: 'flex', gap: 'var(--space-4)', marginBottom: 'var(--space-4)', flexWrap: 'wrap' }}>
              <div className="stat-card" style={{ flex: '1 1 160px', padding: 'var(--space-4)' }}>
                <div className="stat-icon green" style={{ width: 38, height: 38, fontSize: 16 }}>✅</div>
                <div className="stat-body">
                  <div className="stat-label">Present</div>
                  <div className="stat-value" style={{ fontSize: 'var(--text-2xl)' }}>{presentCount}</div>
                </div>
              </div>
              <div className="stat-card" style={{ flex: '1 1 160px', padding: 'var(--space-4)' }}>
                <div className="stat-icon red" style={{ width: 38, height: 38, fontSize: 16 }}>❌</div>
                <div className="stat-body">
                  <div className="stat-label">Absent</div>
                  <div className="stat-value" style={{ fontSize: 'var(--text-2xl)' }}>{absentCount}</div>
                </div>
              </div>
              <div className="stat-card" style={{ flex: '1 1 160px', padding: 'var(--space-4)' }}>
                <div className="stat-icon indigo" style={{ width: 38, height: 38, fontSize: 16 }}>👥</div>
                <div className="stat-body">
                  <div className="stat-label">Total</div>
                  <div className="stat-value" style={{ fontSize: 'var(--text-2xl)' }}>{students.length}</div>
                </div>
              </div>
            </div>
          )}

          <div className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">
                  {subjectInfo?.subjectName} — {new Date(date + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
                </h2>
                <p style={{ color: 'var(--clr-text-3)', fontSize: 'var(--text-sm)', marginTop: 4 }}>
                  {students.length} students enrolled
                </p>
              </div>
            </div>

            <div className="toolbar">
              <div className="search-bar">
                <span className="search-icon">🔍</span>
                <input type="text" placeholder="Search students…" value={search} onChange={e => setSearch(e.target.value)} />
              </div>
              <button className="btn btn-sm btn-success" onClick={() => markAll('Present')}>✅ All Present</button>
              <button className="btn btn-sm btn-danger" onClick={() => markAll('Absent')}>❌ All Absent</button>
            </div>

            {loading ? (
              <div className="loading-screen"><div className="spinner" /></div>
            ) : filtered.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">👥</div>
                <h3>No students found</h3>
                <p>No students match your search or are enrolled in this subject</p>
              </div>
            ) : (
              <div className="attendance-grid">
                {filtered.map(s => (
                  <div key={s._id} className="attendance-item">
                    <div className="attendance-student-info">
                      <div className="attendance-student-name">{s.name}</div>
                      <div className="attendance-student-roll">
                        {s.rollNumber || 'No roll'} · Sem {s.semester}
                      </div>
                    </div>
                    <div className="attendance-toggle">
                      <button
                        className={`att-btn present ${attendance[s._id] === 'Present' ? 'active' : ''}`}
                        onClick={() => toggle(s._id, 'Present')}
                      >P</button>
                      <button
                        className={`att-btn absent ${attendance[s._id] === 'Absent' ? 'active' : ''}`}
                        onClick={() => toggle(s._id, 'Absent')}
                      >A</button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {students.length > 0 && (
              <div style={{ marginTop: 'var(--space-6)', display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-3)' }}>
                <button className="btn btn-primary btn-lg" onClick={handleSubmit} disabled={saving}>
                  {saving ? <><span className="spinner spinner-sm" /> Saving…</> : '💾 Save Attendance'}
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {!selectedSubject && (
        <div className="empty-state">
          <div className="empty-state-icon">📋</div>
          <h3>Select a subject to begin</h3>
          <p>Choose a subject and date from above to mark attendance</p>
        </div>
      )}
    </div>
  );
}
