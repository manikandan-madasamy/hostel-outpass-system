import express from 'express';
import { body, validationResult } from 'express-validator';
import Grievance from '../models/Grievance.js';
import User from '../models/User.js';
import { auth, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Submit grievance
router.post('/', [
  auth,
  requireRole(['student']),
  body('category').isIn(['mess', 'facilities', 'maintenance', 'security', 'other']),
  body('subject').trim().isLength({ min: 5 }),
  body('description').trim().isLength({ min: 10 }),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { category, subject, description, priority } = req.body;

    const grievance = new Grievance({
      student: req.user._id,
      category,
      subject,
      description,
      priority: priority || 'medium',
      messages: [{
        sender: req.user._id,
        message: description,
        timestamp: new Date()
      }]
    });

    // Auto-assign to appropriate warden
    const warden = await User.findOne({
      role: 'warden',
      'profile.wardenOf': req.user.profile.year
    });

    if (warden) {
      grievance.assignedTo = warden._id;
    }

    await grievance.save();
    await grievance.populate('student', 'username profile');
    await grievance.populate('assignedTo', 'username profile');

    res.status(201).json(grievance);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get grievances for student
router.get('/my-grievances', auth, requireRole(['student']), async (req, res) => {
  try {
    const grievances = await Grievance.find({ student: req.user._id })
      .populate('assignedTo', 'username profile')
      .populate('messages.sender', 'username profile role')
      .sort({ createdAt: -1 });

    res.json(grievances);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all grievances for warden
router.get('/all', auth, requireRole(['warden']), async (req, res) => {
  try {
    const { status, category, page = 1, limit = 10 } = req.query;
    const query = { assignedTo: req.user._id };
    
    if (status && status !== 'all') {
      query.status = status;
    }
    
    if (category && category !== 'all') {
      query.category = category;
    }

    const grievances = await Grievance.find(query)
      .populate('student', 'username profile')
      .populate('messages.sender', 'username profile role')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Grievance.countDocuments(query);

    res.json({
      grievances,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get specific grievance
router.get('/:id', auth, async (req, res) => {
  try {
    const grievance = await Grievance.findById(req.params.id)
      .populate('student', 'username profile')
      .populate('assignedTo', 'username profile')
      .populate('messages.sender', 'username profile role');

    if (!grievance) {
      return res.status(404).json({ message: 'Grievance not found' });
    }

    // Check authorization
    if (req.user.role === 'student' && grievance.student._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (req.user.role === 'warden' && grievance.assignedTo._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(grievance);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add message to grievance
router.post('/:id/messages', [
  auth,
  body('message').trim().isLength({ min: 1 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { message } = req.body;

    const grievance = await Grievance.findById(req.params.id);

    if (!grievance) {
      return res.status(404).json({ message: 'Grievance not found' });
    }

    // Check authorization
    const isStudent = req.user.role === 'student' && grievance.student.toString() === req.user._id.toString();
    const isAssignedWarden = req.user.role === 'warden' && grievance.assignedTo.toString() === req.user._id.toString();

    if (!isStudent && !isAssignedWarden) {
      return res.status(403).json({ message: 'Access denied' });
    }

    grievance.messages.push({
      sender: req.user._id,
      message,
      timestamp: new Date()
    });

    // Update status if warden is replying
    if (req.user.role === 'warden' && grievance.status === 'open') {
      grievance.status = 'in-progress';
    }

    await grievance.save();
    await grievance.populate('student', 'username profile');
    await grievance.populate('assignedTo', 'username profile');
    await grievance.populate('messages.sender', 'username profile role');

    res.json(grievance);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update grievance status
router.patch('/:id/status', [
  auth,
  requireRole(['warden']),
  body('status').isIn(['open', 'in-progress', 'resolved', 'closed'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { status } = req.body;

    const grievance = await Grievance.findById(req.params.id);

    if (!grievance) {
      return res.status(404).json({ message: 'Grievance not found' });
    }

    if (grievance.assignedTo.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    grievance.status = status;
    await grievance.save();
    await grievance.populate('student', 'username profile');
    await grievance.populate('assignedTo', 'username profile');

    res.json(grievance);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;