const express = require('express');
const router = express.Router();
const {
  getDashboard,
  getTeachers, createTeacher, updateTeacher, deleteTeacher,
  getStudents, createStudent, updateStudent, deleteStudent,
  getAttendanceReport,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middlewares/auth');

router.use(protect, authorize('admin'));

router.get('/dashboard', getDashboard);

router.route('/teachers')
  .get(getTeachers)
  .post(createTeacher);
router.route('/teachers/:id')
  .put(updateTeacher)
  .delete(deleteTeacher);

router.route('/students')
  .get(getStudents)
  .post(createStudent);
router.route('/students/:id')
  .put(updateStudent)
  .delete(deleteStudent);

router.get('/attendance-report', getAttendanceReport);

module.exports = router;
