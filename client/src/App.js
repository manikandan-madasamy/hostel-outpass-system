import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';

// Components
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import Layout from './components/Layout';

// Student Components
import LeaveRequests from './pages/student/LeaveRequests';
import SubmitLeave from './pages/student/SubmitLeave';
import MyGrievances from './pages/student/MyGrievances';
import SubmitGrievance from './pages/student/SubmitGrievance';
import MyAttendance from './pages/student/MyAttendance';

// Warden Components
import ManageLeaves from './pages/warden/ManageLeaves';
import ManageGrievances from './pages/warden/ManageGrievances';
import ManageAttendance from './pages/warden/ManageAttendance';
import Students from './pages/warden/Students';

// Context
import AuthContext from './context/AuthContext';

// Set default axios base URL
axios.defaults.baseURL = process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5000';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      // Verify token and get user data
      axios.get('/api/auth/me')
        .then(response => {
          setUser(response.data.user);
        })
        .catch(error => {
          console.error('Token verification failed:', error);
          localStorage.removeItem('token');
          delete axios.defaults.headers.common['Authorization'];
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  const login = (userData, token) => {
    localStorage.setItem('token', token);
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="text-center">
          <div className="spinner-border text-primary mb-3" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <h5>Loading...</h5>
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      <Router>
        <div className="App">
          <Routes>
            <Route path="/login" element={
              !user ? <Login /> : <Navigate to="/dashboard" replace />
            } />
            <Route path="/register" element={
              !user ? <Register /> : <Navigate to="/dashboard" replace />
            } />
            
            {/* Protected Routes */}
            <Route path="/" element={
              user ? <Layout /> : <Navigate to="/login" replace />
            }>
              <Route path="dashboard" element={<Dashboard />} />
              
              {/* Student Routes */}
              {user?.role === 'student' && (
                <>
                  <Route path="leave-requests" element={<LeaveRequests />} />
                  <Route path="submit-leave" element={<SubmitLeave />} />
                  <Route path="grievances" element={<MyGrievances />} />
                  <Route path="submit-grievance" element={<SubmitGrievance />} />
                  <Route path="attendance" element={<MyAttendance />} />
                </>
              )}
              
              {/* Warden Routes */}
              {user?.role === 'warden' && (
                <>
                  <Route path="manage-leaves" element={<ManageLeaves />} />
                  <Route path="manage-grievances" element={<ManageGrievances />} />
                  <Route path="manage-attendance" element={<ManageAttendance />} />
                  <Route path="students" element={<Students />} />
                </>
              )}
            </Route>
            
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthContext.Provider>
  );
}

export default App;