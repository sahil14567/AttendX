const express = require('express');
const router = express.Router();
const { getDashboard, getSubjectStudents, getAssignedSubjects } = require('../controllers/teacherController');
const { protect, authorize } = require('../middlewares/auth');

router.use(protect, authorize('teacher', 'admin'));

router.get('/dashboard', getDashboard);
router.get('/subjects', getAssignedSubjects);
router.get('/subject/:subjectId/students', getSubjectStudents);

module.exports = router;
