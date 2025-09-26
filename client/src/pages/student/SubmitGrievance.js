import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const SubmitGrievance = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    category: 'mess',
    subject: '',
    description: '',
    priority: 'medium'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { category, subject, description, priority } = formData;

  const onChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await axios.post('/api/grievance', formData);
      navigate('/grievances');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit grievance');
    } finally {
      setLoading(false);
    }
  };

  return React.createElement('div', null,
    React.createElement('div', { className: 'row mb-4' },
      React.createElement('div', { className: 'col' },
        React.createElement('h2', { className: 'mb-0' },
          React.createElement('i', { className: 'fas fa-exclamation-triangle me-3' }),
          'Submit Grievance'
        ),
        React.createElement('p', { className: 'text-muted mb-0' }, 
          'Report any issues or concerns you have with hostel facilities'
        )
      )
    ),

    React.createElement('div', { className: 'row justify-content-center' },
      React.createElement('div', { className: 'col-lg-8' },
        React.createElement('div', { className: 'card' },
          React.createElement('div', { className: 'card-body' },
            error && React.createElement('div', {
              className: 'alert alert-danger',
              role: 'alert'
            },
              React.createElement('i', { className: 'fas fa-exclamation-circle me-2' }),
              error
            ),

            React.createElement('form', { onSubmit },
              React.createElement('div', { className: 'row' },
                React.createElement('div', { className: 'col-md-6' },
                  React.createElement('div', { className: 'mb-3' },
                    React.createElement('label', {
                      htmlFor: 'category',
                      className: 'form-label'
                    },
                      React.createElement('i', { className: 'fas fa-tags me-2' }),
                      'Category'
                    ),
                    React.createElement('select', {
                      className: 'form-select',
                      id: 'category',
                      name: 'category',
                      value: category,
                      onChange: onChange,
                      required: true,
                      disabled: loading
                    },
                      React.createElement('option', { value: 'mess' }, 'Mess/Food'),
                      React.createElement('option', { value: 'facilities' }, 'Facilities'),
                      React.createElement('option', { value: 'maintenance' }, 'Maintenance'),
                      React.createElement('option', { value: 'security' }, 'Security'),
                      React.createElement('option', { value: 'other' }, 'Other')
                    )
                  )
                ),
                React.createElement('div', { className: 'col-md-6' },
                  React.createElement('div', { className: 'mb-3' },
                    React.createElement('label', {
                      htmlFor: 'priority',
                      className: 'form-label'
                    },
                      React.createElement('i', { className: 'fas fa-exclamation me-2' }),
                      'Priority'
                    ),
                    React.createElement('select', {
                      className: 'form-select',
                      id: 'priority',
                      name: 'priority',
                      value: priority,
                      onChange: onChange,
                      required: true,
                      disabled: loading
                    },
                      React.createElement('option', { value: 'low' }, 'Low'),
                      React.createElement('option', { value: 'medium' }, 'Medium'),
                      React.createElement('option', { value: 'high' }, 'High'),
                      React.createElement('option', { value: 'urgent' }, 'Urgent')
                    )
                  )
                )
              ),

              React.createElement('div', { className: 'mb-3' },
                React.createElement('label', {
                  htmlFor: 'subject',
                  className: 'form-label'
                },
                  React.createElement('i', { className: 'fas fa-heading me-2' }),
                  'Subject'
                ),
                React.createElement('input', {
                  type: 'text',
                  className: 'form-control',
                  id: 'subject',
                  name: 'subject',
                  value: subject,
                  onChange: onChange,
                  required: true,
                  disabled: loading,
                  placeholder: 'Brief description of the issue'
                })
              ),

              React.createElement('div', { className: 'mb-4' },
                React.createElement('label', {
                  htmlFor: 'description',
                  className: 'form-label'
                },
                  React.createElement('i', { className: 'fas fa-align-left me-2' }),
                  'Detailed Description'
                ),
                React.createElement('textarea', {
                  className: 'form-control',
                  id: 'description',
                  name: 'description',
                  rows: 6,
                  value: description,
                  onChange: onChange,
                  required: true,
                  disabled: loading,
                  placeholder: 'Please provide a detailed description of your grievance including when it occurred, what happened, and any other relevant information...'
                })
              ),

              React.createElement('div', { className: 'd-flex justify-content-between' },
                React.createElement('button', {
                  type: 'button',
                  className: 'btn btn-outline-secondary',
                  onClick: () => navigate('/grievances'),
                  disabled: loading
                },
                  React.createElement('i', { className: 'fas fa-arrow-left me-2' }),
                  'Back to Grievances'
                ),
                React.createElement('button', {
                  type: 'submit',
                  className: 'btn btn-primary',
                  disabled: loading
                },
                  loading ? React.createElement(React.Fragment, null,
                    React.createElement('span', { className: 'loading-spinner me-2' }),
                    'Submitting...'
                  ) : React.createElement(React.Fragment, null,
                    React.createElement('i', { className: 'fas fa-paper-plane me-2' }),
                    'Submit Grievance'
                  )
                )
              )
            )
          )
        )
      )
    ),

    React.createElement('div', { className: 'row justify-content-center mt-4' },
      React.createElement('div', { className: 'col-lg-8' },
        React.createElement('div', { className: 'card bg-light' },
          React.createElement('div', { className: 'card-body' },
            React.createElement('h6', null,
              React.createElement('i', { className: 'fas fa-info-circle me-2' }),
              'Important Notes:'
            ),
            React.createElement('ul', { className: 'mb-0' },
              React.createElement('li', null, 
                'Please provide as much detail as possible to help us address your grievance effectively.'
              ),
              React.createElement('li', null, 
                'You will be able to track the progress and communicate with the warden through the messaging system.'
              ),
              React.createElement('li', null, 
                'For urgent matters, please also contact the warden directly.'
              ),
              React.createElement('li', null, 
                'All grievances are reviewed and addressed as quickly as possible.'
              )
            )
          )
        )
      )
    )
  );
};

export default SubmitGrievance;