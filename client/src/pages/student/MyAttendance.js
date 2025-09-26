import React, { useState, useEffect } from 'react';
import axios from 'axios';

const MyAttendance = () => {
  const [attendance, setAttendance] = useState([]);
  const [stats, setStats] = useState({});
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAttendance();
    fetchStats();
  }, [selectedMonth, selectedYear]);

  const fetchAttendance = async () => {
    try {
      const response = await axios.get('/api/attendance/my-attendance', {
        params: { month: selectedMonth, year: selectedYear }
      });
      setAttendance(response.data);
    } catch (error) {
      console.error('Error fetching attendance:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get('/api/attendance/stats', {
        params: { month: selectedMonth, year: selectedYear }
      });
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const getStatusBadge = (status) => {
    const statusClasses = {
      present: 'badge bg-success',
      absent: 'badge bg-danger',
      'on-leave': 'badge bg-warning'
    };
    return statusClasses[status] || 'badge bg-secondary';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const months = [
    { value: 1, label: 'January' },
    { value: 2, label: 'February' },
    { value: 3, label: 'March' },
    { value: 4, label: 'April' },
    { value: 5, label: 'May' },
    { value: 6, label: 'June' },
    { value: 7, label: 'July' },
    { value: 8, label: 'August' },
    { value: 9, label: 'September' },
    { value: 10, label: 'October' },
    { value: 11, label: 'November' },
    { value: 12, label: 'December' }
  ];

  const years = [2024, 2025, 2026, 2027];

  const totalRecords = stats.present + stats.absent + stats.onLeave;
  const attendancePercentage = totalRecords > 0 
    ? ((stats.present / totalRecords) * 100).toFixed(1)
    : 0;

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
          React.createElement('i', { className: 'fas fa-check-circle me-3' }),
          'My Attendance'
        ),
        React.createElement('p', { className: 'text-muted mb-0' }, 
          'View your attendance records and statistics'
        )
      )
    ),

    // Filters
    React.createElement('div', { className: 'row mb-4' },
      React.createElement('div', { className: 'col-md-4' },
        React.createElement('div', { className: 'card' },
          React.createElement('div', { className: 'card-body' },
            React.createElement('div', { className: 'row' },
              React.createElement('div', { className: 'col-6' },
                React.createElement('label', { className: 'form-label' }, 'Month'),
                React.createElement('select', {
                  className: 'form-select',
                  value: selectedMonth,
                  onChange: (e) => setSelectedMonth(parseInt(e.target.value))
                },
                  months.map(month =>
                    React.createElement('option', {
                      key: month.value,
                      value: month.value
                    }, month.label)
                  )
                )
              ),
              React.createElement('div', { className: 'col-6' },
                React.createElement('label', { className: 'form-label' }, 'Year'),
                React.createElement('select', {
                  className: 'form-select',
                  value: selectedYear,
                  onChange: (e) => setSelectedYear(parseInt(e.target.value))
                },
                  years.map(year =>
                    React.createElement('option', {
                      key: year,
                      value: year
                    }, year)
                  )
                )
              )
            )
          )
        )
      ),
      React.createElement('div', { className: 'col-md-8' },
        React.createElement('div', { className: 'row' },
          React.createElement('div', { className: 'col-3' },
            React.createElement('div', { className: 'card text-center' },
              React.createElement('div', { className: 'card-body' },
                React.createElement('h4', { className: 'text-success' }, stats.present || 0),
                React.createElement('small', { className: 'text-muted' }, 'Present')
              )
            )
          ),
          React.createElement('div', { className: 'col-3' },
            React.createElement('div', { className: 'card text-center' },
              React.createElement('div', { className: 'card-body' },
                React.createElement('h4', { className: 'text-danger' }, stats.absent || 0),
                React.createElement('small', { className: 'text-muted' }, 'Absent')
              )
            )
          ),
          React.createElement('div', { className: 'col-3' },
            React.createElement('div', { className: 'card text-center' },
              React.createElement('div', { className: 'card-body' },
                React.createElement('h4', { className: 'text-warning' }, stats.onLeave || 0),
                React.createElement('small', { className: 'text-muted' }, 'On Leave')
              )
            )
          ),
          React.createElement('div', { className: 'col-3' },
            React.createElement('div', { className: 'card text-center' },
              React.createElement('div', { className: 'card-body' },
                React.createElement('h4', { className: 'text-primary' }, `${attendancePercentage}%`),
                React.createElement('small', { className: 'text-muted' }, 'Attendance')
              )
            )
          )
        )
      )
    ),

    // Attendance Records
    React.createElement('div', { className: 'card' },
      React.createElement('div', { className: 'card-header' },
        React.createElement('h5', { className: 'mb-0' },
          React.createElement('i', { className: 'fas fa-calendar-check me-2' }),
          'Attendance Records'
        )
      ),
      React.createElement('div', { className: 'card-body' },
        attendance.length === 0 
          ? React.createElement('div', { className: 'text-center py-4' },
              React.createElement('i', { className: 'fas fa-calendar-times fa-3x text-muted mb-3' }),
              React.createElement('h5', null, 'No Attendance Records'),
              React.createElement('p', { className: 'text-muted' }, 
                'No attendance records found for the selected month and year.'
              )
            )
          : React.createElement('div', { className: 'table-responsive' },
              React.createElement('table', { className: 'table table-striped' },
                React.createElement('thead', null,
                  React.createElement('tr', null,
                    React.createElement('th', null, 'Date'),
                    React.createElement('th', null, 'Status'),
                    React.createElement('th', null, 'Marked By'),
                    React.createElement('th', null, 'Remarks'),
                    React.createElement('th', null, 'Leave Request')
                  )
                ),
                React.createElement('tbody', null,
                  attendance.map((record) =>
                    React.createElement('tr', { key: record._id },
                      React.createElement('td', null, formatDate(record.date)),
                      React.createElement('td', null,
                        React.createElement('span', {
                          className: getStatusBadge(record.status)
                        }, record.status.replace('-', ' ').toUpperCase())
                      ),
                      React.createElement('td', null, 
                        record.markedBy ? 
                          `${record.markedBy.profile.firstName} ${record.markedBy.profile.lastName}` 
                          : 'System'
                      ),
                      React.createElement('td', null, record.remarks || '-'),
                      React.createElement('td', null,
                        record.leaveRequest ? React.createElement('span', {
                          className: 'badge bg-info'
                        }, record.leaveRequest.leaveType) : '-'
                      )
                    )
                  )
                )
              )
            )
      )
    )
  );
};

export default MyAttendance;