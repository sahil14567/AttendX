/**
 * Seed script — creates default admin + sample teacher
 * Run: node seed.js
 */
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Subject = require('./models/Subject');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  // Admin
  const adminExists = await User.findOne({ email: 'admin@school.com' });
  if (!adminExists) {
    await User.create({
      name: 'System Admin',
      email: 'admin@school.com',
      password: 'admin123',
      role: 'admin',
    });
    console.log('✅ Admin created  — admin@school.com / admin123');
  } else {
    console.log('ℹ️  Admin already exists');
  }

  // Teacher
  const teacherExists = await User.findOne({ email: 'teacher@school.com' });
  let teacher;
  if (!teacherExists) {
    teacher = await User.create({
      name: 'Dr. Sarah Connor',
      email: 'teacher@school.com',
      password: 'teacher123',
      role: 'teacher',
      department: 'Computer Science',
    });
    console.log('✅ Teacher created — teacher@school.com / teacher123');
  } else {
    teacher = teacherExists;
    console.log('ℹ️  Teacher already exists');
  }

  // Subjects
  const subjectData = [
    { subjectName: 'Data Structures', subjectCode: 'CS301', department: 'Computer Science', semester: 3, credits: 4 },
    { subjectName: 'Algorithms', subjectCode: 'CS302', department: 'Computer Science', semester: 3, credits: 4 },
    { subjectName: 'Database Systems', subjectCode: 'CS303', department: 'Computer Science', semester: 4, credits: 3 },
    { subjectName: 'Operating Systems', subjectCode: 'CS401', department: 'Computer Science', semester: 4, credits: 4 },
  ];

  for (const s of subjectData) {
    const exists = await Subject.findOne({ subjectCode: s.subjectCode });
    if (!exists) {
      await Subject.create({ ...s, teacherId: teacher._id });
      console.log(`✅ Subject created — ${s.subjectCode} ${s.subjectName}`);
    }
  }

  console.log('\n🎉 Seed complete! You can now start the server.');
  process.exit(0);
};

seed().catch(err => {
  console.error('Seed error:', err);
  process.exit(1);
});
