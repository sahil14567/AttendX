const User = require('../models/User');
const Subject = require('../models/Subject');
const Attendance = require('../models/Attendance');
const bcrypt = require('bcryptjs');

// ─── Dashboard ────────────────────────────────────────────────────────────────

// @desc    Get admin dashboard stats
// @route   GET /api/admin/dashboard
// @access  Admin
const getDashboard = async (req, res) => {
  try {
    const [totalStudents, totalTeachers, totalSubjects, totalAttendance] = await Promise.all([
      User.countDocuments({ role: 'student', isActive: true }),
      User.countDocuments({ role: 'teacher', isActive: true }),
      Subject.countDocuments({ isActive: true }),
      Attendance.countDocuments(),
    ]);

    const presentToday = await Attendance.countDocuments({
      date: {
        $gte: new Date(new Date().setHours(0, 0, 0, 0)),
        $lt: new Date(new Date().setHours(23, 59, 59, 999)),
      },
      status: 'Present',
    });

    const recentAttendance = await Attendance.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('studentId', 'name rollNumber')
      .populate('subjectId', 'subjectName subjectCode');

    res.json({
      success: true,
      stats: { totalStudents, totalTeachers, totalSubjects, totalAttendance, presentToday },
      recentAttendance,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Teachers ─────────────────────────────────────────────────────────────────

const getTeachers = async (req, res) => {
  try {
    const { search } = req.query;
    const query = { role: 'teacher' };
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { department: { $regex: search, $options: 'i' } },
      ];
    }
    const teachers = await User.find(query).sort({ createdAt: -1 });
    res.json({ success: true, teachers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createTeacher = async (req, res) => {
  try {
    const { name, email, password, department, phone } = req.body;
    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }
    const teacher = await User.create({ name, email, password, role: 'teacher', department, phone });
    res.status(201).json({ success: true, teacher });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateTeacher = async (req, res) => {
  try {
    const { name, email, department, phone, isActive } = req.body;
    const teacher = await User.findByIdAndUpdate(
      req.params.id,
      { name, email, department, phone, isActive },
      { new: true, runValidators: true }
    );
    if (!teacher) return res.status(404).json({ success: false, message: 'Teacher not found' });
    res.json({ success: true, teacher });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteTeacher = async (req, res) => {
  try {
    const teacher = await User.findByIdAndDelete(req.params.id);
    if (!teacher) return res.status(404).json({ success: false, message: 'Teacher not found' });
    // Unassign teacher from subjects
    await Subject.updateMany({ teacherId: req.params.id }, { teacherId: null });
    res.json({ success: true, message: 'Teacher deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Students ─────────────────────────────────────────────────────────────────

const getStudents = async (req, res) => {
  try {
    const { search, department, semester } = req.query;
    const query = { role: 'student' };
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { rollNumber: { $regex: search, $options: 'i' } },
      ];
    }
    if (department) query.department = { $regex: department, $options: 'i' };
    if (semester) query.semester = Number(semester);

    const students = await User.find(query).sort({ createdAt: -1 });
    res.json({ success: true, students });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createStudent = async (req, res) => {
  try {
    const { name, email, password, department, semester, rollNumber, phone } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ success: false, message: 'Email already registered' });
    const student = await User.create({
      name, email, password, role: 'student', department, semester, rollNumber, phone,
    });
    res.status(201).json({ success: true, student });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateStudent = async (req, res) => {
  try {
    const { name, email, department, semester, rollNumber, phone, isActive } = req.body;
    const student = await User.findByIdAndUpdate(
      req.params.id,
      { name, email, department, semester, rollNumber, phone, isActive },
      { new: true, runValidators: true }
    );
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, student });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteStudent = async (req, res) => {
  try {
    const student = await User.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    await Attendance.deleteMany({ studentId: req.params.id });
    res.json({ success: true, message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Attendance Reports ────────────────────────────────────────────────────────

const getAttendanceReport = async (req, res) => {
  try {
    const { subjectId, studentId, startDate, endDate, department } = req.query;

    const matchQuery = {};
    if (subjectId) matchQuery.subjectId = require('mongoose').Types.ObjectId.createFromHexString(subjectId);
    if (studentId) matchQuery.studentId = require('mongoose').Types.ObjectId.createFromHexString(studentId);
    if (startDate || endDate) {
      matchQuery.date = {};
      if (startDate) matchQuery.date.$gte = new Date(startDate);
      if (endDate) matchQuery.date.$lte = new Date(endDate);
    }

    const report = await Attendance.aggregate([
      { $match: matchQuery },
      {
        $lookup: {
          from: 'users',
          localField: 'studentId',
          foreignField: '_id',
          as: 'student',
        },
      },
      {
        $lookup: {
          from: 'subjects',
          localField: 'subjectId',
          foreignField: '_id',
          as: 'subject',
        },
      },
      { $unwind: '$student' },
      { $unwind: '$subject' },
      ...(department ? [{ $match: { 'student.department': { $regex: department, $options: 'i' } } }] : []),
      {
        $group: {
          _id: { studentId: '$studentId', subjectId: '$subjectId' },
          studentName: { $first: '$student.name' },
          rollNumber: { $first: '$student.rollNumber' },
          department: { $first: '$student.department' },
          semester: { $first: '$student.semester' },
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
      { $sort: { studentName: 1 } },
    ]);

    res.json({ success: true, report });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getDashboard,
  getTeachers,
  createTeacher,
  updateTeacher,
  deleteTeacher,
  getStudents,
  createStudent,
  updateStudent,
  deleteStudent,
  getAttendanceReport,
};
