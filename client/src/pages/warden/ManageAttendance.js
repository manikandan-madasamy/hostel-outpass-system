import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ManageAttendance = () => {
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [bulkStatus, setBulkStatus] = useState('present');
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(false);

  useEffect(() => {
    fetchStudents();
  }, []);

  useEffect(() => {
    if (selectedDate) {
      fetchAttendance();
    }
  }, [selectedDate]);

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

  const fetchAttendance = async () => {
    try {
      const response = await axios.get('/api/attendance/all', {
        params: { date: selectedDate }
      });
      setAttendance(response.data.attendance);
    } catch (error) {
      console.error('Error fetching attendance:', error);
    }
  };

  const markAttendance = async (studentId, status, remarks = '') => {
    setMarking(true);
    try {
      await axios.post('/api/attendance/mark', {
        studentId,
        date: selectedDate,
        status,
        remarks
      });
      
      // Refresh attendance
      fetchAttendance();
    } catch (error) {
      console.error('Error marking attendance:', error);
    } finally {
      setMarking(false);
    }
  };

  const markBulkAttendance = async () => {
    setMarking(true);
    try {
      const promises = students.map(student => 
        axios.post('/api/attendance/mark', {
          studentId: student._id,
          date: selectedDate,
          status: bulkStatus,
          remarks: 'Bulk marked'
        })
      );
      
      await Promise.all(promises);
      fetchAttendance();
    } catch (error) {
      console.error('Error in bulk marking:', error);
    } finally {
      setMarking(false);
    }
  };

  const getAttendanceForStudent = (studentId) => {
    return attendance.find(att => att.student._id === studentId);
  };

  const getStatusBadge = (status) => {
    const statusClasses = {
      present: 'badge bg-success',
      absent: 'badge bg-danger',
      'on-leave': 'badge bg-warning'
    };
    return statusClasses[status] || 'badge bg-secondary';
  };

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
          React.createElement('i', { className: 'fas fa-user-check me-3' }),
          'Manage Attendance'
        ),
        React.createElement('p', { className: 'text-muted mb-0' }, 
          'Mark and manage student attendance records'
        )
      )
    ),

    // Controls
    React.createElement('div', { className: 'row mb-4' },
      React.createElement('div', { className: 'col-md-4' },
        React.createElement('div', { className: 'card' },
          React.createElement('div', { className: 'card-body' },
            React.createElement('label', { className: 'form-label' }, 'Select Date'),
            React.createElement('input', {
              type: 'date',
              className: 'form-control',
              value: selectedDate,
              onChange: (e) => setSelectedDate(e.target.value),
              max: new Date().toISOString().split('T')[0]
            })
          )
        )
      ),
      React.createElement('div', { className: 'col-md-4' },
        React.createElement('div', { className: 'card' },
          React.createElement('div', { className: 'card-body' },
            React.createElement('label', { className: 'form-label' }, 'Bulk Mark All As'),
            React.createElement('div', { className: 'd-flex' },
              React.createElement('select', {
                className: 'form-select me-2',
                value: bulkStatus,
                onChange: (e) => setBulkStatus(e.target.value)
              },
                React.createElement('option', { value: 'present' }, 'Present'),
                React.createElement('option', { value: 'absent' }, 'Absent')
              ),
              React.createElement('button', {
                className: 'btn btn-outline-primary',
                onClick: markBulkAttendance,
                disabled: marking
              },
                marking ? React.createElement('span', { className: 'loading-spinner' })
                  : React.createElement('i', { className: 'fas fa-check-double' })
              )
            )
          )
        )
      ),
      React.createElement('div', { className: 'col-md-4' },
        React.createElement('div', { className: 'card' },
          React.createElement('div', { className: 'card-body text-center' },
            React.createElement('h4', null, students.length),
            React.createElement('small', { className: 'text-muted' }, 'Total Students'),
            React.createElement('br'),
            React.createElement('small', { className: 'text-success' }, 
              `${attendance.filter(a => a.status === 'present').length} Present`
            ),
            ' • ',
            React.createElement('small', { className: 'text-danger' }, 
              `${attendance.filter(a => a.status === 'absent').length} Absent`
            )
          )
        )
      )
    ),

    // Student List
    React.createElement('div', { className: 'card' },
      React.createElement('div', { className: 'card-header' },
        React.createElement('h5', { className: 'mb-0' },
          React.createElement('i', { className: 'fas fa-users me-2' }),
          `Attendance for ${new Date(selectedDate).toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}`
        )
      ),
      React.createElement('div', { className: 'card-body' },
        students.length === 0 
          ? React.createElement('div', { className: 'text-center py-4' },
              React.createElement('i', { className: 'fas fa-users fa-3x text-muted mb-3' }),
              React.createElement('h5', null, 'No Students Found'),
              React.createElement('p', { className: 'text-muted' }, 
                'No students are assigned to your year group.'
              )
            )
          : React.createElement('div', { className: 'table-responsive' },
              React.createElement('table', { className: 'table table-hover' },
                React.createElement('thead', null,
                  React.createElement('tr', null,
                    React.createElement('th', null, 'Student'),
                    React.createElement('th', null, 'Roll Number'),
                    React.createElement('th', null, 'Room'),
                    React.createElement('th', null, 'Status'),
                    React.createElement('th', null, 'Actions'),
                    React.createElement('th', null, 'Remarks')
                  )
                ),
                React.createElement('tbody', null,
                  students.map((student) => {
                    const studentAttendance = getAttendanceForStudent(student._id);
                    return React.createElement('tr', { key: student._id },
                      React.createElement('td', null,
                        React.createElement('div', null,
                          React.createElement('strong', null, 
                            `${student.profile.firstName} ${student.profile.lastName}`
                          ),
                          React.createElement('br'),
                          React.createElement('small', { className: 'text-muted' }, 
                            student.profile.department
                          )
                        )
                      ),
                      React.createElement('td', null, student.profile.rollNumber),
                      React.createElement('td', null, student.profile.roomNumber),
                      React.createElement('td', null,
                        studentAttendance 
                          ? React.createElement('span', {
                              className: getStatusBadge(studentAttendance.status)
                            }, studentAttendance.status.replace('-', ' ').toUpperCase())
                          : React.createElement('span', { className: 'badge bg-secondary' }, 'NOT MARKED')
                      ),
                      React.createElement('td', null,
                        React.createElement('div', { className: 'btn-group btn-group-sm' },
                          React.createElement('button', {
                            className: 'btn btn-outline-success',
                            onClick: () => markAttendance(student._id, 'present'),
                            disabled: marking,
                            title: 'Mark Present'
                          },
                            React.createElement('i', { className: 'fas fa-check' })
                          ),
                          React.createElement('button', {
                            className: 'btn btn-outline-danger',
                            onClick: () => markAttendance(student._id, 'absent'),
                            disabled: marking,
                            title: 'Mark Absent'
                          },
                            React.createElement('i', { className: 'fas fa-times' })
                          ),
                          React.createElement('button', {
                            className: 'btn btn-outline-warning',
                            onClick: () => markAttendance(student._id, 'on-leave', 'On approved leave'),
                            disabled: marking,
                            title: 'Mark On Leave'
                          },
                            React.createElement('i', { className: 'fas fa-calendar-alt' })
                          )
                        )
                      ),
                      React.createElement('td', null,
                        React.createElement('small', { className: 'text-muted' },
                          studentAttendance?.remarks || '-'
                        )
                      )
                    );
                  })
                )
              )
            )
      )
    )
  );
};

export default ManageAttendance;