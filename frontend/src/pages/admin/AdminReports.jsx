import { useEffect, useState } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const pctClass = (p) => p >= 75 ? 'good' : p >= 60 ? 'warning' : 'danger';

export default function AdminReports() {
  const [subjects, setSubjects] = useState([]);
  const [report, setReport] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ subjectId: '', startDate: '', endDate: '', department: '' });
  const toast = useToast();

  useEffect(() => {
    api.get('/subjects').then(r => setSubjects(r.data.subjects));
  }, []);

  const set = (f) => (e) => setFilters(p => ({ ...p, [f]: e.target.value }));

  const fetchReport = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/attendance-report', { params: filters });
      setReport(data.report);
      if (!data.report.length) toast.info('No records found for the selected filters');
    } catch { toast.error('Failed to load report'); }
    finally { setLoading(false); }
  };

  return (
    <div>
      <div className="page-header">
        <div><h1>Attendance Reports</h1><p>Comprehensive attendance analytics</p></div>
      </div>

      <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
        <div className="card-header" style={{ marginBottom: 'var(--space-4)' }}>
          <h2 className="card-title">Filters</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-4)', marginBottom: 'var(--space-4)' }}>
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Subject</label>
            <select className="form-control" value={filters.subjectId} onChange={set('subjectId')}>
              <option value="">All Subjects</option>
              {subjects.map(s => <option key={s._id} value={s._id}>{s.subjectName} ({s.subjectCode})</option>)}
            </select>
          </div>
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Department</label>
            <input className="form-control" placeholder="e.g. Computer Science" value={filters.department} onChange={set('department')} />
          </div>
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Start Date</label>
            <input className="form-control" type="date" value={filters.startDate} onChange={set('startDate')} />
          </div>
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">End Date</label>
            <input className="form-control" type="date" value={filters.endDate} onChange={set('endDate')} />
          </div>
        </div>
        <button className="btn btn-primary" onClick={fetchReport} disabled={loading}>
          {loading ? <><span className="spinner spinner-sm" /> Generating…</> : '📊 Generate Report'}
        </button>
      </div>

      {report.length > 0 && (
        <div className="card" style={{ padding: 0 }}>
          <div className="card-header" style={{ padding: 'var(--space-4) var(--space-6)', borderBottom: '1px solid var(--clr-border)' }}>
            <h2 className="card-title">Results — {report.length} records</h2>
            <span style={{ fontSize: 'var(--text-sm)', color: 'var(--clr-text-3)' }}>
              Avg: {(report.reduce((a, r) => a + r.percentage, 0) / report.length).toFixed(1)}%
            </span>
          </div>
          <div className="table-wrapper" style={{ border: 'none', borderRadius: 'var(--radius-lg)' }}>
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Roll No</th>
                  <th>Subject</th>
                  <th>Department</th>
                  <th>Sem</th>
                  <th>Total</th>
                  <th>Present</th>
                  <th>Absent</th>
                  <th>Percentage</th>
                </tr>
              </thead>
              <tbody>
                {report.map((r, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 500 }}>{r.studentName}</td>
                    <td><span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)' }}>{r.rollNumber || '—'}</span></td>
                    <td>
                      <div>{r.subjectName}</div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--clr-text-3)' }}>{r.subjectCode}</div>
                    </td>
                    <td className="td-muted">{r.department || '—'}</td>
                    <td className="td-muted">{r.semester || '—'}</td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{r.totalClasses}</td>
                    <td><span style={{ color: 'var(--clr-success)', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{r.present}</span></td>
                    <td><span style={{ color: 'var(--clr-danger)', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{r.absent}</span></td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 120 }}>
                        <div style={{ flex: 1 }}>
                          <div className="progress-bar" style={{ marginBottom: 4 }}>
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
        </div>
      )}

      {!loading && report.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">📊</div>
          <h3>No report generated</h3>
          <p>Apply filters and click "Generate Report" to view attendance data</p>
        </div>
      )}
    </div>
  );
}
