const express = require('express');
const router = express.Router();
const {
  markAttendance,
  getAttendanceBySubject,
  updateAttendance,
  getMyAttendance,
  getAttendanceDates,
  getSubjectReport,
} = require('../controllers/attendanceController');
const { protect, authorize } = require('../middlewares/auth');

router.use(protect);

router.post('/mark', authorize('teacher', 'admin'), markAttendance);
router.get('/my', authorize('student'), getMyAttendance);
router.get('/subject/:subjectId', authorize('teacher', 'admin'), getAttendanceBySubject);
router.get('/dates/:subjectId', authorize('teacher', 'admin'), getAttendanceDates);
router.get('/report/:subjectId', authorize('teacher', 'admin'), getSubjectReport);
router.put('/:id', authorize('teacher', 'admin'), updateAttendance);

module.exports = router;
