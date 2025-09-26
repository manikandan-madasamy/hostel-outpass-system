import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import AuthContext from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const response = await axios.get('/api/user/dashboard-stats');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="row mb-4">
        <div className="col">
          <h2 className="mb-0">
            <i className="fas fa-tachometer-alt me-3"></i>
            Dashboard
          </h2>
          <p className="text-muted mb-0">Welcome back, {user?.profile?.firstName}!</p>
        </div>
      </div>

      {user?.role === 'student' ? (
        <StudentDashboard stats={stats} user={user} />
      ) : (
        <WardenDashboard stats={stats} user={user} />
      )}
    </div>
  );
};

const StudentDashboard = ({ stats, user }) => {
  const attendancePercentage = stats.totalDaysInMonth > 0 
    ? ((stats.monthlyAttendance / stats.totalDaysInMonth) * 100).toFixed(1)
    : 0;

  return (
    <>
      <div className="row mb-4">
        <div className="col-md-3 mb-3">
          <div className="stats-card text-center">
            <i className="stats-icon fas fa-calendar-alt mb-3"></i>
            <h3 className="mb-1">{stats.totalLeaveRequests || 0}</h3>
            <p className="mb-0">Total Leave Requests</p>
          </div>
        </div>
        <div className="col-md-3 mb-3">
          <div className="stats-card text-center bg-warning">
            <i className="stats-icon fas fa-clock mb-3"></i>
            <h3 className="mb-1">{stats.pendingLeaveRequests || 0}</h3>
            <p className="mb-0">Pending Requests</p>
          </div>
        </div>
        <div className="col-md-3 mb-3">
          <div className="stats-card text-center bg-info">
            <i className="stats-icon fas fa-comments mb-3"></i>
            <h3 className="mb-1">{stats.totalGrievances || 0}</h3>
            <p className="mb-0">Total Grievances</p>
          </div>
        </div>
        <div className="col-md-3 mb-3">
          <div className="stats-card text-center bg-success">
            <i className="stats-icon fas fa-check-circle mb-3"></i>
            <h3 className="mb-1">{attendancePercentage}%</h3>
            <p className="mb-0">This Month's Attendance</p>
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col-md-8">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">
                <i className="fas fa-info-circle me-2"></i>
                Student Information
              </h5>
            </div>
            <div className="card-body">
              <div className="row">
                <div className="col-md-6">
                  <p><strong>Name:</strong> {user?.profile?.firstName} {user?.profile?.lastName}</p>
                  <p><strong>Roll Number:</strong> {user?.profile?.rollNumber}</p>
                  <p><strong>Year:</strong> {user?.profile?.year}</p>
                </div>
                <div className="col-md-6">
                  <p><strong>Department:</strong> {user?.profile?.department}</p>
                  <p><strong>Room Number:</strong> {user?.profile?.roomNumber}</p>
                  <p><strong>Phone:</strong> {user?.profile?.phoneNumber}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">
                <i className="fas fa-exclamation-triangle me-2"></i>
                Quick Actions
              </h5>
            </div>
            <div className="card-body">
              <div className="d-grid gap-2">
                <a href="/submit-leave" className="btn btn-primary">
                  <i className="fas fa-plus-circle me-2"></i>
                  Submit Leave Request
                </a>
                <a href="/submit-grievance" className="btn btn-outline-primary">
                  <i className="fas fa-exclamation-triangle me-2"></i>
                  Submit Grievance
                </a>
                <a href="/attendance" className="btn btn-outline-info">
                  <i className="fas fa-check-circle me-2"></i>
                  View Attendance
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

const WardenDashboard = ({ stats, user }) => {
  return (
    <>
      <div className="row mb-4">
        <div className="col-md-3 mb-3">
          <div className="stats-card text-center">
            <i className="stats-icon fas fa-users mb-3"></i>
            <h3 className="mb-1">{stats.totalStudents || 0}</h3>
            <p className="mb-0">Total Students</p>
          </div>
        </div>
        <div className="col-md-3 mb-3">
          <div className="stats-card text-center bg-warning">
            <i className="stats-icon fas fa-clock mb-3"></i>
            <h3 className="mb-1">{stats.pendingLeaveRequests || 0}</h3>
            <p className="mb-0">Pending Leave Requests</p>
          </div>
        </div>
        <div className="col-md-3 mb-3">
          <div className="stats-card text-center bg-info">
            <i className="stats-icon fas fa-comments mb-3"></i>
            <h3 className="mb-1">{stats.totalGrievances || 0}</h3>
            <p className="mb-0">Total Grievances</p>
          </div>
        </div>
        <div className="col-md-3 mb-3">
          <div className="stats-card text-center bg-danger">
            <i className="stats-icon fas fa-exclamation-circle mb-3"></i>
            <h3 className="mb-1">{stats.openGrievances || 0}</h3>
            <p className="mb-0">Open Grievances</p>
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col-md-8">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">
                <i className="fas fa-info-circle me-2"></i>
                Warden Information
              </h5>
            </div>
            <div className="card-body">
              <div className="row">
                <div className="col-md-6">
                  <p><strong>Name:</strong> {user?.profile?.firstName} {user?.profile?.lastName}</p>
                  <p><strong>Designation:</strong> {user?.profile?.designation}</p>
                  <p><strong>Warden of:</strong> {user?.profile?.wardenOf} Year</p>
                </div>
                <div className="col-md-6">
                  <p><strong>Email:</strong> {user?.email}</p>
                  <p><strong>Phone:</strong> {user?.profile?.phoneNumber}</p>
                  <p><strong>Username:</strong> {user?.username}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">
                <i className="fas fa-tasks me-2"></i>
                Quick Actions
              </h5>
            </div>
            <div className="card-body">
              <div className="d-grid gap-2">
                <a href="/manage-leaves" className="btn btn-primary">
                  <i className="fas fa-calendar-check me-2"></i>
                  Manage Leave Requests
                </a>
                <a href="/manage-grievances" className="btn btn-outline-primary">
                  <i className="fas fa-comments me-2"></i>
                  Manage Grievances
                </a>
                <a href="/manage-attendance" className="btn btn-outline-info">
                  <i className="fas fa-user-check me-2"></i>
                  Mark Attendance
                </a>
                <a href="/students" className="btn btn-outline-success">
                  <i className="fas fa-users me-2"></i>
                  View Students
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Dashboard;