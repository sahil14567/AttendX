const Subject = require('../models/Subject');
const User = require('../models/User');
const Attendance = require('../models/Attendance');

// @desc    Get teacher dashboard
// @route   GET /api/teacher/dashboard
// @access  Teacher
const getDashboard = async (req, res) => {
  try {
    const teacherId = req.user._id;
    const subjects = await Subject.find({ teacherId, isActive: true });

    const subjectIds = subjects.map((s) => s._id);
    const totalClasses = await Attendance.countDocuments({ subjectId: { $in: subjectIds } });
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const classesToday = await Attendance.countDocuments({
      subjectId: { $in: subjectIds },
      date: { $gte: today },
    });

    res.json({
      success: true,
      stats: {
        totalSubjects: subjects.length,
        totalClasses,
        classesToday,
      },
      subjects,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get students for a subject (for marking attendance)
// @route   GET /api/teacher/subject/:subjectId/students
// @access  Teacher
const getSubjectStudents = async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.subjectId);
    if (!subject) return res.status(404).json({ success: false, message: 'Subject not found' });

    if (subject.teacherId?.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const query = { role: 'student', isActive: true };
    if (subject.department) query.department = subject.department;
    if (subject.semester) query.semester = subject.semester;

    const students = await User.find(query).sort({ name: 1 });
    res.json({ success: true, students, subject });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get assigned subjects
// @route   GET /api/teacher/subjects
// @access  Teacher
const getAssignedSubjects = async (req, res) => {
  try {
    const subjects = await Subject.find({ teacherId: req.user._id }).sort({ subjectName: 1 });
    res.json({ success: true, subjects });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getDashboard, getSubjectStudents, getAssignedSubjects };
