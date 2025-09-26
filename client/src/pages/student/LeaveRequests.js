import React, { useState, useEffect } from 'react';
import axios from 'axios';

const LeaveRequests = () => {
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaveRequests();
  }, []);

  const fetchLeaveRequests = async () => {
    try {
      const response = await axios.get('/api/leave/my-requests');
      setLeaveRequests(response.data);
    } catch (error) {
      console.error('Error fetching leave requests:', error);
    } finally {
      setLoading(false);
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
            <i className="fas fa-calendar-alt me-3"></i>
            My Leave Requests
          </h2>
          <p className="text-muted mb-0">View and track your leave requests</p>
        </div>
        <div className="col-auto">
          <a href="/submit-leave" className="btn btn-primary">
            <i className="fas fa-plus me-2"></i>
            Submit New Leave
          </a>
        </div>
      </div>

      {leaveRequests.length === 0 ? (
        <div className="card">
          <div className="card-body text-center py-5">
            <i className="fas fa-calendar-alt fa-3x text-muted mb-3"></i>
            <h5>No Leave Requests Found</h5>
            <p className="text-muted mb-4">You haven't submitted any leave requests yet.</p>
            <a href="/submit-leave" className="btn btn-primary">
              <i className="fas fa-plus me-2"></i>
              Submit Your First Leave Request
            </a>
          </div>
        </div>
      ) : (
        <div className="row">
          {leaveRequests.map((request) => (
            <div key={request._id} className="col-md-6 col-lg-4 mb-4">
              <div className="card h-100">
                <div className="card-header d-flex justify-content-between align-items-center">
                  <h6 className="mb-0 text-capitalize">{request.leaveType} Leave</h6>
                  <span className={getStatusBadge(request.status)}>
                    {request.status}
                  </span>
                </div>
                <div className="card-body">
                  <div className="mb-3">
                    <strong>Duration:</strong>
                    <div>{formatDate(request.startDate)} to {formatDate(request.endDate)}</div>
                  </div>
                  
                  <div className="mb-3">
                    <strong>Destination:</strong>
                    <div>{request.destination}</div>
                  </div>
                  
                  <div className="mb-3">
                    <strong>Reason:</strong>
                    <div className="text-muted">{request.reason}</div>
                  </div>
                  
                  {request.leaveLetterPath && (
                    <div className="mb-3">
                      <strong>Leave Letter:</strong>
                      <div>
                        <a 
                          href={`${process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5000'}/${request.leaveLetterPath}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-outline-primary btn-sm"
                        >
                          <i className="fas fa-file-alt me-2"></i>
                          View Document
                        </a>
                      </div>
                    </div>
                  )}
                  
                  {request.approvedBy && (
                    <div className="mb-3">
                      <strong>
                        {request.status === 'approved' ? 'Approved' : 'Rejected'} by:
                      </strong>
                      <div>{request.approvedBy.profile.firstName} {request.approvedBy.profile.lastName}</div>
                      {request.approvedAt && (
                        <small className="text-muted">
                          on {formatDate(request.approvedAt)}
                        </small>
                      )}
                    </div>
                  )}
                  
                  {request.remarks && (
                    <div className="alert alert-info">
                      <strong>Remarks:</strong>
                      <div>{request.remarks}</div>
                    </div>
                  )}
                </div>
                <div className="card-footer">
                  <small className="text-muted">
                    Submitted on {formatDate(request.createdAt)}
                  </small>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default LeaveRequests;