import React, { useContext, useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const Layout = () => {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isActive = (path) => {
    return location.pathname === path;
  };

  const studentNavItems = [
    { path: '/dashboard', label: 'Dashboard', icon: 'fas fa-tachometer-alt' },
    { path: '/leave-requests', label: 'My Leave Requests', icon: 'fas fa-calendar-alt' },
    { path: '/submit-leave', label: 'Submit Leave', icon: 'fas fa-plus-circle' },
    { path: '/grievances', label: 'My Grievances', icon: 'fas fa-comments' },
    { path: '/submit-grievance', label: 'Submit Grievance', icon: 'fas fa-exclamation-triangle' },
    { path: '/attendance', label: 'My Attendance', icon: 'fas fa-check-circle' }
  ];

  const wardenNavItems = [
    { path: '/dashboard', label: 'Dashboard', icon: 'fas fa-tachometer-alt' },
    { path: '/manage-leaves', label: 'Manage Leaves', icon: 'fas fa-calendar-check' },
    { path: '/manage-grievances', label: 'Manage Grievances', icon: 'fas fa-comments' },
    { path: '/manage-attendance', label: 'Manage Attendance', icon: 'fas fa-user-check' },
    { path: '/students', label: 'Students', icon: 'fas fa-users' }
  ];

  const navItems = user?.role === 'student' ? studentNavItems : wardenNavItems;

  return (
    <div className="d-flex">
      {/* Sidebar */}
      <nav className={`sidebar d-md-flex flex-column ${sidebarOpen ? 'show' : ''}`}>
        <div className="p-3">
          <h4 className="text-white mb-0">
            <i className="fas fa-building me-2"></i>
            Hostel System
          </h4>
        </div>
        
        <ul className="nav flex-column flex-grow-1">
          {navItems.map((item) => (
            <li className="nav-item" key={item.path}>
              <Link
                to={item.path}
                className={`nav-link ${isActive(item.path) ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                <i className={`${item.icon} me-3`}></i>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        
        <div className="p-3 border-top border-light">
          <div className="text-white mb-3">
            <div className="d-flex align-items-center">
              <i className="fas fa-user-circle fa-2x me-3"></i>
              <div>
                <div className="fw-bold">{user?.profile?.firstName} {user?.profile?.lastName}</div>
                <small className="text-light">{user?.role}</small>
              </div>
            </div>
          </div>
          <button
            onClick={logout}
            className="btn btn-outline-light btn-sm w-100"
          >
            <i className="fas fa-sign-out-alt me-2"></i>
            Logout
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex-grow-1 main-content">
        {/* Top Navbar */}
        <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom">
          <div className="container-fluid">
            <button
              className="btn btn-outline-primary d-md-none me-3"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <i className="fas fa-bars"></i>
            </button>
            
            <span className="navbar-brand mb-0 h1">
              {navItems.find(item => isActive(item.path))?.label || 'Dashboard'}
            </span>
            
            <div className="ms-auto d-flex align-items-center">
              <span className="text-muted me-3">
                Welcome, {user?.profile?.firstName}!
              </span>
              <span className="badge bg-primary">
                {user?.role === 'student' ? `${user?.profile?.year} Year` : `${user?.profile?.wardenOf} Year Warden`}
              </span>
            </div>
          </div>
        </nav>

        {/* Page Content */}
        <main className="p-4">
          <Outlet />
        </main>
      </div>

      {/* Sidebar Overlay for Mobile */}
      {sidebarOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 bg-dark opacity-50 d-md-none"
          style={{ zIndex: 1040 }}
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}
    </div>
  );
};

export default Layout;