# Hostel Outpass & Grievance Management System

A comprehensive MERN Stack application for managing hostel outpass requests and student grievances with separate portals for students and wardens.

## 🚀 Features

### Student Portal
- **Profile Management**: View personal details, year, department, room number
- **Leave Request System**: Submit weekday/weekend leave requests with file uploads
- **Track Requests**: Monitor leave request status (Pending, Approved, Rejected)
- **Attendance Tracking**: View personal attendance history and statistics
- **Grievance System**: Submit and track grievances about mess, facilities, maintenance, security
- **Real-time Messaging**: Communicate with wardens regarding grievances

### Warden Portal
- **Dashboard**: Overview of students, pending requests, and grievances
- **Leave Management**: Review, approve, or reject student leave requests
- **File Preview**: View uploaded leave letters (images/PDFs)
- **Attendance Management**: Mark daily attendance for assigned year students
- **Grievance Resolution**: Respond to student grievances and update status
- **Student Management**: View and manage students in assigned year

## 🛠️ Technology Stack

- **Frontend**: React.js with Bootstrap 5
- **Backend**: Node.js with Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **File Upload**: Multer for handling document uploads
- **Styling**: Bootstrap 5 with custom CSS

## 📦 Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn package manager

### 1. Clone the Repository
```bash
git clone <repository-url>
cd hostel-outpass-system
```

### 2. Installsmall', null, formatDate(grievance.createdAt))
                      ),
                      React.createElement('div', { className: 'd-flex justify-content-between align-items-center' },
                        React.createElement('div', null,
                          React.createElement('span', {
                            className: getPriorityBadge(grievance.priority)
                          }, grievance.priority.toUpperCase()),
                          ' ',
                          React.createElement('span', { className: 'badge bg-info ms-1' },
                            grievance.category
                          )
                        ),
                        React.createElement('span', {
                          className: getStatusBadge(grievance.status)
                        }, grievance.status.replace('-', ' '))
                      ),
                      React.createElement('p', { className: 'mb-1' },
                        grievance.description.substring(0, 100),
                        grievance.description.length > 100 ? '...' : ''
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
                  React.createElement('strong', null, 'Category: '),
                  React.createElement('span', { className: 'badge bg-info' },
                    selectedGrievance.category
                  )
                ),
                React.createElement('div', { className: 'mb-4' },
                  React.createElement('strong', null, 'Description:'),
                  React.createElement('p', { className: 'mt-2' }, selectedGrievance.description)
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
                          `${message.sender.profile.firstName} ${message.sender.profile.lastName} - ${formatDate(message.timestamp)}`
                        )
                      )
                    )
                  )
                ),

                selectedGrievance.status !== 'closed' && React.createElement('div', { className: 'input-group' },
                  React.createElement('input', {
                    type: 'text',
                    className: 'form-control',
                    placeholder: 'Type your message...',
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
                  'Click on a grievance from the list to view details and messages'
                )
              )
            )
          )
        )
  );
};

export default MyGrievances;