import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import AuthContext from '../../context/AuthContext.js';

const ManageGrievances = () => {
  const { user } = useContext(AuthContext);
  const [grievances, setGrievances] = useState([]);
  const [selectedGrievance, setSelectedGrievance] = useState(null);
  const [statusFilter, setStatusFilter] = useState('open');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    fetchGrievances();
  }, [statusFilter, categoryFilter]);

  const fetchGrievances = async () => {
    try {
      const response = await axios.get('/api/grievance/all', {
        params: { 
          status: statusFilter,
          category: categoryFilter
        }
      });
      setGrievances(response.data.grievances);
    } catch (error) {
      console.error('Error fetching grievances:', error);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async (grievanceId) => {
    if (!newMessage.trim()) return;

    setSendingMessage(true);
    try {
      await axios.post(`/api/grievance/${grievanceId}/messages`, {
        message: newMessage.trim()
      });

      // Refresh the selected grievance
      const response = await axios.get(`/api/grievance/${grievanceId}`);
      setSelectedGrievance(response.data);
      setNewMessage('');

      // Update the grievance in the list
      setGrievances(prev => 
        prev.map(g => g._id === grievanceId ? response.data : g)
      );
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setSendingMessage(false);
    }
  };

  const updateGrievanceStatus = async (grievanceId, status) => {
    setUpdatingStatus(true);
    try {
      await axios.patch(`/api/grievance/${grievanceId}/status`, { status });
      
      // Refresh grievances
      fetchGrievances();
      
      // Update selected grievance if it's the one being updated
      if (selectedGrievance?._id === grievanceId) {
        const response = await axios.get(`/api/grievance/${grievanceId}`);
        setSelectedGrievance(response.data);
      }
    } catch (error) {
      console.error('Error updating grievance status:', error);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusClasses = {
      open: 'status-badge status-open',
      'in-progress': 'status-badge status-in-progress',
      resolved: 'status-badge status-resolved',
      closed: 'status-badge status-closed'
    };
    return statusClasses[status] || 'status-badge';
  };

  const getPriorityBadge = (priority) => {
    const priorityClasses = {
      low: 'badge bg-secondary',
      medium: 'badge bg-primary',
      high: 'badge bg-warning',
      urgent: 'badge bg-danger'
    };
    return priorityClasses[priority] || 'badge bg-secondary';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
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
          React.createElement('i', { className: 'fas fa-comments me-3' }),
          'Manage Grievances'
        ),
        React.createElement('p', { className: 'text-muted mb-0' }, 
          'Review and respond to student grievances'
        )
      )
    ),

    // Filters
    React.createElement('div', { className: 'row mb-4' },
      React.createElement('div', { className: 'col-md-4' },
        React.createElement('div', { className: 'card' },
          React.createElement('div', { className: 'card-body' },
            React.createElement('label', { className: 'form-label' }, 'Filter by Status'),
            React.createElement('select', {
              className: 'form-select',
              value: statusFilter,
              onChange: (e) => setStatusFilter(e.target.value)
            },
              React.createElement('option', { value: 'open' }, 'Open'),
              React.createElement('option', { value: 'in-progress' }, 'In Progress'),
              React.createElement('option', { value: 'resolved' }, 'Resolved'),
              React.createElement('option', { value: 'closed' }, 'Closed'),
              React.createElement('option', { value: 'all' }, 'All')
            )
          )
        )
      ),
      React.createElement('div', { className: 'col-md-4' },
        React.createElement('div', { className: 'card' },
          React.createElement('div', { className: 'card-body' },
            React.createElement('label', { className: 'form-label' }, 'Filter by Category'),
            React.createElement('select', {
              className: 'form-select',
              value: categoryFilter,
              onChange: (e) => setCategoryFilter(e.target.value)
            },
              React.createElement('option', { value: 'all' }, 'All Categories'),
              React.createElement('option', { value: 'mess' }, 'Mess/Food'),
              React.createElement('option', { value: 'facilities' }, 'Facilities'),
              React.createElement('option', { value: 'maintenance' }, 'Maintenance'),
              React.createElement('option', { value: 'security' }, 'Security'),
              React.createElement('option', { value: 'other' }, 'Other')
            )
          )
        )
      ),
      React.createElement('div', { className: 'col-md-4' },
        React.createElement('div', { className: 'card' },
          React.createElement('div', { className: 'card-body text-center' },
            React.createElement('h4', null, grievances.length),
            React.createElement('small', { className: 'text-muted' }, 
              `${statusFilter === 'all' ? 'Total' : statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1).replace('-', ' ')} Grievances`
            )
          )
        )
      )
    ),

    React.createElement('div', { className: 'row' },
      React.createElement('div', { className: 'col-lg-6' },
        React.createElement('div', { className: 'card' },
          React.createElement('div', { className: 'card-header' },
            React.createElement('h5', { className: 'mb-0' },
              React.createElement('i', { className: 'fas fa-list me-2' }),
              'Grievance List'
            )
          ),
          React.createElement('div', { className: 'card-body p-0' },
            grievances.length === 0 
              ? React.createElement('div', { className: 'text-center py-4' },
                  React.createElement('i', { className: 'fas fa-inbox fa-3x text-muted mb-3' }),
                  React.createElement('h5', null, 'No Grievances Found'),
                  React.createElement('p', { className: 'text-muted' }, 
                    `No ${statusFilter === 'all' ? '' : statusFilter} grievances found.`
                  )
                )
              : React.createElement('div', { className: 'list-group list-group-flush' },
                  grievances.map((grievance) =>
                    React.createElement('div', {
                      key: grievance._id,
                      className: `list-group-item list-group-item-action cursor-pointer ${
                        selectedGrievance?._id === grievance._id ? 'active' : ''
                      }`,
                      onClick: () => setSelectedGrievance(grievance)
                    },
                      React.createElement('div', { className: 'd-flex w-100 justify-content-between' },
                        React.createElement('h6', { className: 'mb-1' }, grievance.subject),
                        React.createElement('small', null, formatDate(grievance.createdAt))
                      ),
                      React.createElement('div', { className: 'd-flex justify-content-between align-items-center mb-2' },
                        React.createElement('div', null,
                          React.createElement('strong', null, 
                            `${grievance.student.profile.firstName} ${grievance.student.profile.lastName}`
                          ),
                          React.createElement('br'),
                          React.createElement('small', { className: 'text-muted' }, 
                            grievance.student.profile.rollNumber
                          )
                        ),
                        React.createElement('div', { className: 'text-end' },
                          React.createElement('span', {
                            className: getPriorityBadge(grievance.priority)
                          }, grievance.priority.toUpperCase()),
                          React.createElement('br'),
                          React.createElement('span', { className: 'badge bg-info mt-1' },
                            grievance.category
                          )
                        )
                      ),
                      React.createElement('div', { className: 'd-flex justify-content-between align-items-center' },
                        React.createElement('p', { className: 'mb-1' },
                          grievance.description.substring(0, 80),
                          grievance.description.length > 80 ? '...' : ''
                        ),
                        React.createElement('span', {
                          className: getStatusBadge(grievance.status)
                        }, grievance.status.replace('-', ' '))
                      )
                    )
                  )
                )
          )
        )
      ),

      React.createElement('div', { className: 'col-lg-6' },
        selectedGrievance ? React.createElement('div', { className: 'card' },
          React.createElement('div', { className: 'card-header' },
            React.createElement('div', { className: 'd-flex justify-content-between align-items-center' },
              React.createElement('h5', { className: 'mb-0' }, selectedGrievance.subject),
              React.createElement('div', null,
                React.createElement('span', {
                  className: getPriorityBadge(selectedGrievance.priority)
                }, selectedGrievance.priority.toUpperCase()),
                ' ',
                React.createElement('span', {
                  className: getStatusBadge(selectedGrievance.status)
                }, selectedGrievance.status.replace('-', ' '))
              )
            )
          ),
          React.createElement('div', { className: 'card-body' },
            React.createElement('div', { className: 'mb-3' },
              React.createElement('strong', null, 'Student: '),
              `${selectedGrievance.student.profile.firstName} ${selectedGrievance.student.profile.lastName}`,
              React.createElement('br'),
              React.createElement('small', { className: 'text-muted' }, 
                `${selectedGrievance.student.profile.rollNumber} - ${selectedGrievance.student.profile.year} Year`
              )
            ),

            React.createElement('div', { className: 'mb-3' },
              React.createElement('strong', null, 'Category: '),
              React.createElement('span', { className: 'badge bg-info' },
                selectedGrievance.category
              )
            ),

            React.createElement('div', { className: 'mb-4' },
              React.createElement('strong', null, 'Description:'),
              React.createElement('p', { className: 'mt-2' }, selectedGrievance.description)
            ),

            // Status Update Buttons
            selectedGrievance.status !== 'closed' && React.createElement('div', { className: 'mb-3' },
              React.createElement('strong', null, 'Update Status:'),
              React.createElement('div', { className: 'btn-group w-100 mt-2' },
                React.createElement('button', {
                  className: `btn btn-sm ${selectedGrievance.status === 'in-progress' ? 'btn-primary' : 'btn-outline-primary'}`,
                  onClick: () => updateGrievanceStatus(selectedGrievance._id, 'in-progress'),
                  disabled: updatingStatus
                }, 'In Progress'),
                React.createElement('button', {
                  className: `btn btn-sm ${selectedGrievance.status === 'resolved' ? 'btn-success' : 'btn-outline-success'}`,
                  onClick: () => updateGrievanceStatus(selectedGrievance._id, 'resolved'),
                  disabled: updatingStatus
                }, 'Resolved'),
                React.createElement('button', {
                  className: `btn btn-sm ${selectedGrievance.status === 'closed' ? 'btn-secondary' : 'btn-outline-secondary'}`,
                  onClick: () => updateGrievanceStatus(selectedGrievance._id, 'closed'),
                  disabled: updatingStatus
                }, 'Closed')
              )
            ),

            React.createElement('div', { className: 'chat-container mb-3' },
              React.createElement('h6', null, 'Messages:'),
              selectedGrievance.messages.map((message, index) =>
                React.createElement('div', {
                  key: index,
                  className: `message-bubble ${
                    message.sender._id === user.id ? 'message-sent' : 'message-received'
                  }`
                },
                  React.createElement('div', { className: 'message-content' },
                    React.createElement('p', { className: 'mb-1' }, message.message),
                    React.createElement('small', {
                      className: message.sender._id === user.id ? 'text-light' : 'text-muted'
                    },
                      `${message.sender.profile.firstName} ${message.sender.profile.lastName} (${message.sender.role}) - ${formatDate(message.timestamp)}`
                    )
                  )
                )
              )
            ),

            selectedGrievance.status !== 'closed' && React.createElement('div', { className: 'input-group' },
              React.createElement('input', {
                type: 'text',
                className: 'form-control',
                placeholder: 'Type your response...',
                value: newMessage,
                onChange: (e) => setNewMessage(e.target.value),
                onKeyPress: (e) => {
                  if (e.key === 'Enter') {
                    sendMessage(selectedGrievance._id);
                  }
                },
                disabled: sendingMessage
              }),
              React.createElement('button', {
                className: 'btn btn-primary',
                type: 'button',
                onClick: () => sendMessage(selectedGrievance._id),
                disabled: sendingMessage || !newMessage.trim()
              },
                sendingMessage ? React.createElement('span', { className: 'loading-spinner' })
                  : React.createElement('i', { className: 'fas fa-paper-plane' })
              )
            )
          )
        ) : React.createElement('div', { className: 'card' },
          React.createElement('div', { className: 'card-body text-center py-5' },
            React.createElement('i', { className: 'fas fa-mouse-pointer fa-3x text-muted mb-3' }),
            React.createElement('h5', null, 'Select a Grievance'),
            React.createElement('p', { className: 'text-muted' }, 
              'Click on a grievance from the list to view details and respond'
            )
          )
        )
      )
    )
  );
};

export default ManageGrievances;