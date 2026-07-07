const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mongoose = require('mongoose');
const Student = require('./src/models/Student');
const Teacher = require('./src/models/Teacher');

const classes = [
  'LKG', 'UKG',
  'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5',
  'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10',
  'Class 11 Science', 'Class 11 Commerce',
  'Class 12 Science', 'Class 12 Commerce'
];

const boysNames = ['Aarav', 'Kabir', 'Ishan', 'Vihaan', 'Aditya', 'Arjun', 'Sai', 'Reyansh', 'Vivaan', 'Krishna'];
const girlsNames = ['Aaradhya', 'Diya', 'Ananya', 'Saisha', 'Kiara', 'Myra', 'Prisha', 'Ira', 'Anika', 'Avani'];
const lastNames = ['Sharma', 'Patel', 'Verma', 'Mehra', 'Gupta', 'Iyer', 'Joshi', 'Choudhury', 'Reddy', 'Singh'];
const fatherNames = ['Rajesh', 'Anil', 'Sanjay', 'Vikram', 'Suresh', 'Ramesh', 'Manoj', 'Dilip', 'Vijay', 'Sunil'];
const motherNames = ['Sunita', 'Priya', 'Meena', 'Rekha', 'Anita', 'Geeta', 'Kavita', 'Sangeeta', 'Neeta', 'Shweta'];

const teacherNames = [
  { first: 'Rohan', last: 'Mehta', gender: 'Male' },
  { first: 'Pooja', last: 'Nair', gender: 'Female' },
  { first: 'Siddharth', last: 'Rao', gender: 'Male' },
  { first: 'Neha', last: 'Gupta', gender: 'Female' },
  { first: 'Amit', last: 'Mishra', gender: 'Male' },
  { first: 'Kirti', last: 'Deshmukh', gender: 'Female' },
  { first: 'Rajiv', last: 'Sen', gender: 'Male' },
  { first: 'Sunita', last: 'Kulkarni', gender: 'Female' },
  { first: 'Vikram', last: 'Bose', gender: 'Male' },
  { first: 'Shalini', last: 'Pandey', gender: 'Female' },
  { first: 'Manoj', last: 'Trivedi', gender: 'Male' },
  { first: 'Divya', last: 'Joshi', gender: 'Female' },
  { first: 'Sanjay', last: 'Varma', gender: 'Male' },
  { first: 'Preeti', last: 'Saxena', gender: 'Female' },
  { first: 'Harish', last: 'Patel', gender: 'Male' }
];

const qualifications = ['M.Sc Physics, B.Ed', 'M.A English Literature', 'PhD Mathematics', 'M.Sc Chemistry', 'B.Tech Computer Science', 'M.A History & Civics, B.Ed', 'M.Com, CA Inter', 'PhD Zoology', 'MCA'];
const teacherSubjects = [
  ['Physics', 'Mathematics'],
  ['English', 'Social Studies'],
  ['Mathematics'],
  ['Chemistry', 'Science'],
  ['Computer Science', 'Mathematics'],
  ['History', 'Geography'],
  ['Accounts', 'Business Studies'],
  ['Biology', 'Science'],
  ['Computer Science']
];

const studentAvatars = [
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200&h=200',
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=200&h=200',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=200&h=200',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200&h=200',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200&h=200',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200&h=200',
];

const teacherAvatars = [
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200&h=200',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=200&h=200',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=200&h=200',
  'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=200&h=200',
];

