import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const pctClass = (p) => p >= 75 ? 'good' : p >= 60 ? 'warning' : 'danger';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/student/dashboard').then(r => setData(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-screen"><div className="spinner" /><span>Loading your data…</span></div>;

  const { stats, recentHistory } = data || {};

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Hello, {user?.name?.split(' ')[0]} 👋</h1>
          <p>{user?.department ? `${user.department} · Semester ${user?.semester}` : 'Student Dashboard'}</p>
        </div>
        <Link to="/student/attendance" className="btn btn-secondary">📋 View Full Report</Link>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon indigo">📚</div>
          <div className="stat-body">
            <div className="stat-label">Subjects</div>
            <div className="stat-value">{stats?.totalSubjects ?? 0}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue">📋</div>
          <div className="stat-body">
            <div className="stat-label">Total Classes</div>
            <div className="stat-value">{stats?.totalClasses ?? 0}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">✅</div>
          <div className="stat-body">
            <div className="stat-label">Classes Attended</div>
            <div className="stat-value">{stats?.totalPresent ?? 0}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red">❌</div>
          <div className="stat-body">
            <div className="stat-label">Classes Missed</div>
            <div className="stat-value">{stats?.totalAbsent ?? 0}</div>
          </div>
        </div>
      </div>

      {/* Overall attendance meter */}
      <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
        <div className="card-header">
          <h2 className="card-title">Overall Attendance</h2>
          <span className={`pct-pill ${pctClass(stats?.overallPercentage ?? 0)}`} style={{ fontSize: 'var(--text-md)', padding: '4px 14px' }}>
            {stats?.overallPercentage ?? 0}%
          </span>
        </div>
        <div className="progress-bar" style={{ height: 14 }}>
          <div
            className={`progress-fill ${pctClass(stats?.overallPercentage ?? 0)}`}
            style={{ width: `${stats?.overallPercentage ?? 0}%` }}
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 'var(--space-2)', fontSize: 'var(--text-xs)', color: 'var(--clr-text-3)' }}>
          <span>0%</span>
          <span style={{ color: 'var(--clr-warning)' }}>75% required</span>
          <span>100%</span>
        </div>
        {stats?.overallPercentage < 75 && (
          <div style={{
            marginTop: 'var(--space-4)',
            padding: 'var(--space-3) var(--space-4)',
            background: 'var(--clr-danger-bg)',
            border: '1px solid rgba(239,68,68,0.2)',
            borderRadius: 'var(--radius-md)',
            fontSize: 'var(--text-sm)',
            color: 'var(--clr-danger)',
          }}>
            ⚠️ Your attendance is below the 75% requirement. Please attend more classes.
          </div>
        )}
      </div>

      {/* Recent history */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Recent Activity</h2>
          <Link to="/student/attendance" className="btn btn-sm btn-secondary">View All →</Link>
        </div>
        {recentHistory?.length ? (
          <div className="table-wrapper" style={{ border: 'none' }}>
            <table>
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentHistory.map(r => (
                  <tr key={r._id}>
                    <td>
                      <div style={{ fontWeight: 500 }}>{r.subjectId?.subjectName}</div>
                      <div style={{ fontSize: 'var(--text-xs)', fontFamily: 'var(--font-mono)', color: 'var(--clr-text-3)' }}>{r.subjectId?.subjectCode}</div>
                    </td>
                    <td className="td-muted" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)' }}>
                      {new Date(r.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td>
                      <span className={`badge ${r.status === 'Present' ? 'badge-success' : 'badge-danger'}`}>
                        {r.status === 'Present' ? '✅ Present' : '❌ Absent'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <h3>No attendance records yet</h3>
            <p>Your attendance will appear here once your teacher marks it</p>
          </div>
        )}
      </div>
    </div>
  );
}
