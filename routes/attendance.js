import express from 'express';
import { body, validationResult } from 'express-validator';
import Attendance from '../models/Attendance.js';
import User from '../models/User.js';
import { auth, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Get attendance for student
router.get('/my-attendance', auth, requireRole(['student']), async (req, res) => {
  try {
    const { month, year } = req.query;
    const query = { student: req.user._id };

    if (month && year) {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0);
      query.date = { $gte: startDate, $lte: endDate };
    }

    const attendance = await Attendance.find(query)
      .populate('markedBy', 'username profile')
      .populate('leaveRequest', 'leaveType reason status')
      .sort({ date: -1 });

    res.json(attendance);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get attendance for all students (warden)
router.get('/all', auth, requireRole(['warden']), async (req, res) => {
  try {
    const { date, studentId, page = 1, limit = 20 } = req.query;
    const query = {};

    // Get students from warden's year
    const studentsInWardenYear = await User.find({
      role: 'student',
      'profile.year': req.user.profile.wardenOf
    }).select('_id');
    
    const studentIds = studentsInWardenYear.map(student => student._id);
    query.student = { $in: studentIds };

    if (date) {
      const queryDate = new Date(date);
      query.date = {
        $gte: new Date(queryDate.setHours(0, 0, 0, 0)),
        $lte: new Date(queryDate.setHours(23, 59, 59, 999))
      };
    }

    if (studentId) {
      query.student = studentId;
    }

    const attendance = await Attendance.find(query)
      .populate('student', 'username profile')
      .populate('markedBy', 'username profile')
      .populate('leaveRequest', 'leaveType reason status')
      .sort({ date: -1, 'student.profile.rollNumber': 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Attendance.countDocuments(query);

    res.json({
      attendance,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Mark attendance
router.post('/mark', [
  auth,
  requireRole(['warden']),
  body('studentId').isMongoId(),
  body('date').isISO8601(),
  body('status').isIn(['present', 'absent', 'on-leave']),
  body('remarks').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { studentId, date, status, remarks, leaveRequestId } = req.body;

    // Check if student belongs to warden's year
    const student = await User.findById(studentId);
    if (!student || student.profile.year !== req.user.profile.wardenOf) {
      return res.status(403).json({ message: 'You can only mark attendance for students in your assigned year' });
    }

    const attendanceDate = new Date(date);
    
    // Check if attendance already exists
    const existingAttendance = await Attendance.findOne({
      student: studentId,
      date: {
        $gte: new Date(attendanceDate.setHours(0, 0, 0, 0)),
        $lte: new Date(attendanceDate.setHours(23, 59, 59, 999))
      }
    });

    if (existingAttendance) {
      // Update existing attendance
      existingAttendance.status = status;
      existingAttendance.markedBy = req.user._id;
      existingAttendance.remarks = remarks;
      if (leaveRequestId) {
        existingAttendance.leaveRequest = leaveRequestId;
      }
      
      await existingAttendance.save();
      await existingAttendance.populate('student', 'username profile');
      await existingAttendance.populate('markedBy', 'username profile');
      
      return res.json(existingAttendance);
    }

    // Create new attendance record
    const attendance = new Attendance({
      student: studentId,
      date: new Date(date),
      status,
      markedBy: req.user._id,
      remarks,
      leaveRequest: leaveRequestId || null
    });

    await attendance.save();
    await attendance.populate('student', 'username profile');
    await attendance.populate('markedBy', 'username profile');

    res.status(201).json(attendance);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get attendance statistics
router.get('/stats', auth, async (req, res) => {
  try {
    const { month, year } = req.query;
    const currentMonth = month || new Date().getMonth() + 1;
    const currentYear = year || new Date().getFullYear();

    const startDate = new Date(currentYear, currentMonth - 1, 1);
    const endDate = new Date(currentYear, currentMonth, 0);

    let query = {
      date: { $gte: startDate, $lte: endDate }
    };

    if (req.user.role === 'student') {
      query.student = req.user._id;
    } else {
      // For warden, get stats for their year students
      const studentsInWardenYear = await User.find({
        role: 'student',
        'profile.year': req.user.profile.wardenOf
      }).select('_id');
      
      const studentIds = studentsInWardenYear.map(student => student._id);
      query.student = { $in: studentIds };
    }

    const stats = await Attendance.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const result = {
      present: 0,
      absent: 0,
      onLeave: 0
    };

    stats.forEach(stat => {
      switch (stat._id) {
        case 'present':
          result.present = stat.count;
          break;
        case 'absent':
          result.absent = stat.count;
          break;
        case 'on-leave':
          result.onLeave = stat.count;
          break;
      }
    });

    res.json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;