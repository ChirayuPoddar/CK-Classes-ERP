const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mongoose = require('mongoose');

const Student = require('./src/models/Student');
const Teacher = require('./src/models/Teacher');
const Subject = require('./src/models/Subject');
const Timetable = require('./src/models/Timetable');
const Period = require('./src/models/Period');
const AttendanceSession = require('./src/models/AttendanceSession');
const AttendanceRecord = require('./src/models/AttendanceRecord');
const AttendanceOverrideHistory = require('./src/models/AttendanceOverrideHistory');
const AttendanceAuditLog = require('./src/models/AttendanceAuditLog');
const User = require('./src/models/User');

async function seed() {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ck_classes';
  console.log(`Connecting to MongoDB at: ${mongoUri}`);
  await mongoose.connect(mongoUri);
  console.log('Connected to DB.');

  // Clean old attendance
  console.log('Clearing old attendance logs...');
  await AttendanceSession.deleteMany({});
  await AttendanceRecord.deleteMany({});
  await AttendanceOverrideHistory.deleteMany({});
  await AttendanceAuditLog.deleteMany({});
  console.log('Cleared old logs.');

  // Fetch dependencies
  const students = await Student.find({ status: 'Active' });
  const teachers = await Teacher.find({});
  const subjects = await Subject.find({});
  const periods = await Period.find({});
  const adminUser = await User.findOne({ role: 'admin' });

  if (students.length === 0 || teachers.length === 0 || subjects.length === 0 || periods.length === 0 || !adminUser) {
    console.error('Missing required database dependencies (students, teachers, subjects, periods, or admin user). Run normal seed.js first.');
    process.exit(1);
  }

  // Get or Create Timetable slots
  let slots = await Timetable.find({});
  if (slots.length === 0) {
    console.log('No weekly timetable slots found. Creating some dummy slots...');
    const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const sampleClasses = ['Class 10', 'Class 9', 'Class 8', 'LKG', 'UKG'];
    
    for (let i = 0; i < 15; i++) {
      const slot = new Timetable({
        class: sampleClasses[i % sampleClasses.length],
        subject: subjects[i % subjects.length]._id,
        teacher: teachers[i % teachers.length]._id,
        period: periods[i % periods.length]._id,
        day: weekdays[i % weekdays.length],
        room: `Room ${101 + i}`
      });
      await slot.save();
    }
    slots = await Timetable.find({});
    console.log(`Created ${slots.length} weekly timetable slots.`);
  }

  console.log(`Generating attendance sessions for the past 20 days...`);
  const today = new Date();
  
  for (let d = 20; d >= 0; d--) {
    const sessionDate = new Date();
    sessionDate.setDate(today.getDate() - d);
    sessionDate.setHours(12, 0, 0, 0);

    const dayName = sessionDate.toLocaleDateString('en-US', { weekday: 'long' });
    // Find slot matching dayName
    const matchingSlots = slots.filter(s => s.day === dayName);

    for (const slot of matchingSlots) {
      // Find students in this class
      const classStudents = students.filter(s => s.class === slot.class);
      if (classStudents.length === 0) continue;

      const randomVal = Math.random();
      let status = 'Completed';
      let isLocked = false;
      if (randomVal > 0.8) {
        status = 'Locked';
        isLocked = true;
      } else if (randomVal > 0.6) {
        status = 'Overridden';
      }

      const session = new AttendanceSession({
        timetableSlotId: slot._id,
        classId: slot.class,
        subjectId: slot.subject,
        teacherId: slot.teacher,
        periodId: slot.period,
        day: dayName,
        date: sessionDate,
        createdBy: adminUser._id,
        status,
        isLocked
      });
      await session.save();

      // Create attendance records
      const recordsToInsert = [];
      for (const st of classStudents) {
        const rate = Math.random();
        let recStatus = 'Present';
        let remarks = '';
        if (rate > 0.92) {
          recStatus = 'Absent';
        } else if (rate > 0.85) {
          recStatus = 'Late';
          remarks = 'Late by 10 mins';
        } else if (rate > 0.80) {
          recStatus = 'Leave';
          remarks = 'Parent submitted leave request';
        }

        recordsToInsert.push({
          attendanceSessionId: session._id,
          studentId: st._id,
          status: recStatus,
          remarks
        });
      }
      await AttendanceRecord.insertMany(recordsToInsert);

      // Create a few overrides if overridden status
      if (status === 'Overridden') {
        const overrideCount = Math.min(2, classStudents.length);
        for (let i = 0; i < overrideCount; i++) {
          const st = classStudents[i];
          const oldStatus = 'Absent';
          const newStatus = 'Present';
          
          const overrideLog = new AttendanceOverrideHistory({
            attendanceSessionId: session._id,
            studentId: st._id,
            oldStatus,
            newStatus,
            modifiedBy: adminUser._id,
            reason: 'Corrected log entry error'
          });
          await overrideLog.save();
        }

        const audit = new AttendanceAuditLog({
          attendanceSessionId: session._id,
          action: 'Override',
          performedBy: adminUser._id,
          description: `Overrode student records status logs for class ${session.classId}`
        });
        await audit.save();
      } else {
        const audit = new AttendanceAuditLog({
          attendanceSessionId: session._id,
          action: 'Created',
          performedBy: adminUser._id,
          description: `Created attendance log for ${session.classId} on ${sessionDate.toLocaleDateString()}`
        });
        await audit.save();
      }

      if (isLocked) {
        const lockAudit = new AttendanceAuditLog({
          attendanceSessionId: session._id,
          action: 'Locked',
          performedBy: adminUser._id,
          description: `Locked attendance session for class ${session.classId}`
        });
        await lockAudit.save();
      }
    }
  }

  console.log('Database attendance seeding completed successfully!');
  await mongoose.connection.close();
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
