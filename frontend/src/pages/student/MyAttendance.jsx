import { useEffect, useState } from 'react';
import api from '../../services/api';

const pctClass = (p) => p >= 75 ? 'good' : p >= 60 ? 'warning' : 'danger';

export default function MyAttendance() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('summary');
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/attendance/my').then(r => setData(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  const { summary = [], history = [], overall = {} } = data || {};

  const filteredHistory = history.filter(h =>
    h.subjectId?.subjectName?.toLowerCase().includes(search.toLowerCase()) ||
    h.subjectId?.subjectCode?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="page-header">
        <div><h1>My Attendance</h1><p>Subject-wise attendance breakdown and history</p></div>
      </div>

      {/* Overall card */}
      <div className="card" style={{ marginBottom: 'var(--space-6)', background: 'linear-gradient(135deg, var(--clr-surface) 0%, var(--clr-surface2) 100%)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
          <div>
            <div style={{ fontSize: 'var(--text-sm)', color: 'var(--clr-text-3)', marginBottom: 4 }}>Overall Attendance</div>
            <div style={{ fontSize: 'var(--text-3xl)', fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--clr-text)' }}>
              {overall.percentage ?? 0}%
            </div>
            <div style={{ fontSize: 'var(--text-sm)', color: 'var(--clr-text-2)', marginTop: 4 }}>
              {overall.present} present out of {overall.totalClasses} classes
            </div>
          </div>
          <div style={{ width: 120, height: 120, position: 'relative' }}>
            <svg viewBox="0 0 36 36" style={{ transform: 'rotate(-90deg)', width: '100%', height: '100%' }}>
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="var(--clr-border)" strokeWidth="3" />
              <circle
                cx="18" cy="18" r="15.9"
                fill="none"
                stroke={overall.percentage >= 75 ? 'var(--clr-success)' : overall.percentage >= 60 ? 'var(--clr-warning)' : 'var(--clr-danger)'}
                strokeWidth="3"
                strokeDasharray={`${overall.percentage} ${100 - overall.percentage}`}
                strokeLinecap="round"
              />
            </svg>
            <div style={{
              position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center',
              fontSize: 'var(--text-sm)', fontWeight: 700, color: 'var(--clr-text)',
            }}>
              {overall.percentage}%
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-6)' }}>
        {['summary', 'history'].map(tab => (
          <button
            key={tab}
            className={`btn ${activeTab === tab ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab(tab)}
            style={{ textTransform: 'capitalize' }}
          >
            {tab === 'summary' ? '📊 Subject Summary' : '📋 Full History'}
          </button>
        ))}
      </div>

      {activeTab === 'summary' && (
        <div>
          {summary.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📚</div>
              <h3>No subject data yet</h3>
              <p>Your subject-wise attendance will appear here</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {summary.map(s => (
                <div key={s._id} className="card" style={{ padding: 'var(--space-5)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-3)', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                        <span className="badge badge-primary" style={{ fontFamily: 'var(--font-mono)' }}>{s.subjectCode}</span>
                        <span style={{ fontWeight: 600 }}>{s.subjectName}</span>
                      </div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--clr-text-3)', marginTop: 4 }}>
                        {s.present} present · {s.absent} absent · {s.totalClasses} total
                      </div>
                    </div>
                    <span className={`pct-pill ${pctClass(s.percentage)}`} style={{ fontSize: 'var(--text-md)', padding: '4px 12px' }}>
                      {s.percentage}%
                    </span>
                  </div>
                  <div className="progress-bar">
                    <div className={`progress-fill ${pctClass(s.percentage)}`} style={{ width: `${s.percentage}%` }} />
                  </div>
                  {s.percentage < 75 && (
                    <div style={{ marginTop: 'var(--space-2)', fontSize: 'var(--text-xs)', color: 'var(--clr-danger)' }}>
                      ⚠️ Need {Math.ceil((0.75 * s.totalClasses - s.present) / 0.25)} more classes to reach 75%
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'history' && (
        <div className="card" style={{ padding: 0 }}>
          <div style={{ padding: 'var(--space-4) var(--space-6)', borderBottom: '1px solid var(--clr-border)' }}>
            <div className="search-bar">
              <span className="search-icon">🔍</span>
              <input type="text" placeholder="Search by subject…" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
          </div>
          {filteredHistory.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📋</div>
              <h3>No history found</h3>
              <p>Your attendance history will appear here</p>
            </div>
          ) : (
            <div className="table-wrapper" style={{ border: 'none', borderRadius: 'var(--radius-lg)' }}>
              <table>
                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Date</th>
                    <th>Day</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredHistory.map(r => {
                    const d = new Date(r.date);
                    return (
                      <tr key={r._id}>
                        <td>
                          <div style={{ fontWeight: 500 }}>{r.subjectId?.subjectName}</div>
                          <div style={{ fontSize: 'var(--text-xs)', fontFamily: 'var(--font-mono)', color: 'var(--clr-text-3)' }}>{r.subjectId?.subjectCode}</div>
                        </td>
                        <td style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)' }}>
                          {d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </td>
                        <td className="td-muted">{d.toLocaleDateString('en-IN', { weekday: 'long' })}</td>
                        <td>
                          <span className={`badge ${r.status === 'Present' ? 'badge-success' : 'badge-danger'}`}>
                            {r.status === 'Present' ? '✅ Present' : '❌ Absent'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
