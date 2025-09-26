import express from 'express';
import multer from 'multer';
import path from 'path';
import { body, validationResult } from 'express-validator';
import LeaveRequest from '../models/LeaveRequest.js';
import { auth, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/leave-letters/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|pdf/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Only images and PDFs are allowed'));
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: fileFilter
});

// Submit leave request
router.post('/', [
  auth,
  requireRole(['student']),
  upload.single('leaveLetter'),
  body('leaveType').isIn(['weekday', 'weekend']),
  body('reason').trim().isLength({ min: 5 }),
  body('startDate').isISO8601(),
  body('endDate').isISO8601(),
  body('destination').trim().isLength({ min: 2 }),
  body('contactNumber').trim().isLength({ min: 10 }),
  body('parentContact').trim().isLength({ min: 10 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      leaveType,
      reason,
      startDate,
      endDate,
      destination,
      contactNumber,
      parentContact
    } = req.body;

    // Check if dates are valid
    const start = new Date(startDate);
    const end = new Date(endDate);
    const today = new Date();
    
    if (start < today) {
      return res.status(400).json({ message: 'Start date cannot be in the past' });
    }
    
    if (end < start) {
      return res.status(400).json({ message: 'End date cannot be before start date' });
    }

    const leaveRequest = new LeaveRequest({
      student: req.user._id,
      leaveType,
      reason,
      startDate: start,
      endDate: end,
      destination,
      contactNumber,
      parentContact,
      leaveLetterPath: req.file ? req.file.path : null
    });

    await leaveRequest.save();
    await leaveRequest.populate('student', 'username profile');

    res.status(201).json(leaveRequest);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get leave requests for student
router.get('/my-requests', auth, requireRole(['student']), async (req, res) => {
  try {
    const leaveRequests = await LeaveRequest.find({ student: req.user._id })
      .populate('approvedBy', 'username profile')
      .sort({ createdAt: -1 });

    res.json(leaveRequests);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all leave requests for warden
router.get('/all', auth, requireRole(['warden']), async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = {};
    
    if (status && status !== 'all') {
      query.status = status;
    }

    // Filter by warden's year
    const studentsInWardenYear = await User.find({
      role: 'student',
      'profile.year': req.user.profile.wardenOf
    }).select('_id');
    
    const studentIds = studentsInWardenYear.map(student => student._id);
    query.student = { $in: studentIds };

    const leaveRequests = await LeaveRequest.find(query)
      .populate('student', 'username profile')
      .populate('approvedBy', 'username profile')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await LeaveRequest.countDocuments(query);

    res.json({
      leaveRequests,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get specific leave request
router.get('/:id', auth, async (req, res) => {
  try {
    const leaveRequest = await LeaveRequest.findById(req.params.id)
      .populate('student', 'username profile')
      .populate('approvedBy', 'username profile');

    if (!leaveRequest) {
      return res.status(404).json({ message: 'Leave request not found' });
    }

    // Check authorization
    if (req.user.role === 'student' && leaveRequest.student._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(leaveRequest);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Approve/Reject leave request
router.patch('/:id/status', [
  auth,
  requireRole(['warden']),
  body('status').isIn(['approved', 'rejected']),
  body('remarks').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { status, remarks } = req.body;

    const leaveRequest = await LeaveRequest.findById(req.params.id)
      .populate('student', 'username profile');

    if (!leaveRequest) {
      return res.status(404).json({ message: 'Leave request not found' });
    }

    // Check if warden can approve this request (same year)
    if (leaveRequest.student.profile.year !== req.user.profile.wardenOf) {
      return res.status(403).json({ message: 'You can only approve requests from your assigned year' });
    }

    leaveRequest.status = status;
    leaveRequest.approvedBy = req.user._id;
    leaveRequest.approvedAt = new Date();
    if (remarks) {
      leaveRequest.remarks = remarks;
    }

    await leaveRequest.save();
    await leaveRequest.populate('approvedBy', 'username profile');

    res.json(leaveRequest);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;