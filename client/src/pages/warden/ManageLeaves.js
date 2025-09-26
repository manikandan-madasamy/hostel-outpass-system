import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ManageLeaves = () => {
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [statusFilter, setStatusFilter] = useState('pending');
  const [remarks, setRemarks] = useState('');
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    total: 0
  });

  useEffect(() => {
    fetchLeaveRequests();
  }, [statusFilter, pagination.currentPage]);

  const fetchLeaveRequests = async () => {
    try {
      const response = await axios.get('/api/leave/all', {
        params: { 
          status: statusFilter,
          page: pagination.currentPage,
          limit: 10
        }
      });
      setLeaveRequests(response.data.leaveRequests);
      setPagination({
        currentPage: response.data.currentPage,
        totalPages: response.data.totalPages,
        total: response.data.total
      });
    } catch (error) {
      console.error('Error fetching leave requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateLeaveStatus = async (leaveId, status) => {
    setUpdating(true);
    try {
      await axios.patch(`/api/leave/${leaveId}/status`, {
        status,
        remarks
      });
      
      // Refresh the list
      fetchLeaveRequests();
      setSelectedRequest(null);
      setRemarks('');
    } catch (error) {
      console.error('Error updating leave status:', error);
    } finally {
      setUpdating(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusClasses = {
      pending: 'status-badge status-pending',
      approved: 'status-badge status-approved',
      rejected: 'status-badge status-rejected'
    };
    return statusClasses[status] || 'status-badge';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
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
          React.createElement('i', { className: 'fas fa-calendar-check me-3' }),
          'Manage Leave Requests'
        ),
        React.createElement('p', { className: 'text-muted mb-0' }, 
          'Review and manage student leave requests'
        )
      )
    ),

    // Status Filter
    React.createElement('div', { className: 'row mb-4' },
      React.createElement('div', { className: 'col-md-6' },
        React.createElement('div', { className: 'card' },
          React.createElement('div', { className: 'card-body' },
            React.createElement('label', { className: 'form-label' }, 'Filter by Status'),
            React.createElement('select', {
              className: 'form-select',
              value: statusFilter,
              onChange: (e) => {
                setStatusFilter(e.target.value);
                setPagination(prev => ({ ...prev, currentPage: 1 }));
              }
            },
              React.createElement('option', { value: 'pending' }, 'Pending'),
              React.createElement('option', { value: 'approved' }, 'Approved'),
              React.createElement('option', { value: 'rejected' }, 'Rejected'),
              React.createElement('option', { value: 'all' }, 'All')
            )
          )
        )
      ),
      React.createElement('div', { className: 'col-md-6' },
        React.createElement('div', { className: 'card' },
          React.createElement('div', { className: 'card-body text-center' },
            React.createElement('h4', null, pagination.total),
            React.createElement('small', { className: 'text-muted' }, 
              `${statusFilter === 'all' ? 'Total' : statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)} Requests`
            )
          )
        )
      )
    ),

    React.createElement('div', { className: 'row' },
      React.createElement('div', { className: 'col-lg-7' },
        React.createElement('div', { className: 'card' },
          React.createElement('div', { className: 'card-header' },
            React.createElement('h5', { className: 'mb-0' },
              React.createElement('i', { className: 'fas fa-list me-2' }),
              'Leave Requests'
            )
          ),
          React.createElement('div', { className: 'card-body' },
            leaveRequests.length === 0 
              ? React.createElement('div', { className: 'text-center py-4' },
                  React.createElement('i', { className: 'fas fa-inbox fa-3x text-muted mb-3' }),
                  React.createElement('h5', null, 'No Leave Requests'),
                  React.createElement('p', { className: 'text-muted' }, 
                    `No ${statusFilter === 'all' ? '' : statusFilter} leave requests found.`
                  )
                )
              : React.createElement('div', { className: 'table-responsive' },
                  React.createElement('table', { className: 'table table-hover' },
                    React.createElement('thead', null,
                      React.createElement('tr', null,
                        React.createElement('th', null, 'Student'),
                        React.createElement('th', null, 'Leave Type'),
                        React.createElement('th', null, 'Duration'),
                        React.createElement('th', null, 'Status'),
                        React.createElement('th', null, 'Action')
                      )
                    ),
                    React.createElement('tbody', null,
                      leaveRequests.map((request) =>
                        React.createElement('tr', { 
                          key: request._id,
                          className: selectedRequest?._id === request._id ? 'table-active' : ''
                        },
                          React.createElement('td', null,
                            React.createElement('div', null,
                              React.createElement('strong', null, 
                                `${request.student.profile.firstName} ${request.student.profile.lastName}`
                              ),
                              React.createElement('br'),
                              React.createElement('small', { className: 'text-muted' }, 
                                request.student.profile.rollNumber
                              )
                            )
                          ),
                          React.createElement('td', null,
                            React.createElement('span', { className: 'badge bg-info' },
                              request.leaveType
                            )
                          ),
                          React.createElement('td', null,
                            React.createElement('div', null,
                              formatDate(request.startDate),
                              React.createElement('br'),
                              React.createElement('small', { className: 'text-muted' }, 
                                `to ${formatDate(request.endDate)}`
                              )
                            )
                          ),
                          React.createElement('td', null,
                            React.createElement('span', {
                              className: getStatusBadge(request.status)
                            }, request.status)
                          ),
                          React.createElement('td', null,
                            React.createElement('button', {
                              className: 'btn btn-sm btn-outline-primary',
                              onClick: () => setSelectedRequest(request)
                            },
                              React.createElement('i', { className: 'fas fa-eye me-1' }),
                              'View'
                            )
                          )
                        )
                      )
                    )
                  )
                ),

            // Pagination
            pagination.totalPages > 1 && React.createElement('nav', { className: 'mt-4' },
              React.createElement('ul', { className: 'pagination justify-content-center' },
                React.createElement('li', {
                  className: `page-item ${pagination.currentPage === 1 ? 'disabled' : ''}`
                },
                  React.createElement('button', {
                    className: 'page-link',
                    onClick: () => setPagination(prev => ({ ...prev, currentPage: prev.currentPage - 1 })),
                    disabled: pagination.currentPage === 1
                  }, 'Previous')
                ),
                Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(page =>
                  React.createElement('li', {
                    key: page,
                    className: `page-item ${pagination.currentPage === page ? 'active' : ''}`
                  },
                    React.createElement('button', {
                      className: 'page-link',
                      onClick: () => setPagination(prev => ({ ...prev, currentPage: page }))
                    }, page)
                  )
                ),
                React.createElement('li', {
                  className: `page-item ${pagination.currentPage === pagination.totalPages ? 'disabled' : ''}`
                },
                  React.createElement('button', {
                    className: 'page-link',
                    onClick: () => setPagination(prev => ({ ...prev, currentPage: prev.currentPage + 1 })),
                    disabled: pagination.currentPage === pagination.totalPages
                  }, 'Next')
                )
              )
            )
          )
        )
      ),

      React.createElement('div', { className: 'col-lg-5' },
        selectedRequest ? React.createElement('div', { className: 'card' },
          React.createElement('div', { className: 'card-header' },
            React.createElement('div', { className: 'd-flex justify-content-between align-items-center' },
              React.createElement('h5', { className: 'mb-0' }, 'Leave Request Details'),
              React.createElement('span', {
                className: getStatusBadge(selectedRequest.status)
              }, selectedRequest.status)
            )
          ),
          React.createElement('div', { className: 'card-body' },
            React.createElement('div', { className: 'mb-3' },
              React.createElement('strong', null, 'Student: '),
              `${selectedRequest.student.profile.firstName} ${selectedRequest.student.profile.lastName}`,
              React.createElement('br'),
              React.createElement('small', { className: 'text-muted' }, 
                `${selectedRequest.student.profile.rollNumber} - ${selectedRequest.student.profile.year} Year`
              )
            ),

            React.createElement('div', { className: 'mb-3' },
              React.createElement('strong', null, 'Leave Type: '),
              React.createElement('span', { className: 'badge bg-info ms-1' },
                selectedRequest.leaveType
              )
            ),

            React.createElement('div', { className: 'mb-3' },
              React.createElement('strong', null, 'Duration: '),
              `${formatDate(selectedRequest.startDate)} to ${formatDate(selectedRequest.endDate)}`
            ),

            React.createElement('div', { className: 'mb-3' },
              React.createElement('strong', null, 'Destination: '),
              selectedRequest.destination
            ),

            React.createElement('div', { className: 'mb-3' },
              React.createElement('strong', null, 'Reason: '),
              React.createElement('div', { className: 'mt-1' }, selectedRequest.reason)
            ),

            React.createElement('div', { className: 'mb-3' },
              React.createElement('strong', null, 'Contact Numbers: '),
              React.createElement('div', null, 
                `Student: ${selectedRequest.contactNumber}`
              ),
              React.createElement('div', null, 
                `Parent: ${selectedRequest.parentContact}`
              )
            ),

            selectedRequest.leaveLetterPath && React.createElement('div', { className: 'mb-3' },
              React.createElement('strong', null, 'Leave Letter: '),
              React.createElement('div', { className: 'mt-2' },
                selectedRequest.leaveLetterPath.endsWith('.pdf') 
                  ? React.createElement('a', {
                      href: `${import.meta.env.PROD ? '' : 'http://localhost:5000'}/${selectedRequest.leaveLetterPath}`,
                      target: '_blank',
                      rel: 'noopener noreferrer',
                      className: 'btn btn-outline-primary btn-sm'
                    },
                      React.createElement('i', { className: 'fas fa-file-pdf me-1' }),
                      'View PDF'
                    )
                  : React.createElement('img', {
                      src: `${import.meta.env.PROD ? '' : 'http://localhost:5000'}/${selectedRequest.leaveLetterPath}`,
                      alt: 'Leave Letter',
                      className: 'file-preview',
                      style: { maxHeight: '200px' }
                    })
              )
            ),

            selectedRequest.status === 'pending' && React.createElement('div', null,
              React.createElement('div', { className: 'mb-3' },
                React.createElement('label', { className: 'form-label' }, 'Remarks (Optional)'),
                React.createElement('textarea', {
                  className: 'form-control',
                  rows: 3,
                  value: remarks,
                  onChange: (e) => setRemarks(e.target.value),
                  placeholder: 'Add any remarks or comments...'
                })
              ),

              React.createElement('div', { className: 'd-grid gap-2' },
                React.createElement('button', {
                  className: 'btn btn-success',
                  onClick: () => updateLeaveStatus(selectedRequest._id, 'approved'),
                  disabled: updating
                },
                  updating ? React.createElement('span', { className: 'loading-spinner me-2' }) : 
                    React.createElement('i', { className: 'fas fa-check me-2' }),
                  'Approve Request'
                ),
                React.createElement('button', {
                  className: 'btn btn-danger',
                  onClick: () => updateLeaveStatus(selectedRequest._id, 'rejected'),
                  disabled: updating
                },
                  updating ? React.createElement('span', { className: 'loading-spinner me-2' }) : 
                    React.createElement('i', { className: 'fas fa-times me-2' }),
                  'Reject Request'
                )
              )
            ),

            selectedRequest.remarks && React.createElement('div', { className: 'alert alert-info mt-3' },
              React.createElement('strong', null, 'Previous Remarks: '),
              selectedRequest.remarks
            )
          )
        ) : React.createElement('div', { className: 'card' },
          React.createElement('div', { className: 'card-body text-center py-5' },
            React.createElement('i', { className: 'fas fa-mouse-pointer fa-3x text-muted mb-3' }),
            React.createElement('h5', null, 'Select a Leave Request'),
            React.createElement('p', { className: 'text-muted' }, 
              'Click on a leave request from the table to view details and take action'
            )
          )
        )
      )
    )
  );
};

export default ManageLeaves;