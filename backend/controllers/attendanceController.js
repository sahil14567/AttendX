const Attendance = require('../models/Attendance');
const Subject = require('../models/Subject');
const User = require('../models/User');
const mongoose = require('mongoose');

// @desc    Mark bulk attendance
// @route   POST /api/attendance/mark
// @access  Teacher
const markAttendance = async (req, res) => {
  try {
    const { subjectId, date, attendanceList } = req.body;
    // attendanceList: [{ studentId, status }]

    const subject = await Subject.findById(subjectId);
    if (!subject) return res.status(404).json({ success: false, message: 'Subject not found' });

    // Only the assigned teacher or admin can mark
    if (
      req.user.role === 'teacher' &&
      subject.teacherId?.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized for this subject' });
    }

    const normalizedDate = new Date(date);
    normalizedDate.setHours(0, 0, 0, 0);

    const operations = attendanceList.map(({ studentId, status }) => ({
      updateOne: {
        filter: { studentId, subjectId, date: normalizedDate },
        update: {
          $set: { status, markedBy: req.user._id, date: normalizedDate },
          $setOnInsert: { studentId, subjectId },
        },
        upsert: true,
      },
    }));

    await Attendance.bulkWrite(operations);

    res.json({ success: true, message: `Attendance marked for ${attendanceList.length} students` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get attendance for a subject on a date (teacher view)
// @route   GET /api/attendance/subject/:subjectId
// @access  Teacher, Admin
const getAttendanceBySubject = async (req, res) => {
  try {
    const { date } = req.query;
    const { subjectId } = req.params;

    const query = { subjectId };
    if (date) {
      const d = new Date(date);
      d.setHours(0, 0, 0, 0);
      const dEnd = new Date(date);
      dEnd.setHours(23, 59, 59, 999);
      query.date = { $gte: d, $lte: dEnd };
    }

    const records = await Attendance.find(query)
      .populate('studentId', 'name rollNumber department semester')
      .sort({ 'studentId.name': 1 });

    res.json({ success: true, records });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update single attendance record
// @route   PUT /api/attendance/:id
// @access  Teacher, Admin
const updateAttendance = async (req, res) => {
  try {
    const { status, remarks } = req.body;
    const record = await Attendance.findByIdAndUpdate(
      req.params.id,
      { status, remarks, markedBy: req.user._id },
      { new: true }
    ).populate('studentId', 'name rollNumber').populate('subjectId', 'subjectName');

    if (!record) return res.status(404).json({ success: false, message: 'Record not found' });
    res.json({ success: true, record });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get student's own attendance
// @route   GET /api/attendance/my
// @access  Student
const getMyAttendance = async (req, res) => {
  try {
    const studentId = req.user._id;

    const summary = await Attendance.aggregate([
      { $match: { studentId: studentId } },
      {
        $lookup: {
          from: 'subjects',
          localField: 'subjectId',
          foreignField: '_id',
          as: 'subject',
        },
      },
      { $unwind: '$subject' },
      {
        $group: {
          _id: '$subjectId',
          subjectName: { $first: '$subject.subjectName' },
          subjectCode: { $first: '$subject.subjectCode' },
          totalClasses: { $sum: 1 },
          present: { $sum: { $cond: [{ $eq: ['$status', 'Present'] }, 1, 0] } },
          absent: { $sum: { $cond: [{ $eq: ['$status', 'Absent'] }, 1, 0] } },
        },
      },
      {
        $addFields: {
          percentage: {
            $round: [{ $multiply: [{ $divide: ['$present', '$totalClasses'] }, 100] }, 2],
          },
        },
      },
      { $sort: { subjectName: 1 } },
    ]);

    const history = await Attendance.find({ studentId })
      .populate('subjectId', 'subjectName subjectCode')
      .sort({ date: -1 })
      .limit(50);

    const overall = summary.reduce(
      (acc, s) => {
        acc.totalClasses += s.totalClasses;
        acc.present += s.present;
        return acc;
      },
      { totalClasses: 0, present: 0 }
    );

    overall.percentage =
      overall.totalClasses > 0
        ? Math.round((overall.present / overall.totalClasses) * 100 * 100) / 100
        : 0;

    res.json({ success: true, summary, history, overall });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get dates where attendance was marked for a subject
// @route   GET /api/attendance/dates/:subjectId
// @access  Teacher
const getAttendanceDates = async (req, res) => {
  try {
    const dates = await Attendance.distinct('date', { subjectId: req.params.subjectId });
    res.json({ success: true, dates: dates.sort((a, b) => b - a) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get students list for a subject with overall attendance
// @route   GET /api/attendance/report/:subjectId
// @access  Teacher, Admin
const getSubjectReport = async (req, res) => {
  try {
    const { subjectId } = req.params;

    const report = await Attendance.aggregate([
      { $match: { subjectId: mongoose.Types.ObjectId.createFromHexString(subjectId) } },
      {
        $lookup: { from: 'users', localField: 'studentId', foreignField: '_id', as: 'student' },
      },
      { $unwind: '$student' },
      {
        $group: {
          _id: '$studentId',
          studentName: { $first: '$student.name' },
          rollNumber: { $first: '$student.rollNumber' },
          totalClasses: { $sum: 1 },
          present: { $sum: { $cond: [{ $eq: ['$status', 'Present'] }, 1, 0] } },
          absent: { $sum: { $cond: [{ $eq: ['$status', 'Absent'] }, 1, 0] } },
        },
      },
      {
        $addFields: {
          percentage: {
            $round: [{ $multiply: [{ $divide: ['$present', '$totalClasses'] }, 100] }, 2],
          },
        },
      },
      { $sort: { studentName: 1 } },
    ]);

    res.json({ success: true, report });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  markAttendance,
  getAttendanceBySubject,
  updateAttendance,
  getMyAttendance,
  getAttendanceDates,
  getSubjectReport,
};
