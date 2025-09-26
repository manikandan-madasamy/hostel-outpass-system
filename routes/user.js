import express from 'express';
import User from '../models/User.js';
import { auth, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Get students for warden
router.get('/students', auth, requireRole(['warden']), async (req, res) => {
  try {
    const students = await User.find({
      role: 'student',
      'profile.year': req.user.profile.wardenOf
    }).select('-password').sort({ 'profile.rollNumber': 1 });

    res.json(students);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get dashboard stats
router.get('/dashboard-stats', auth, async (req, res) => {
  try {
    if (req.user.role === 'student') {
      // Student dashboard stats
      const LeaveRequest = (await import('../models/LeaveRequest.js')).default;
      const Grievance = (await import('../models/Grievance.js')).default;
      const Attendance = (await import('../models/Attendance.js')).default;

      const [totalLeaveRequests, pendingLeaveRequests, totalGrievances, openGrievances] = await Promise.all([
        LeaveRequest.countDocuments({ student: req.user._id }),
        LeaveRequest.countDocuments({ student: req.user._id, status: 'pending' }),
        Grievance.countDocuments({ student: req.user._id }),
        Grievance.countDocuments({ student: req.user._id, status: { $in: ['open', 'in-progress'] } })
      ]);

      // Get current month attendance
      const currentDate = new Date();
      const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
      const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
      
      const monthlyAttendance = await Attendance.countDocuments({
        student: req.user._id,
        date: { $gte: startOfMonth, $lte: endOfMonth },
        status: 'present'
      });

      res.json({
        totalLeaveRequests,
        pendingLeaveRequests,
        totalGrievances,
        openGrievances,
        monthlyAttendance,
        totalDaysInMonth: endOfMonth.getDate()
      });
    } else {
      // Warden dashboard stats
      const studentsInWardenYear = await User.find({
        role: 'student',
        'profile.year': req.user.profile.wardenOf
      }).select('_id');
      
      const studentIds = studentsInWardenYear.map(student => student._id);

      const LeaveRequest = (await import('../models/LeaveRequest.js')).default;
      const Grievance = (await import('../models/Grievance.js')).default;

      const [totalStudents, pendingLeaveRequests, totalGrievances, openGrievances] = await Promise.all([
        studentIds.length,
        LeaveRequest.countDocuments({ student: { $in: studentIds }, status: 'pending' }),
        Grievance.countDocuments({ assignedTo: req.user._id }),
        Grievance.countDocuments({ assignedTo: req.user._id, status: { $in: ['open', 'in-progress'] } })
      ]);

      res.json({
        totalStudents,
        pendingLeaveRequests,
        totalGrievances,
        openGrievances
      });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;