async function seed() {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ck_classes';
    console.log(`Connecting to MongoDB at: ${mongoUri}`);
    await mongoose.connect(mongoUri);
    console.log('Connected to DB.');

    // 1. Clean existing records
    console.log('Clearing existing students and teachers...');
    await Student.deleteMany({});
    await Teacher.deleteMany({});
    console.log('Cleared successfully.');

    // 2. Generate 20 students
    console.log('Generating 20 students...');
    const studentsList = [];
    for (let i = 0; i < 20; i++) {
      const isMale = i % 2 === 0;
      const firstName = isMale ? boysNames[Math.floor(Math.random() * boysNames.length)] : girlsNames[Math.floor(Math.random() * girlsNames.length)];
      const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
      const classOption = classes[i % classes.length];
      const admissionDate = new Date(Date.now() - Math.floor(Math.random() * 365 * 2 * 24 * 60 * 60 * 1000)); // Last 2 years
      const status = i === 4 || i === 12 ? 'Inactive' : 'Active';
      const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}.${i}@ckclasses.com`;
      const phone = `9${String(Math.floor(100000000 + Math.random() * 900000000))}`;
      const parentPhone = `9${String(Math.floor(100000000 + Math.random() * 900000000))}`;
      const parentFather = fatherNames[Math.floor(Math.random() * fatherNames.length)] + ' ' + lastName;
      const parentMother = motherNames[Math.floor(Math.random() * motherNames.length)] + ' ' + lastName;

      // Unsplash avatar for some, initials (empty photo object) for others
      const hasPhoto = i % 3 !== 0;
      const photoObj = hasPhoto ? {
        public_id: `seed_student_${i}`,
        secure_url: studentAvatars[i % studentAvatars.length]
      } : {
        public_id: '',
        secure_url: ''
      };

      studentsList.push({
        firstName,
        lastName,
        gender: isMale ? 'Male' : 'Female',
        dateOfBirth: new Date(2008 + (i % 7), i % 12, (i % 28) + 1),
        email,
        phone,
        parentPhone,
        fatherName: parentFather,
        motherName: parentMother,
        address: `${20 + i}, MG Road, Landmark Towers`,
        city: 'Mumbai',
        state: 'Maharashtra',
        country: 'India',
        pincode: '400001',
        bloodGroup: ['A+', 'B+', 'O+', 'AB+', 'A-', 'B-'][i % 6],
        category: 'General',
        religion: 'Hinduism',
        class: classOption,
        admissionDate,
        status,
        photo: photoObj,
        occupation: 'Business'
      });
    }

    // Save students sequentially to trigger pre-save sequence Hook
    for (const studentData of studentsList) {
      const student = new Student(studentData);
      await student.save();
    }
    console.log('Seeded 20 students successfully.');

    // 3. Generate 15 teachers
    console.log('Generating 15 teachers...');
    const teachersList = [];
    for (let i = 0; i < 15; i++) {
      const tInfo = teacherNames[i];
      const email = `${tInfo.first.toLowerCase()}.${tInfo.last.toLowerCase()}@ckclasses.com`;
      const phone = `9${String(Math.floor(100000000 + Math.random() * 900000000))}`;
      const experience = 3 + (i % 15);
      const salary = 35000 + (i * 8000);
      const joiningDate = new Date(Date.now() - Math.floor(Math.random() * 365 * 3 * 24 * 60 * 60 * 1000)); // Last 3 years
      const status = i === 3 || i === 11 ? 'Inactive' : 'Active';

      const hasPhoto = i % 4 !== 0;
      const photoObj = hasPhoto ? {
        public_id: `seed_teacher_${i}`,
        secure_url: teacherAvatars[i % teacherAvatars.length]
      } : {
        public_id: '',
        secure_url: ''
      };

      const qIdx = i % qualifications.length;

      teachersList.push({
        firstName: tInfo.first,
        lastName: tInfo.last,
        gender: tInfo.gender,
        dateOfBirth: new Date(1975 + (i * 2), i % 12, (i % 28) + 1),
        email,
        phone,
        qualification: qualifications[qIdx],
        experience,
        subjects: teacherSubjects[qIdx],
        salary,
        joiningDate,
        address: `${100 + i}, Linking Road, Bandra West`,
        city: 'Mumbai',
        pincode: '400050',
        status,
        photo: photoObj
      });
    }

    // Save teachers sequentially to trigger pre-save sequence Hook
    for (const teacherData of teachersList) {
      const teacher = new Teacher(teacherData);
      await teacher.save();
    }
    console.log('Seeded 15 teachers successfully.');

    // 4. Generate 40-50 subjects
    console.log('Generating subjects...');
    const Subject = require('./src/models/Subject');
    await Subject.deleteMany({});
    console.log('Cleared existing subjects.');
    
    const dbTeachers = await Teacher.find({});
    const subjectNames = {
      'LKG': [
        { name: 'English Alphabet & Phonics', code: 'LKG-ENG', type: 'Theory', periods: 5, color: '#3b82f6' },
        { name: 'Number Work & Counting', code: 'LKG-MAT', type: 'Theory', periods: 5, color: '#10b981' },
        { name: 'Rhymes & Storytelling', code: 'LKG-RHY', type: 'Theory', periods: 3, color: '#f59e0b' }
      ],
      'UKG': [
        { name: 'English Primer', code: 'UKG-ENG', type: 'Theory', periods: 5, color: '#3b82f6' },
        { name: 'Simple Arithmetic', code: 'UKG-MAT', type: 'Theory', periods: 5, color: '#10b981' },
        { name: 'General Awareness', code: 'UKG-EVS', type: 'Theory', periods: 3, color: '#14b8a6' }
      ],
      'Class 1': [
        { name: 'English Literature', code: 'C1-ENG', type: 'Theory', periods: 6, color: '#3b82f6' },
        { name: 'Mathematics Primary', code: 'C1-MAT', type: 'Theory', periods: 6, color: '#10b981' },
        { name: 'Art & Craft', code: 'C1-ART', type: 'Practical', periods: 2, color: '#ec4899' }
      ],
      'Class 2': [
        { name: 'English Literature', code: 'C2-ENG', type: 'Theory', periods: 6, color: '#3b82f6' },
        { name: 'Mathematics Primary', code: 'C2-MAT', type: 'Theory', periods: 6, color: '#10b981' },
        { name: 'General Science', code: 'C2-SCI', type: 'Theory', periods: 4, color: '#f59e0b' }
      ],
      'Class 3': [
        { name: 'English Literature', code: 'C3-ENG', type: 'Theory', periods: 6, color: '#3b82f6' },
        { name: 'Mathematics Primary', code: 'C3-MAT', type: 'Theory', periods: 6, color: '#10b981' },
        { name: 'Environmental Studies', code: 'C3-EVS', type: 'Theory', periods: 4, color: '#14b8a6' }
      ],
      'Class 4': [
        { name: 'English Grammar', code: 'C4-ENG', type: 'Theory', periods: 6, color: '#3b82f6' },
        { name: 'Mathematics', code: 'C4-MAT', type: 'Theory', periods: 6, color: '#10b981' },
        { name: 'Social Studies', code: 'C4-SST', type: 'Theory', periods: 4, color: '#8b5cf6' }
      ],
      'Class 5': [
        { name: 'English Grammar', code: 'C5-ENG', type: 'Theory', periods: 6, color: '#3b82f6' },
        { name: 'Mathematics', code: 'C5-MAT', type: 'Theory', periods: 6, color: '#10b981' },
        { name: 'General Science', code: 'C5-SCI', type: 'Theory', periods: 4, color: '#f59e0b' }
      ],
      'Class 6': [
        { name: 'English Language', code: 'C6-ENG', type: 'Theory', periods: 5, color: '#3b82f6' },
        { name: 'Mathematics Core', code: 'C6-MAT', type: 'Theory', periods: 6, color: '#10b981' },
        { name: 'History & Civics', code: 'C6-HIS', type: 'Theory', periods: 4, color: '#8b5cf6' }
      ],
      'Class 7': [
        { name: 'English Language', code: 'C7-ENG', type: 'Theory', periods: 5, color: '#3b82f6' },
        { name: 'Mathematics Core', code: 'C7-MAT', type: 'Theory', periods: 6, color: '#10b981' },
        { name: 'Geography', code: 'C7-GEO', type: 'Theory', periods: 4, color: '#06b6d4' }
      ],
      'Class 8': [
        { name: 'English Language', code: 'C8-ENG', type: 'Theory', periods: 5, color: '#3b82f6' },
        { name: 'Mathematics Core', code: 'C8-MAT', type: 'Theory', periods: 6, color: '#10b981' },
        { name: 'General Science', code: 'C8-SCI', type: 'Theory', periods: 5, color: '#f59e0b' }
      ],
      'Class 9': [
        { name: 'English Literature', code: 'C9-ENG', type: 'Theory', periods: 5, color: '#3b82f6' },
        { name: 'Mathematics High', code: 'C9-MAT', type: 'Theory', periods: 6, color: '#10b981' },
        { name: 'Physics Theory', code: 'C9-PHY', type: 'Theory', periods: 4, color: '#f59e0b' },
        { name: 'Computer Applications', code: 'C9-COMP', type: 'Practical', periods: 3, color: '#14b8a6' }
      ],
      'Class 10': [
        { name: 'English Literature', code: 'C10-ENG', type: 'Theory', periods: 5, color: '#3b82f6' },
        { name: 'Mathematics High', code: 'C10-MAT', type: 'Theory', periods: 6, color: '#10b981' },
        { name: 'Chemistry Theory', code: 'C10-CHM', type: 'Theory', periods: 4, color: '#ea580c' },
        { name: 'Science Laboratory', code: 'C10-LAB', type: 'Practical', periods: 2, color: '#a855f7' }
      ],
      'Class 11 Science': [
        { name: 'Physics Higher Secondary', code: 'C11S-PHY', type: 'Theory', periods: 5, color: '#3b82f6' },
        { name: 'Chemistry Higher Secondary', code: 'C11S-CHM', type: 'Theory', periods: 5, color: '#ea580c' },
        { name: 'Mathematics Advanced', code: 'C11S-MAT', type: 'Theory', periods: 6, color: '#10b981' },
        { name: 'Physics Lab Session', code: 'C11S-PHYL', type: 'Practical', periods: 2, color: '#06b6d4' }
      ],
      'Class 11 Commerce': [
        { name: 'Double Entry Book Keeping', code: 'C11C-ACC', type: 'Theory', periods: 6, color: '#f59e0b' },
        { name: 'Business Studies Basics', code: 'C11C-BST', type: 'Theory', periods: 5, color: '#14b8a6' },
        { name: 'Introductory Microeconomics', code: 'C11C-ECO', type: 'Theory', periods: 5, color: '#8b5cf6' },
        { name: 'English Core', code: 'C11C-ENG', type: 'Theory', periods: 4, color: '#ec4899' }
      ],
      'Class 12 Science': [
        { name: 'Physics Advanced Secondary', code: 'C12S-PHY', type: 'Theory', periods: 5, color: '#3b82f6' },
        { name: 'Chemistry Advanced Secondary', code: 'C12S-CHM', type: 'Theory', periods: 5, color: '#ea580c' },
        { name: 'Mathematics Advanced II', code: 'C12S-MAT', type: 'Theory', periods: 6, color: '#10b981' },
        { name: 'Chemistry Lab Session', code: 'C12S-CHML', type: 'Practical', periods: 2, color: '#06b6d4' }
      ],
      'Class 12 Commerce': [
        { name: 'Company Accounts & Analysis', code: 'C12C-ACC', type: 'Theory', periods: 6, color: '#f59e0b' },
        { name: 'Business Studies Management', code: 'C12C-BST', type: 'Theory', periods: 5, color: '#14b8a6' },
        { name: 'Introductory Macroeconomics', code: 'C12C-ECO', type: 'Theory', periods: 5, color: '#8b5cf6' },
        { name: 'English Core Advanced', code: 'C12C-ENG', type: 'Theory', periods: 4, color: '#ec4899' }
      ]
    };

    const subjectsList = [];
    let tIdx = 0;
    for (const [cls, subjs] of Object.entries(subjectNames)) {
      for (const sub of subjs) {
        const assignedTeacher = dbTeachers[tIdx % dbTeachers.length]._id;
        tIdx++;
        const status = Math.random() > 0.15 ? 'Active' : 'Inactive';
        
        subjectsList.push({
          name: sub.name,
          code: sub.code,
          class: cls,
          assignedTeacher,
          periodsPerWeek: sub.periods,
          color: sub.color,
          description: `Comprehensive instruction for ${sub.name} tailored for ${cls} students.`,
          status
        });
      }
    }

    for (const subData of subjectsList) {
      const subject = new Subject(subData);
      await subject.save();
    }
    console.log(`Seeded ${subjectsList.length} subjects successfully.`);

    // 4. Seed Periods and Timetable slots
    console.log('Clearing existing periods...');
    const Period = require('./src/models/Period');
    await Period.deleteMany({});

    console.log('Seeding default coaching period settings...');
    const defaults = [
      { name: 'Period 1', type: 'period', startTime: '04:00 PM', endTime: '05:00 PM', order: 1 },
      { name: 'Period 2', type: 'period', startTime: '05:00 PM', endTime: '06:00 PM', order: 2 },
      { name: 'Period 3', type: 'period', startTime: '06:00 PM', endTime: '07:00 PM', order: 3 },
      { name: 'Period 4', type: 'period', startTime: '07:00 PM', endTime: '08:00 PM', order: 4 }
    ];
    const dbPeriods = await Period.insertMany(defaults);
    const activePeriods = dbPeriods.filter(p => p.type === 'period');

    console.log('Clearing existing timetable slots...');
    const Timetable = require('./src/models/Timetable');
    await Timetable.deleteMany({});

    console.log('Generating demo timetable slots...');
    const dbSubjects = await Subject.find({}).populate('assignedTeacher');
    
    // Group subjects by class name
    const subjectsByClass = {};
    for (const sub of dbSubjects) {
      if (!subjectsByClass[sub.class]) {
        subjectsByClass[sub.class] = [];
      }
      subjectsByClass[sub.class].push(sub);
    }

    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const timetableEntries = [];

    // Track assigned teacher periods to avoid conflicts: { `Day-PeriodObjectId-TeacherId`: true }
    const busyTeachers = {};
    // Track assigned room periods to avoid conflicts: { `Day-PeriodObjectId-RoomNo`: true }
    const busyRooms = {};

    const targetClasses = [
      'Class 1', 'Class 5', 'Class 8', 'Class 10',
      'Class 11 Science', 'Class 11 Commerce',
      'Class 12 Science', 'Class 12 Commerce'
    ];

    for (const className of targetClasses) {
      const classSubjects = subjectsByClass[className] || [];
      if (classSubjects.length === 0) continue;

      let slotsScheduled = 0;
      for (const day of days) {
        for (const period of activePeriods) {
          if (slotsScheduled >= 12) break; // ~50% of 24 maximum possible slots

          // Find a subject whose teacher and room is free in this slot
          let chosenSubject = null;
          let chosenRoom = null;
          for (const sub of classSubjects) {
            const teacherId = sub.assignedTeacher?._id || sub.assignedTeacher;
            if (!teacherId) continue;

            const teacherKey = `${day}-${period._id}-${teacherId}`;
            if (!busyTeachers[teacherKey]) {
              const rooms = ['Room 101', 'Room 102', 'Room 103', 'Room 104', 'Lab A', 'Lab B'];
              for (const r of rooms) {
                const roomKey = `${day}-${period._id}-${r}`;
                if (!busyRooms[roomKey]) {
                  chosenSubject = sub;
                  chosenRoom = r;
                  busyTeachers[teacherKey] = true;
                  busyRooms[roomKey] = true;
                  break;
                }
              }
              if (chosenSubject) break;
            }
          }

          if (chosenSubject) {
            timetableEntries.push({
              class: className,
              day,
              period: period._id,
              subject: chosenSubject._id,
              teacher: chosenSubject.assignedTeacher._id || chosenSubject.assignedTeacher,
              room: chosenRoom,
              remarks: 'Scheduled coaching lecture',
              academicYear: '2026-2027'
            });
            slotsScheduled++;
          }
        }
        if (slotsScheduled >= 12) break;
      }
    }

    await Timetable.insertMany(timetableEntries);
    console.log(`Seeded ${timetableEntries.length} timetable entries successfully.`);

  } catch (error) {
    console.error('Seeding process failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB.');
  }
}

seed();
