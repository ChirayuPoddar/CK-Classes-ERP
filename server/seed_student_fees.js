const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mongoose = require('mongoose');
const Student = require('./src/models/Student');
const FeeStructure = require('./src/models/FeeStructure');
const StudentFee = require('./src/models/StudentFee');

async function seed() {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ck_classes';
    console.log(`Connecting to MongoDB at: ${mongoUri}`);
    await mongoose.connect(mongoUri);
    console.log('Connected to DB.');

    // 1. Clear existing student fee records
    console.log('Clearing student fees...');
    await StudentFee.deleteMany({});
    console.log('Cleared successfully.');

    // 2. Fetch students and structures
    const students = await Student.find({ status: 'Active' });
    const structures = await FeeStructure.find({});

    if (students.length === 0 || structures.length === 0) {
      console.warn('Cannot seed: Students or Fee Structures collection is empty. Run seed.js first.');
      return;
    }

    console.log(`Found ${students.length} active students and ${structures.length} fee structures.`);

    // Group fee structures by course to match assignments properly
    const structuresByCourse = {};
    for (const fs of structures) {
      if (!structuresByCourse[fs.course]) {
        structuresByCourse[fs.course] = [];
      }
      structuresByCourse[fs.course].push(fs);
    }

    // 3. Generate assignments
    console.log('Generating student fee assignments...');
    const list = [];
    let count = 0;

    for (const stud of students) {
      if (count >= 25) break;

      // Find structure matching student's class, or fallback to the first structure
      let matchedFs = null;
      const classKey = stud.class;
      if (structuresByCourse[classKey] && structuresByCourse[classKey].length > 0) {
        matchedFs = structuresByCourse[classKey][0];
      } else {
        matchedFs = structures[count % structures.length];
      }

      const tuition = matchedFs.tuitionFee || 0;
      const transport = matchedFs.transportFee || 0;
      const total = tuition + transport;

      // Set some due dates in the past and some in the future
      let dueDate = new Date(Date.now() + 15 * 24 * 60 * 60 * 1000); // 15 days in future
      if (count % 4 === 0) {
        dueDate = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000); // 5 days in past (Overdue if pending > 0)
      }

      // Vary paid amounts to show Unpaid (0), Partial (some amount), and Paid (total amount)
      let paid = 0;
      if (count % 3 === 0) {
        paid = total; // Paid
      } else if (count % 3 === 1) {
        paid = Math.floor(total * 0.4); // Partial
      } else {
        paid = 0; // Unpaid
      }

      const payments = [];
      if (paid > 0) {
        // Log transaction history
        payments.push({
          receiptNo: 'REC-' + Math.floor(100000 + Math.random() * 900000),
          amount: paid,
          paymentMethod: ['Cash', 'UPI', 'Cheque', 'Bank Transfer'][count % 4],
          paidAt: new Date(Date.now() - Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000)), // Last 30 days
          notes: 'Standard fee installment paid.',
          collectedBy: 'Admin'
        });
      }

      // Determine status
      let status = 'Unpaid';
      const isOverdue = dueDate < new Date();
      if (paid >= total) {
        status = 'Paid';
      } else if (isOverdue) {
        status = 'Overdue';
      } else if (paid > 0) {
        status = 'Partial';
      }

      list.push({
        student: stud._id,
        feeStructure: matchedFs._id,
        tuitionFee: tuition,
        transportFee: transport,
        totalFee: total,
        paidAmount: paid,
        dueDate: dueDate,
        status: status,
        payments: payments
      });

      count++;
    }

    console.log(`Inserting ${list.length} student fee records...`);
    await StudentFee.insertMany(list);
    console.log('Seeded student fees successfully!');

  } catch (error) {
    console.error('Seeding process failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB.');
  }
}

seed();
