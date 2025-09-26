import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const SubmitLeave = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    leaveType: 'weekday',
    reason: '',
    startDate: '',
    endDate: '',
    destination: '',
    contactNumber: '',
    parentContact: ''
  });
  const [leaveLetter, setLeaveLetter] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { leaveType, reason, startDate, endDate, destination, contactNumber, parentContact } = formData;

  const onChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const onFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        setError('File size should not exceed 5MB');
        return;
      }
      
      // Check file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'application/pdf'];
      if (!allowedTypes.includes(file.type)) {
        setError('Only images (JPEG, PNG, GIF) and PDF files are allowed');
        return;
      }
      
      setLeaveLetter(file);
      setError('');
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validate dates
    const start = new Date(startDate);
    const end = new Date(endDate);
    const today = new Date();

    if (start < today) {
      setError('Start date cannot be in the past');
      setLoading(false);
      return;
    }

    if (end < start) {
      setError('End date cannot be before start date');
      setLoading(false);
      return;
    }

    try {
      const formDataToSend = new FormData();
      Object.keys(formData).forEach(key => {
        formDataToSend.append(key, formData[key]);
      });
      
      if (leaveLetter) {
        formDataToSend.append('leaveLetter', leaveLetter);
      }

      await axios.post('/api/leave', formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      navigate('/leave-requests');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit leave request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="row mb-4">
        <div className="col">
          <h2 className="mb-0">
            <i className="fas fa-plus-circle me-3"></i>
            Submit Leave Request
          </h2>
          <p className="text-muted mb-0">Fill out the form to request leave from hostel</p>
        </div>
      </div>

      <div className="row justify-content-center">
        <div className="col-lg-8">
          <div className="card">
            <div className="card-body">
              {error && (
                <div className="alert alert-danger" role="alert">
                  <i className="fas fa-exclamation-circle me-2"></i>
                  {error}
                </div>
              )}

              <form onSubmit={onSubmit}>
                <div className="row">
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label htmlFor="leaveType" className="form-label">
                        <i className="fas fa-calendar me-2"></i>
                        Leave Type
                      </label>
                      <select
                        className="form-select"
                        id="leaveType"
                        name="leaveType"
                        value={leaveType}
                        onChange={onChange}
                        required
                        disabled={loading}
                      >
                        <option value="weekday">Weekday Leave</option>
                        <option value="weekend">Weekend Leave</option>
                      </select>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label htmlFor="destination" className="form-label">
                        <i className="fas fa-map-marker-alt me-2"></i>
                        Destination
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        id="destination"
                        name="destination"
                        value={destination}
                        onChange={onChange}
                        required
                        disabled={loading}
                        placeholder="Where are you going?"
                      />
                    </div>
                  </div>
                </div>

                <div className="row">
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label htmlFor="startDate" className="form-label">
                        <i className="fas fa-calendar-day me-2"></i>
                        Start Date
                      </label>
                      <input
                        type="date"
                        className="form-control"
                        id="startDate"
                        name="startDate"
                        value={startDate}
                        onChange={onChange}
                        required
                        disabled={loading}
                        min={new Date().toISOString().split('T')[0]}
                      />
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label htmlFor="endDate" className="form-label">
                        <i className="fas fa-calendar-day me-2"></i>
                        End Date
                      </label>
                      <input
                        type="date"
                        className="form-control"
                        id="endDate"
                        name="endDate"
                        value={endDate}
                        onChange={onChange}
                        required
                        disabled={loading}
                        min={startDate || new Date().toISOString().split('T')[0]}
                      />
                    </div>
                  </div>
                </div>

                <div className="mb-3">
                  <label htmlFor="reason" className="form-label">
                    <i className="fas fa-edit me-2"></i>
                    Reason for Leave
                  </label>
                  <textarea
                    className="form-control"
                    id="reason"
                    name="reason"
                    rows="4"
                    value={reason}
                    onChange={onChange}
                    required
                    disabled={loading}
                    placeholder="Please provide a detailed reason for your leave request"
                  ></textarea>
                </div>

                <div className="row">
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label htmlFor="contactNumber" className="form-label">
                        <i className="fas fa-phone me-2"></i>
                        Your Contact Number
                      </label>
                      <input
                        type="tel"
                        className="form-control"
                        id="contactNumber"
                        name="contactNumber"
                        value={contactNumber}
                        onChange={onChange}
                        required
                        disabled={loading}
                        placeholder="Your phone number during leave"
                      />
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label htmlFor="parentContact" className="form-label">
                        <i className="fas fa-phone-alt me-2"></i>
                        Parent/Guardian Contact
                      </label>
                      <input
                        type="tel"
                        className="form-control"
                        id="parentContact"
                        name="parentContact"
                        value={parentContact}
                        onChange={onChange}
                        required
                        disabled={loading}
                        placeholder="Parent/Guardian phone number"
                      />
                    </div>
                  </div>
                </div>

                <div className="mb-4">
                  <label htmlFor="leaveLetter" className="form-label">
                    <i className="fas fa-file-upload me-2"></i>
                    Leave Letter (Optional)
                  </label>
                  <input
                    type="file"
                    className="form-control"
                    id="leaveLetter"
                    onChange={onFileChange}
                    accept=".jpg,.jpeg,.png,.gif,.pdf"
                    disabled={loading}
                  />
                  <div className="form-text">
                    Upload your leave letter (Images or PDF, max 5MB)
                  </div>
                  {leaveLetter && (
                    <div className="mt-2">
                      <small className="text-success">
                        <i className="fas fa-check me-2"></i>
                        Selected: {leaveLetter.name}
                      </small>
                    </div>
                  )}
                </div>

                <div className="d-flex justify-content-between">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => navigate('/leave-requests')}
                    disabled={loading}
                  >
                    <i className="fas fa-arrow-left me-2"></i>
                    Back to Requests
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="loading-spinner me-2"></span>
                        Submitting...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-paper-plane me-2"></i>
                        Submit Leave Request
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubmitLeave;