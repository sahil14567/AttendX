import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function TeacherDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/teacher/dashboard').then(r => setData(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-screen"><div className="spinner" /><span>Loading…</span></div>;

  const { stats, subjects } = data || {};

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Welcome, {user?.name?.split(' ')[0]} 👋</h1>
          <p>Here's an overview of your teaching activities</p>
        </div>
        <Link to="/teacher/mark-attendance" className="btn btn-primary">✅ Mark Attendance</Link>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon amber">📚</div>
          <div className="stat-body">
            <div className="stat-label">Assigned Subjects</div>
            <div className="stat-value">{stats?.totalSubjects ?? 0}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon indigo">📋</div>
          <div className="stat-body">
            <div className="stat-label">Total Classes</div>
            <div className="stat-value">{stats?.totalClasses ?? 0}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">✅</div>
          <div className="stat-body">
            <div className="stat-label">Classes Today</div>
            <div className="stat-value">{stats?.classesToday ?? 0}</div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Your Subjects</h2>
          <Link to="/teacher/mark-attendance" className="btn btn-sm btn-secondary">Mark Attendance →</Link>
        </div>
        {subjects?.length ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 'var(--space-4)' }}>
            {subjects.map(s => (
              <div key={s._id} style={{
                background: 'var(--clr-surface2)',
                border: '1px solid var(--clr-border)',
                borderRadius: 'var(--radius-lg)',
                padding: 'var(--space-5)',
                transition: 'border-color var(--transition)',
              }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--clr-primary)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--clr-border)'}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-3)' }}>
                  <span className="badge badge-primary" style={{ fontFamily: 'var(--font-mono)' }}>{s.subjectCode}</span>
                  <span className="badge badge-neutral">{s.credits} cr</span>
                </div>
                <div style={{ fontWeight: 600, fontSize: 'var(--text-md)', marginBottom: 'var(--space-2)' }}>{s.subjectName}</div>
                <div style={{ fontSize: 'var(--text-sm)', color: 'var(--clr-text-3)' }}>
                  {s.department || 'No department'} {s.semester ? `· Sem ${s.semester}` : ''}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-state-icon">📚</div>
            <h3>No subjects assigned</h3>
            <p>Ask your admin to assign subjects to you</p>
          </div>
        )}
      </div>
    </div>
  );
}
