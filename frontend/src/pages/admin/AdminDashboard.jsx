import { useEffect, useState } from 'react';
import api from '../../services/api';

const StatCard = ({ icon, label, value, colorClass, sub }) => (
  <div className="stat-card">
    <div className={`stat-icon ${colorClass}`}>{icon}</div>
    <div className="stat-body">
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value ?? '—'}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  </div>
);

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard').then((r) => setData(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-screen"><div className="spinner" /><span>Loading dashboard…</span></div>;

  const { stats, recentAttendance } = data || {};

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>System overview and recent activity</p>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard icon="👨‍🎓" label="Total Students" value={stats?.totalStudents} colorClass="indigo" sub="Active enrollments" />
        <StatCard icon="👨‍🏫" label="Total Teachers" value={stats?.totalTeachers} colorClass="green" sub="Faculty members" />
        <StatCard icon="📚" label="Subjects" value={stats?.totalSubjects} colorClass="amber" sub="Active subjects" />
        <StatCard icon="✅" label="Present Today" value={stats?.presentToday} colorClass="blue" sub="Today's attendance" />
        <StatCard icon="📊" label="Total Records" value={stats?.totalAttendance} colorClass="indigo" sub="All time" />
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Recent Attendance</h2>
        </div>
        {recentAttendance?.length ? (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Subject</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentAttendance.map((r) => (
                  <tr key={r._id}>
                    <td>
                      <div style={{ fontWeight: 500 }}>{r.studentId?.name || '—'}</div>
                    </td>
                    <td className="td-muted">
                      {r.subjectId?.subjectName} <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)' }}>({r.subjectId?.subjectCode})</span>
                    </td>
                    <td className="td-muted" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)' }}>
                      {new Date(r.date).toLocaleDateString('en-IN')}
                    </td>
                    <td>
                      <span className={`badge ${r.status === 'Present' ? 'badge-success' : 'badge-danger'}`}>
                        {r.status}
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
            <p>Records will appear here as teachers mark attendance</p>
          </div>
        )}
      </div>
    </div>
  );
}
