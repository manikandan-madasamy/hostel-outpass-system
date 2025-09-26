import React, { useState, useEffect } from 'react';
import axios from 'axios';

const MyGrievances = () => {
  const [grievances, setGrievances] = useState([]);
  const [selectedGrievance, setSelectedGrievance] = useState(null);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sendingMessage, setSendingMessage] = useState(false);

  useEffect(() => {
    fetchGrievances();
  }, []);

  const fetchGrievances = async () => {
    try {
      const response = await axios.get('/api/grievance/my-grievances');
      setGrievances(response.data);
    } catch (error) {
      console.error('Error fetching grievances:', error);
    } finally {
      setLoading(false);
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
      low: 'badge bg-success',
      medium: 'badge bg-warning',
      high: 'badge bg-danger',
      urgent: 'badge bg-dark'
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

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedGrievance) return;

    setSendingMessage(true);
    try {
      const response = await axios.post(`/api/grievance/${selectedGrievance._id}/messages`, {
        message: newMessage.trim()
      });
      
      setSelectedGrievance(response.data);
      setNewMessage('');
      
      // Update grievances list
      setGrievances(prevGrievances =>
        prevGrievances.map(g => 
          g._id === selectedGrievance._id ? response.data : g
        )
      );
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message. Please try again.');
    } finally {
      setSendingMessage(false);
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
            <i className="fas fa-comments me-3"></i>
            My Grievances
          </h2>
          <p className="text-muted mb-0">View and manage your grievances</p>
        </div>
        <div className="col-auto">
          <a href="/submit-grievance" className="btn btn-primary">
            <i className="fas fa-plus me-2"></i>
            Submit New Grievance
          </a>
        </div>
      </div>

      {grievances.length === 0 ? (
        <div className="card">
          <div className="card-body text-center py-5">
            <i className="fas fa-comments fa-3x text-muted mb-3"></i>
            <h5>No Grievances Found</h5>
            <p className="text-muted mb-4">You haven't submitted any grievances yet.</p>
            <a href="/submit-grievance" className="btn btn-primary">
              <i className="fas fa-plus me-2"></i>
              Submit Your First Grievance
            </a>
          </div>
        </div>
      ) : (
        <div className="row">
          <div className="col-lg-4">
            <div className="card">
              <div className="card-header">
                <h6 className="mb-0">Grievances List</h6>
              </div>
              <div className="card-body p-0">
                {grievances.map((grievance) => (
                  <div
                    key={grievance._id}
                    className={`p-3 border-bottom cursor-pointer ${
                      selectedGrievance?._id === grievance._id ? 'bg-light' : ''
                    }`}
                    onClick={() => setSelectedGrievance(grievance)}
                    style={{ cursor: 'pointer' }}
                  >
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <h6 className="mb-0 text-truncate me-2">{grievance.subject}</h6>
                      <span className={getStatusBadge(grievance.status)}>
                        {grievance.status.replace('-', ' ')}
                      </span>
                    </div>
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="text-capitalize">
                        <i className="fas fa-tag me-1"></i>
                        {grievance.category}
                      </span>
                      <span className={getPriorityBadge(grievance.priority)}>
                        {grievance.priority}
                      </span>
                    </div>
                    <small className="text-muted">
                      {formatDate(grievance.createdAt)}
                    </small>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="col-lg-8">
            {selectedGrievance ? (
              <div className="card">
                <div className="card-header">
                  <div className="d-flex justify-content-between align-items-start">
                    <div>
                      <h5 className="mb-1">{selectedGrievance.subject}</h5>
                      <div className="d-flex gap-2 align-items-center">
                        <span className="text-capitalize">
                          <i className="fas fa-tag me-1"></i>
                          {selectedGrievance.category}
                        </span>
                        <span className={getPriorityBadge(selectedGrievance.priority)}>
                          {selectedGrievance.priority}
                        </span>
                        <span className={getStatusBadge(selectedGrievance.status)}>
                          {selectedGrievance.status.replace('-', ' ')}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="card-body">
                  <div className="messages-container mb-4" style={{ maxHeight: '400px', overflowY: 'auto' }}>
                    {selectedGrievance.messages?.map((message, index) => (
                      <div key={index} className={`message-bubble ${
                        message.sender.role === 'student' ? 'message-sent' : 'message-received'
                      }`}>
                        <div className="mb-2">
                          <strong>
                            {message.sender.profile?.firstName} {message.sender.profile?.lastName}
                          </strong>
                          <span className="badge bg-secondary ms-2">
                            {message.sender.role}
                          </span>
                        </div>
                        <p className="mb-1">{message.message}</p>
                        <small className="opacity-75">
                          {formatDate(message.timestamp)}
                        </small>
                      </div>
                    ))}
                  </div>

                  {selectedGrievance.status !== 'closed' && (
                    <form onSubmit={sendMessage}>
                      <div className="input-group">
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Type your message..."
                          value={newMessage}
                          onChange={(e) => setNewMessage(e.target.value)}
                          required
                          disabled={sendingMessage}
                        />
                        <button
                          type="submit"
                          className="btn btn-primary"
                          disabled={sendingMessage || !newMessage.trim()}
                        >
                          {sendingMessage ? (
                            <span className="loading-spinner"></span>
                          ) : (
                            <i className="fas fa-paper-plane"></i>
                          )}
                        </button>
                      </div>
                    </form>
                  )}

                  {selectedGrievance.status === 'closed' && (
                    <div className="alert alert-info">
                      <i className="fas fa-info-circle me-2"></i>
                      This grievance has been closed. No new messages can be added.
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="card">
                <div className="card-body text-center py-5">
                  <i className="fas fa-mouse-pointer fa-3x text-muted mb-3"></i>
                  <h5>Select a Grievance</h5>
                  <p className="text-muted">Click on a grievance from the list to view details and messages</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MyGrievances;