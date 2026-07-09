const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mongoose = require('mongoose');
const FeeStructure = require('./src/models/FeeStructure');

const classes = [
  'Nursery', 'LKG', 'UKG',
  'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5',
  'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10',
  'Class 11 Science', 'Class 11 Commerce',
  'Class 12 Science', 'Class 12 Commerce'
];

const academicYears = ['2025-2026', '2026-2027', '2027-2028'];

async function seed() {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ck_classes';
    console.log(`Connecting to MongoDB at: ${mongoUri}`);
    await mongoose.connect(mongoUri);
    console.log('Connected to DB.');

    // 1. Clean existing records
    console.log('Clearing existing fee structures...');
    await FeeStructure.deleteMany({});
    console.log('Cleared successfully.');

    // 2. Generate entries
    console.log('Generating fee structure entries...');
    const list = [];
    
    // We will generate 25 entries across different classes and academic years
    let index = 0;
    for (const year of academicYears) {
      for (const cls of classes) {
        // limit to ~25 entries total to avoid too many duplicate variations
        if (index >= 25) break;

        let tuition = 10000;
        let transport = 2500;

        if (['Nursery', 'LKG', 'UKG'].includes(cls)) {
          tuition = 8000;
          transport = 1500;
        } else if (cls.startsWith('Class') && parseInt(cls.split(' ')[1]) <= 5) {
          tuition = 12000;
          transport = 2000;
        } else if (cls.startsWith('Class') && parseInt(cls.split(' ')[1]) <= 10) {
          tuition = 18000;
          transport = 3000;
        } else if (cls.includes('Science')) {
          tuition = 32000;
          transport = 4500;
        } else if (cls.includes('Commerce')) {
          tuition = 26000;
          transport = 4500;
        }

        // Vary active status
        const status = index % 6 === 0 ? 'Inactive' : 'Active';

        list.push({
          course: cls,
          academicYear: year,
          tuitionFee: tuition,
          transportFee: transport,
          status: status
        });

        index++;
      }
    }

    console.log(`Inserting ${list.length} fee structures...`);
    await FeeStructure.insertMany(list);
    console.log('Successfully seeded fee structures!');

  } catch (error) {
    console.error('Seeding process failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB.');
  }
}

seed();
