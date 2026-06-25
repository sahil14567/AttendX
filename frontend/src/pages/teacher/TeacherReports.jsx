import { useEffect, useState } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const pctClass = (p) => p >= 75 ? 'good' : p >= 60 ? 'warning' : 'danger';

export default function TeacherReports() {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [report, setReport] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  useEffect(() => {
    api.get('/teacher/subjects').then(r => setSubjects(r.data.subjects));
  }, []);

  useEffect(() => {
    if (!selectedSubject) { setReport([]); return; }
    setLoading(true);
    api.get(`/attendance/report/${selectedSubject}`)
      .then(r => setReport(r.data.report))
      .catch(() => toast.error('Failed to load report'))
      .finally(() => setLoading(false));
  }, [selectedSubject]);

  const filtered = report.filter(r =>
    r.studentName.toLowerCase().includes(search.toLowerCase()) ||
    (r.rollNumber || '').toLowerCase().includes(search.toLowerCase())
  );

  const avgPct = report.length
    ? (report.reduce((a, r) => a + r.percentage, 0) / report.length).toFixed(1)
    : 0;

  const below75 = report.filter(r => r.percentage < 75).length;

  return (
    <div>
      <div className="page-header">
        <div><h1>Attendance Reports</h1><p>Subject-wise student attendance summary</p></div>
      </div>

      <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
        <div className="form-group" style={{ margin: 0, maxWidth: 400 }}>
          <label className="form-label">Select Subject</label>
          <select className="form-control" value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)}>
            <option value="">Choose a subject…</option>
            {subjects.map(s => (
              <option key={s._id} value={s._id}>{s.subjectName} ({s.subjectCode})</option>
            ))}
          </select>
        </div>
      </div>

      {selectedSubject && report.length > 0 && (
        <div className="stats-grid" style={{ marginBottom: 'var(--space-6)' }}>
          <div className="stat-card">
            <div className="stat-icon indigo">👥</div>
            <div className="stat-body">
              <div className="stat-label">Total Students</div>
              <div className="stat-value">{report.length}</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green">📈</div>
            <div className="stat-body">
              <div className="stat-label">Class Average</div>
              <div className="stat-value">{avgPct}%</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon red">⚠️</div>
            <div className="stat-body">
              <div className="stat-label">Below 75%</div>
              <div className="stat-value">{below75}</div>
              <div className="stat-sub">Need attention</div>
            </div>
          </div>
        </div>
      )}

      {selectedSubject && (
        <div className="card" style={{ padding: 0 }}>
          <div style={{ padding: 'var(--space-4) var(--space-6)', borderBottom: '1px solid var(--clr-border)', display: 'flex', gap: 'var(--space-3)', alignItems: 'center', flexWrap: 'wrap' }}>
            <div className="search-bar">
              <span className="search-icon">🔍</span>
              <input type="text" placeholder="Search students…" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            {report.length > 0 && <span style={{ color: 'var(--clr-text-3)', fontSize: 'var(--text-sm)' }}>{filtered.length} students</span>}
          </div>

          {loading ? (
            <div className="loading-screen"><div className="spinner" /></div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📊</div>
              <h3>No records found</h3>
              <p>No attendance has been marked for this subject yet</p>
            </div>
          ) : (
            <div className="table-wrapper" style={{ border: 'none', borderRadius: 'var(--radius-lg)' }}>
              <table>
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Roll No</th>
                    <th>Total Classes</th>
                    <th>Present</th>
                    <th>Absent</th>
                    <th>Attendance %</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((r, i) => (
                    <tr key={i}>
                      <td style={{ fontWeight: 500 }}>{r.studentName}</td>
                      <td><span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)' }}>{r.rollNumber || '—'}</span></td>
                      <td style={{ fontFamily: 'var(--font-mono)' }}>{r.totalClasses}</td>
                      <td><span style={{ color: 'var(--clr-success)', fontWeight: 600, fontFamily: 'var(--font-mono)' }}>{r.present}</span></td>
                      <td><span style={{ color: 'var(--clr-danger)', fontWeight: 600, fontFamily: 'var(--font-mono)' }}>{r.absent}</span></td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 140 }}>
                          <div style={{ flex: 1 }}>
                            <div className="progress-bar">
                              <div className={`progress-fill ${pctClass(r.percentage)}`} style={{ width: `${r.percentage}%` }} />
                            </div>
                          </div>
                          <span className={`pct-pill ${pctClass(r.percentage)}`}>{r.percentage}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {!selectedSubject && (
        <div className="empty-state">
          <div className="empty-state-icon">📊</div>
          <h3>Select a subject</h3>
          <p>Choose a subject to view its attendance report</p>
        </div>
      )}
    </div>
  );
}
