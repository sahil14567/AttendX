const User = require('../models/User');
const Attendance = require('../models/Attendance');
const Subject = require('../models/Subject');

// @desc    Student dashboard
// @route   GET /api/student/dashboard
// @access  Student
const getDashboard = async (req, res) => {
  try {
    const studentId = req.user._id;

    const summary = await Attendance.aggregate([
      { $match: { studentId } },
      {
        $group: {
          _id: '$subjectId',
          totalClasses: { $sum: 1 },
          present: { $sum: { $cond: [{ $eq: ['$status', 'Present'] }, 1, 0] } },
        },
      },
    ]);

    const total = summary.reduce((acc, s) => {
      acc.classes += s.totalClasses;
      acc.present += s.present;
      return acc;
    }, { classes: 0, present: 0 });

    const overallPercentage = total.classes > 0
      ? Math.round((total.present / total.classes) * 100 * 100) / 100
      : 0;

    const recentHistory = await Attendance.find({ studentId })
      .populate('subjectId', 'subjectName subjectCode')
      .sort({ date: -1 })
      .limit(5);

    res.json({
      success: true,
      stats: {
        totalSubjects: summary.length,
        totalClasses: total.classes,
        totalPresent: total.present,
        totalAbsent: total.classes - total.present,
        overallPercentage,
      },
      recentHistory,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getDashboard };
