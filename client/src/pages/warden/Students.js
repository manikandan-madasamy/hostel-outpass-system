import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Students = () => {
  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchStudents();
    fetchStats();
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await axios.get('/api/user/students');
      setStudents(response.data);
    } catch (error) {
      console.error('Error fetching students:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get('/api/attendance/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const filteredStudents = students.filter(student => 
    student.profile.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.profile.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.profile.rollNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.profile.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return React.createElement('div', {
      className: 'd-flex justify-content-center align-items-center',
      style: { minHeight: '400px' }
    },
      React.createElement('div', {
        className: 'spinner-border text-primary',
        role: 'status'
      },
        React.createElement('span', { className: 'visually-hidden' }, 'Loading...')
      )
    );
  }

  return React.createElement('div', null,
    React.createElement('div', { className: 'row mb-4' },
      React.createElement('div', { className: 'col' },
        React.createElement('h2', { className: 'mb-0' },
          React.createElement('i', { className: 'fas fa-users me-3' }),
          'Students'
        ),
        React.createElement('p', { className: 'text-muted mb-0' }, 
          'Manage students in your assigned year'
        )
      )
    ),

    // Stats Cards
    React.createElement('div', { className: 'row mb-4' },
      React.createElement('div', { className: 'col-md-3' },
        React.createElement('div', { className: 'card text-center' },
          React.createElement('div', { className: 'card-body' },
            React.createElement('i', { className: 'fas fa-users fa-2x text-primary mb-2' }),
            React.createElement('h4', null, students.length),
            React.createElement('small', { className: 'text-muted' }, 'Total Students')
          )
        )
      ),
      React.createElement('div', { className: 'col-md-3' },
        React.createElement('div', { className: 'card text-center' },
          React.createElement('div', { className: 'card-body' },
            React.createElement('i', { className: 'fas fa-check-circle fa-2x text-success mb-2' }),
            React.createElement('h4', null, stats.present || 0),
            React.createElement('small', { className: 'text-muted' }, 'Present Today')
          )
        )
      ),
      React.createElement('div', { className: 'col-md-3' },
        React.createElement('div', { className: 'card text-center' },
          React.createElement('div', { className: 'card-body' },
            React.createElement('i', { className: 'fas fa-times-circle fa-2x text-danger mb-2' }),
            React.createElement('h4', null, stats.absent || 0),
            React.createElement('small', { className: 'text-muted' }, 'Absent Today')
          )
        )
      ),
      React.createElement('div', { className: 'col-md-3' },
        React.createElement('div', { className: 'card text-center' },
          React.createElement('div', { className: 'card-body' },
            React.createElement('i', { className: 'fas fa-calendar-alt fa-2x text-warning mb-2' }),
            React.createElement('h4', null, stats.onLeave || 0),
            React.createElement('small', { className: 'text-muted' }, 'On Leave Today')
          )
        )
      )
    ),

    // Search and Students List
    React.createElement('div', { className: 'card' },
      React.createElement('div', { className: 'card-header' },
        React.createElement('div', { className: 'row align-items-center' },
          React.createElement('div', { className: 'col' },
            React.createElement('h5', { className: 'mb-0' },
              React.createElement('i', { className: 'fas fa-list me-2' }),
              'Student List'
            )
          ),
          React.createElement('div', { className: 'col-md-4' },
            React.createElement('div', { className: 'input-group' },
              React.createElement('span', { className: 'input-group-text' },
                React.createElement('i', { className: 'fas fa-search' })
              ),
              React.createElement('input', {
                type: 'text',
                className: 'form-control',
                placeholder: 'Search students...',
                value: searchTerm,
                onChange: (e) => setSearchTerm(e.target.value)
              })
            )
          )
        )
      ),
      React.createElement('div', { className: 'card-body' },
        filteredStudents.length === 0 
          ? React.createElement('div', { className: 'text-center py-4' },
              React.createElement('i', { className: 'fas fa-search fa-3x text-muted mb-3' }),
              React.createElement('h5', null, searchTerm ? 'No Students Found' : 'No Students'),
              React.createElement('p', { className: 'text-muted' }, 
                searchTerm 
                  ? `No students match your search "${searchTerm}"`
                  : 'No students are assigned to your year group.'
              )
            )
          : React.createElement('div', { className: 'table-responsive' },
              React.createElement('table', { className: 'table table-hover' },
                React.createElement('thead', null,
                  React.createElement('tr', null,
                    React.createElement('th', null, 'Student'),
                    React.createElement('th', null, 'Roll Number'),
                    React.createElement('th', null, 'Department'),
                    React.createElement('th', null, 'Room'),
                    React.createElement('th', null, 'Contact'),
                    React.createElement('th', null, 'Email')
                  )
                ),
                React.createElement('tbody', null,
                  filteredStudents.map((student) =>
                    React.createElement('tr', { key: student._id },
                      React.createElement('td', null,
                        React.createElement('div', { className: 'd-flex align-items-center' },
                          React.createElement('div', { 
                            className: 'bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-3',
                            style: { width: '40px', height: '40px' }
                          },
                            React.createElement('span', { className: 'fw-bold' },
                              `${student.profile.firstName.charAt(0)}${student.profile.lastName.charAt(0)}`
                            )
                          ),
                          React.createElement('div', null,
                            React.createElement('strong', null, 
                              `${student.profile.firstName} ${student.profile.lastName}`
                            ),
                            React.createElement('br'),
                            React.createElement('small', { className: 'text-muted' }, 
                              `${student.profile.year} Year`
                            )
                          )
                        )
                      ),
                      React.createElement('td', null,
                        React.createElement('span', { className: 'badge bg-secondary' },
                          student.profile.rollNumber
                        )
                      ),
                      React.createElement('td', null, student.profile.department),
                      React.createElement('td', null, student.profile.roomNumber),
                      React.createElement('td', null,
                        React.createElement('a', {
                          href: `tel:${student.profile.phoneNumber}`,
                          className: 'text-decoration-none'
                        },
                          React.createElement('i', { className: 'fas fa-phone me-1' }),
                          student.profile.phoneNumber
                        )
                      ),
                      React.createElement('td', null,
                        React.createElement('a', {
                          href: `mailto:${student.email}`,
                          className: 'text-decoration-none'
                        },
                          React.createElement('i', { className: 'fas fa-envelope me-1' }),
                          student.email
                        )
                      )
                    )
                  )
                )
              )
            )
      )
    ),

    // Quick Actions
    React.createElement('div', { className: 'row mt-4' },
      React.createElement('div', { className: 'col' },
        React.createElement('div', { className: 'card' },
          React.createElement('div', { className: 'card-header' },
            React.createElement('h5', { className: 'mb-0' },
              React.createElement('i', { className: 'fas fa-bolt me-2' }),
              'Quick Actions'
            )
          ),
          React.createElement('div', { className: 'card-body' },
            React.createElement('div', { className: 'row' },
              React.createElement('div', { className: 'col-md-3 mb-2' },
                React.createElement('a', {
                  href: '/manage-attendance',
                  className: 'btn btn-primary w-100'
                },
                  React.createElement('i', { className: 'fas fa-user-check me-2' }),
                  'Mark Attendance'
                )
              ),
              React.createElement('div', { className: 'col-md-3 mb-2' },
                React.createElement('a', {
                  href: '/manage-leaves',
                  className: 'btn btn-success w-100'
                },
                  React.createElement('i', { className: 'fas fa-calendar-check me-2' }),
                  'Review Leave Requests'
                )
              ),
              React.createElement('div', { className: 'col-md-3 mb-2' },
                React.createElement('a', {
                  href: '/manage-grievances',
                  className: 'btn btn-warning w-100'
                },
                  React.createElement('i', { className: 'fas fa-comments me-2' }),
                  'Review Grievances'
                )
              ),
              React.createElement('div', { className: 'col-md-3 mb-2' },
                React.createElement('button', {
                  className: 'btn btn-info w-100',
                  onClick: () => {
                    const data = filteredStudents.map(s => ({
                      name: `${s.profile.firstName} ${s.profile.lastName}`,
                      rollNumber: s.profile.rollNumber,
                      department: s.profile.department,
                      room: s.profile.roomNumber,
                      phone: s.profile.phoneNumber,
                      email: s.email
                    }));
                    
                    const csv = [
                      'Name,Roll Number,Department,Room,Phone,Email',
                      ...data.map(row => Object.values(row).join(','))
                    ].join('\n');
                    
                    const blob = new Blob([csv], { type: 'text/csv' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'students.csv';
                    a.click();
                    URL.revokeObjectURL(url);
                  }
                },
                  React.createElement('i', { className: 'fas fa-download me-2' }),
                  'Export List'
                )
              )
            )
          )
        )
      )
    )
  );
};

export default Students;