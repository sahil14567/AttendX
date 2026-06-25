import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navConfig = {
  admin: [
    { label: 'Dashboard', path: '/admin/dashboard', icon: '⊞' },
    { label: 'Teachers',  path: '/admin/teachers',  icon: '👨‍🏫' },
    { label: 'Students',  path: '/admin/students',  icon: '👨‍🎓' },
    { label: 'Subjects',  path: '/admin/subjects',  icon: '📚' },
    { label: 'Reports',   path: '/admin/reports',   icon: '📊' },
  ],
  teacher: [
    { label: 'Dashboard',        path: '/teacher/dashboard',       icon: '⊞' },
    { label: 'Mark Attendance',  path: '/teacher/mark-attendance', icon: '✅' },
    { label: 'Reports',          path: '/teacher/reports',         icon: '📊' },
  ],
  student: [
    { label: 'Dashboard',   path: '/student/dashboard',  icon: '⊞' },
    { label: 'Attendance',  path: '/student/attendance', icon: '📋' },
    { label: 'Profile',     path: '/student/profile',    icon: '👤' },
  ],
};

const roleBadge = { admin: '🛡️ Admin', teacher: '👨‍🏫 Teacher', student: '🎓 Student' };

export default function DashboardLayout({ role }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  const now = new Date().toLocaleDateString('en-IN', {
    weekday: 'short', day: '2-digit', month: 'short', year: 'numeric',
  });

  return (
    <div className="app-shell">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 99 }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">🎓</div>
          <div className="sidebar-logo-text">Attend<span>X</span></div>
        </div>

        <div className="sidebar-user">
          <div className="sidebar-avatar">{initials}</div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name truncate">{user?.name}</div>
            <div className="sidebar-user-role">{roleBadge[role]}</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Navigation</div>
          {navConfig[role]?.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <span style={{ fontSize: '17px' }}>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button className="nav-item" onClick={handleLogout} style={{ color: 'var(--clr-danger)' }}>
            <span style={{ fontSize: '17px' }}>🚪</span>
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="main-content">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
            <button
              style={{ background: 'none', border: 'none', color: 'var(--clr-text-2)', fontSize: 20, cursor: 'pointer', display: 'none' }}
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle menu"
            >
              ☰
            </button>
          </div>
          <div className="topbar-right">
            <span className="topbar-date">{now}</span>
            <div className="sidebar-avatar" style={{ width: 36, height: 36 }}>{initials}</div>
          </div>
        </header>

        <main className="page-body">
          <Outlet />
        </main>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .mobile-menu-btn { display: block !important; }
        }
      `}</style>
    </div>
  );
}
