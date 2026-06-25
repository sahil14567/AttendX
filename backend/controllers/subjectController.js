const Subject = require('../models/Subject');

// @desc    Get all subjects
// @route   GET /api/subjects
// @access  Admin, Teacher
const getSubjects = async (req, res) => {
  try {
    const { search, department, semester } = req.query;
    const query = {};
    if (search) {
      query.$or = [
        { subjectName: { $regex: search, $options: 'i' } },
        { subjectCode: { $regex: search, $options: 'i' } },
      ];
    }
    if (department) query.department = { $regex: department, $options: 'i' };
    if (semester) query.semester = Number(semester);

    const subjects = await Subject.find(query)
      .populate('teacherId', 'name email department')
      .sort({ createdAt: -1 });

    res.json({ success: true, subjects });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single subject
// @route   GET /api/subjects/:id
// @access  Private
const getSubjectById = async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.id).populate('teacherId', 'name email');
    if (!subject) return res.status(404).json({ success: false, message: 'Subject not found' });
    res.json({ success: true, subject });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create subject
// @route   POST /api/subjects
// @access  Admin
const createSubject = async (req, res) => {
  try {
    const { subjectName, subjectCode, department, semester, teacherId, credits } = req.body;
    const exists = await Subject.findOne({ subjectCode: subjectCode.toUpperCase() });
    if (exists) return res.status(400).json({ success: false, message: 'Subject code already exists' });

    const subject = await Subject.create({
      subjectName, subjectCode, department, semester, teacherId: teacherId || null, credits,
    });

    const populated = await subject.populate('teacherId', 'name email');
    res.status(201).json({ success: true, subject: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update subject
// @route   PUT /api/subjects/:id
// @access  Admin
const updateSubject = async (req, res) => {
  try {
    const { subjectName, subjectCode, department, semester, teacherId, credits, isActive } = req.body;
    const subject = await Subject.findByIdAndUpdate(
      req.params.id,
      { subjectName, subjectCode, department, semester, teacherId: teacherId || null, credits, isActive },
      { new: true, runValidators: true }
    ).populate('teacherId', 'name email');

    if (!subject) return res.status(404).json({ success: false, message: 'Subject not found' });
    res.json({ success: true, subject });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete subject
// @route   DELETE /api/subjects/:id
// @access  Admin
const deleteSubject = async (req, res) => {
  try {
    const subject = await Subject.findByIdAndDelete(req.params.id);
    if (!subject) return res.status(404).json({ success: false, message: 'Subject not found' });
    res.json({ success: true, message: 'Subject deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getSubjects, getSubjectById, createSubject, updateSubject, deleteSubject };
