import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User';
import { Department, Subject, Timetable } from '../models/Academic';
import { Assignment } from '../models/Assignment';
import { Attendance } from '../models/Attendance';
import { Event } from '../models/Event';
import { LostFound } from '../models/LostFound';
import { Notes } from '../models/Notes';
import { Notice } from '../models/Notice';
import { PlacementJob } from '../models/Placement';
import { Poll } from '../models/Poll';

export const seedDatabase = async () => {
  try {
    console.log('--- DATABASE SEEDING PROCESS STARTED ---');

    // 1. Seed a Default Faculty/Admin User to associate as creator/author of listings
    let adminUser = await User.findOne({ email: 'admin@campusconnect.com' });
    if (!adminUser) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      adminUser = new User({
        fullName: 'Dr. Rajesh Kumar',
        name: 'Dr. Rajesh Kumar',
        email: 'admin@campusconnect.com',
        phone: '9876543210',
        password: hashedPassword,
        role: 'admin',
        department: 'CS',
        isEmailVerified: true,
        isPhoneVerified: true,
        isActive: true
      });
      await adminUser.save();
      console.log('Seeded Default Admin/Faculty User: admin@campusconnect.com');
    }

    // Seed Mock Test Student User for Instant SSO Login
    let mockStudent = await User.findOne({ email: 'student.test@campusconnect.com' });
    if (!mockStudent) {
      const hashedPassword = await bcrypt.hash('Password123!', 10);
      mockStudent = new User({
        fullName: 'Test Student',
        name: 'Test Student',
        email: 'student.test@campusconnect.com',
        phone: '9999999999',
        password: hashedPassword,
        role: 'student',
        department: 'CS',
        branch: 'CSE',
        semester: 6,
        section: 'A',
        enrollmentNumber: '0187CS211025',
        isEmailVerified: true,
        isPhoneVerified: true,
        isActive: true
      });
      await mockStudent.save();
      console.log('Seeded Mock Test Student User: student.test@campusconnect.com');
    }

    // Seed Mock Test Faculty User for testing timetable and updates
    let mockFaculty = await User.findOne({ email: 'faculty.test@campusconnect.com' });
    if (!mockFaculty) {
      const hashedPassword = await bcrypt.hash('Password123!', 10);
      mockFaculty = new User({
        fullName: 'Test Faculty',
        name: 'Test Faculty',
        email: 'faculty.test@campusconnect.com',
        phone: '8888888888',
        password: hashedPassword,
        role: 'faculty',
        department: 'CS',
        isEmailVerified: true,
        isPhoneVerified: true,
        isActive: true
      });
      await mockFaculty.save();
      console.log('Seeded Mock Test Faculty User: faculty.test@campusconnect.com');
    }

    // 2. Seed Departments
    const deptCount = await Department.countDocuments();
    if (deptCount === 0) {
      await Department.insertMany([
        { name: 'Computer Science & Engineering', code: 'CS', headOfDepartment: 'Dr. Rajesh Kumar' },
        { name: 'Information Technology', code: 'IT', headOfDepartment: 'Dr. Alok Patel' },
        { name: 'Electronics & Communication', code: 'ECE', headOfDepartment: 'Dr. Meena Sharma' }
      ]);
      console.log('Seeded Academic Departments: CS, IT, ECE');
    }

    // 3. Seed Subjects
    const subCount = await Subject.countDocuments();
    if (subCount === 0) {
      await Subject.insertMany([
        { name: 'Database Management Systems', code: 'CS301', department: 'CS', credits: 4 },
        { name: 'Operating Systems', code: 'CS302', department: 'CS', credits: 4 },
        { name: 'Design & Analysis of Algorithms', code: 'CS303', department: 'CS', credits: 4 },
        { name: 'Computer Networks', code: 'CS304', department: 'CS', credits: 3 }
      ]);
      console.log('Seeded Academic Subjects');
    }

    // 4. Seed Timetable
    await Timetable.deleteMany({ department: 'CS', batch: '2024-2028' });
    const timetable = new Timetable({
      department: 'CS',
      batch: '2024-2028',
      semester: 6,
      slots: [
        // Monday
        { day: 'Monday', subject: 'APTT', faculty: 'Mr. Abhishek Bhatnagar', startTime: '10:00', endTime: '10:50', room: 'SH-2' },
        { day: 'Monday', subject: 'APTT', faculty: 'Mr. Abhishek Bhatnagar', startTime: '10:50', endTime: '11:40', room: 'SH-2' },
        { day: 'Monday', subject: 'DAL (B1) / SDL (B2)', faculty: 'Ms. Muskan Tirole / Mr. Rakesh Jain', startTime: '11:40', endTime: '12:30', room: 'LAB-1 / LAB-2' },
        { day: 'Monday', subject: 'CN', faculty: 'Mr. Amit Kanungo', startTime: '14:10', endTime: '15:00', room: '23' },
        { day: 'Monday', subject: 'ML', faculty: 'Mr. Rakesh Verma', startTime: '15:00', endTime: '15:50', room: '23' },
        { day: 'Monday', subject: 'ML', faculty: 'Mr. Rakesh Verma', startTime: '15:50', endTime: '16:40', room: '23' },

        // Tuesday
        { day: 'Tuesday', subject: 'Minor Project', faculty: 'Ms. Rati Gupta', startTime: '10:00', endTime: '10:50', room: '23' },
        { day: 'Tuesday', subject: 'Minor Project', faculty: 'Ms. Rati Gupta', startTime: '10:50', endTime: '11:40', room: '23' },
        { day: 'Tuesday', subject: 'CD', faculty: 'Mr. Rakesh Jain', startTime: '11:40', endTime: '12:30', room: '23' },
        { day: 'Tuesday', subject: 'PDP', faculty: 'Mr. Gourav Sharma', startTime: '12:30', endTime: '13:20', room: '23' },
        { day: 'Tuesday', subject: 'ML', faculty: 'Mr. Rakesh Verma', startTime: '14:10', endTime: '15:00', room: '23' },
        { day: 'Tuesday', subject: 'SIG-CP', faculty: 'Mr. Shreyas Pagare', startTime: '15:00', endTime: '15:50', room: 'CC-V' },
        { day: 'Tuesday', subject: 'SIG-CP', faculty: 'Mr. Shreyas Pagare', startTime: '15:50', endTime: '16:40', room: 'CC-V' },

        // Wednesday
        { day: 'Wednesday', subject: 'CD', faculty: 'Mr. Rakesh Jain', startTime: '10:00', endTime: '10:50', room: '23' },
        { day: 'Wednesday', subject: 'PM', faculty: 'Ms. Megha Birthare', startTime: '10:50', endTime: '11:40', room: '23' },
        { day: 'Wednesday', subject: 'ML', faculty: 'Mr. Rakesh Verma', startTime: '11:40', endTime: '12:30', room: '23' },
        { day: 'Wednesday', subject: 'PDP', faculty: 'Mr. Gourav Sharma', startTime: '12:30', endTime: '13:20', room: '23' },
        { day: 'Wednesday', subject: 'CN', faculty: 'Mr. Amit Kanungo', startTime: '14:10', endTime: '15:00', room: '23' },
        { day: 'Wednesday', subject: 'SIG-CP', faculty: 'Mr. Shreyas Pagare', startTime: '15:00', endTime: '15:50', room: 'CC-V' },
        { day: 'Wednesday', subject: 'SIG-CP', faculty: 'Mr. Shreyas Pagare', startTime: '15:50', endTime: '16:40', room: 'CC-V' },

        // Thursday
        { day: 'Thursday', subject: 'DAL (B2) / SDL (B1)', faculty: 'Ms. Muskan Tirole / Mr. Rakesh Jain', startTime: '10:00', endTime: '10:50', room: 'LAB-1 / LAB-2' },
        { day: 'Thursday', subject: 'DAL (B2) / SDL (B1)', faculty: 'Ms. Muskan Tirole / Mr. Rakesh Jain', startTime: '10:50', endTime: '11:40', room: 'LAB-1 / LAB-2' },
        { day: 'Thursday', subject: 'ML (B2) / CN (B1)', faculty: 'Mr. Rakesh Verma / Mr. Amit Kanungo', startTime: '11:40', endTime: '12:30', room: 'LAB-1 / LAB-5' },
        { day: 'Thursday', subject: 'ML (B2) / CN (B1)', faculty: 'Mr. Rakesh Verma / Mr. Amit Kanungo', startTime: '12:30', endTime: '13:20', room: 'LAB-1 / LAB-5' },
        { day: 'Thursday', subject: 'CD', faculty: 'Mr. Rakesh Jain', startTime: '14:10', endTime: '15:00', room: '23' },
        { day: 'Thursday', subject: 'PM', faculty: 'Ms. Megha Birthare', startTime: '15:00', endTime: '15:50', room: '23' },
        { day: 'Thursday', subject: 'CN', faculty: 'Mr. Amit Kanungo', startTime: '15:50', endTime: '16:40', room: '23' },

        // Friday
        { day: 'Friday', subject: 'PM', faculty: 'Ms. Megha Birthare', startTime: '10:00', endTime: '10:50', room: '23' },
        { day: 'Friday', subject: 'PDP', faculty: 'Mr. Gourav Sharma', startTime: '10:50', endTime: '11:40', room: '23' },
        { day: 'Friday', subject: 'CN', faculty: 'Mr. Amit Kanungo', startTime: '11:40', endTime: '12:30', room: '23' },
        { day: 'Friday', subject: 'CD', faculty: 'Mr. Rakesh Jain', startTime: '12:30', endTime: '13:20', room: '23' },
        { day: 'Friday', subject: 'Aptitude Test', faculty: 'T&P Cell', startTime: '14:10', endTime: '15:00', room: '23' },
        { day: 'Friday', subject: 'ML (B1) / CN (B2)', faculty: 'Mr. Rakesh Verma / Mr. Amit Kanungo', startTime: '15:00', endTime: '15:50', room: 'LAB-1 / LAB-5' },
        { day: 'Friday', subject: 'ML (B1) / CN (B2)', faculty: 'Mr. Rakesh Verma / Mr. Amit Kanungo', startTime: '15:50', endTime: '16:40', room: 'LAB-1 / LAB-5' }
      ],
      lastUpdatedBy: adminUser._id
    });
    await timetable.save();
    console.log('Seeded Updated Timetable for CS (2024-2028)');

    // 5. Seed Placements Job drives
    const jobCount = await PlacementJob.countDocuments();
    if (jobCount === 0) {
      await PlacementJob.insertMany([
        {
          company: 'Google India',
          role: 'Associate Software Engineer',
          description: 'Looking for enthusiastic engineering graduates with strong foundations in DSA, OS, Networks, and programming languages like C++, Java or Go.',
          eligibilityCGPA: 8.0,
          packageLPA: 32,
          deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days out
          registeredStudents: [],
          createdBy: adminUser._id
        },
        {
          company: 'Microsoft',
          role: 'Support Engineer Intern',
          description: 'Focus on cloud technologies, systems diagnosis, and scripting support tools. Knowledge of Azure, virtualization, and systems administration is a plus.',
          eligibilityCGPA: 7.0,
          packageLPA: 18,
          deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days out
          registeredStudents: [],
          createdBy: adminUser._id
        },
        {
          company: 'Indore Tech Corp',
          role: 'Junior Full Stack Developer',
          description: 'Build robust web applications using React, Node.js, Express, and MongoDB. Fast-paced startup environment.',
          eligibilityCGPA: 6.5,
          packageLPA: 8,
          deadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days out
          registeredStudents: [],
          createdBy: adminUser._id
        }
      ]);
      console.log('Seeded Placement Job Drives');
    }

    // 6. Seed Notices
    const noticeCount = await Notice.countDocuments();
    if (noticeCount === 0) {
      await Notice.insertMany([
        {
          title: 'Semester End Examination Schedule',
          content: 'The Semester End examinations will commence from July 10th. All students must complete and submit exam forms and clear pending fees by July 2nd. Hall tickets will be issued by your department HOD from July 5th onwards.',
          roleAudience: ['student', 'faculty'],
          departmentAudience: 'All',
          createdBy: adminUser._id,
          aiSummary: '• Exams start: July 10th.\n• Exam forms deadline: July 2nd.\n• Hall ticket collection: July 5th onwards from HOD.',
          translations: {
            hi: 'सेमेस्टर परीक्षा 10 जुलाई से शुरू होगी। सभी छात्रों को 2 जुलाई तक परीक्षा फॉर्म जमा करना होगा। हॉल टिकट 5 जुलाई से विभाग के अध्यक्ष से प्राप्त किया जा सकता है।',
            es: 'Los exámenes de fin de semestre comenzarán el 10 de julio. Todos los estudiantes deben completar los formularios de examen y pagar las tarifas pendientes antes del 2 de julio.'
          }
        },
        {
          title: 'Google Placement Pre-placement Talk',
          content: 'Google placement coordinators will host a pre-placement virtual talk on June 30th at 4:00 PM for all eligible 6th-semester CS/IT students. Attendance is highly recommended.',
          roleAudience: ['student'],
          departmentAudience: 'CS',
          createdBy: adminUser._id,
          aiSummary: '• Event: Google pre-placement talk.\n• Date/Time: June 30th, 4:00 PM.\n• Target Audience: 6th Sem CS/IT students.',
          translations: {}
        }
      ]);
      console.log('Seeded Notices');
    }

    // 7. Seed Events
    const eventCount = await Event.countDocuments();
    if (eventCount === 0) {
      await Event.insertMany([
        {
          title: 'Indore Hacks 2026',
          description: 'A 36-hour local hackathon focused on solving real-world college automation and municipal problems. Win cash prizes and internship tracks.',
          type: 'hackathon',
          date: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000), // 4 days out
          location: 'Main Seminar Hall, CSE Block',
          organizer: 'Campus CSE Committee',
          registeredStudents: [],
          createdBy: adminUser._id
        },
        {
          title: 'Generative AI and Cloud Architectures Workshop',
          description: 'Hands-on training session on deploying custom deep learning architectures and LLMs using cloud endpoints (AWS/Google Cloud).',
          type: 'workshop',
          date: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000), // 8 days out
          location: 'Advanced Computing Lab 1',
          organizer: 'Indore AI Group',
          registeredStudents: [],
          createdBy: adminUser._id
        }
      ]);
      console.log('Seeded Campus Events');
    }

    // 8. Seed Lost & Found items
    const lfCount = await LostFound.countDocuments();
    if (lfCount === 0) {
      await LostFound.insertMany([
        {
          title: 'Black HP Laptop Charger',
          description: 'Found a standard HP laptop adapter charger in Room 304 on Thursday evening. It has a blue circular tip pin.',
          status: 'found',
          locationSeen: 'Room 304, CSE block',
          contactEmail: 'admin@campusconnect.com',
          reportedBy: adminUser._id
        },
        {
          title: 'Lost Blue Milton Water Bottle',
          description: 'Lost my metallic blue Milton bottle with a silver cap. Probably left it near the sports arena playground.',
          status: 'lost',
          locationSeen: 'Sports Arena playground',
          contactEmail: 'admin@campusconnect.com',
          reportedBy: adminUser._id
        }
      ]);
      console.log('Seeded Lost & Found Items');
    }

    // 9. Seed Notes & Library docs
    const notesCount = await Notes.countDocuments();
    if (notesCount === 0) {
      await Notes.insertMany([
        {
          title: 'DBMS Normalization Complete Notes',
          description: 'Comprehensive study material covering First Normal Form (1NF), Second Normal Form (2NF), Third Normal Form (3NF), and Boyce-Codd Normal Form (BCNF) with example tables.',
          fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          fileType: 'pdf',
          uploadedBy: adminUser._id,
          department: 'CS',
          subject: 'DBMS',
          ratings: [],
          comments: [],
          views: 45,
          downloadsCount: 12
        },
        {
          title: 'Operating Systems CPU Scheduling Guide',
          description: 'Lectures slides detailing Shortest Job First, Round Robin, FCFS scheduling algorithms with Gantt Chart examples.',
          fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          fileType: 'pdf',
          uploadedBy: adminUser._id,
          department: 'CS',
          subject: 'OS',
          ratings: [],
          comments: [],
          views: 32,
          downloadsCount: 8
        }
      ]);
      console.log('Seeded Notes & Library Docs');
    }

    // 10. Seed Polls
    const pollCount = await Poll.countDocuments();
    if (pollCount === 0) {
      await Poll.insertMany([
        {
          question: 'Should we hold इंदौर हैक्स 2026 hackathon in hybrid mode?',
          options: [
            { text: 'Yes, fully virtual presentation hybrid mode is best', voters: [] },
            { text: 'No, fully on-campus offline coding represents authentic hackathon vibes', voters: [] },
            { text: 'Undecided / Neutral', voters: [] }
          ],
          createdBy: adminUser._id,
          expiresAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) // 3 days out
        }
      ]);
      console.log('Seeded Survey Polls');
    }

    // 11. Seed Assignments
    const assignmentCount = await Assignment.countDocuments();
    if (assignmentCount === 0) {
      await Assignment.insertMany([
        {
          title: 'Assignment 1: SQL Queries and Joins',
          description: 'Write SQL statements to create tables, insert sample schema, and perform Left, Right, and Full Outer Joins as detailed in the attachment guidelines. Submit your answers in PDF format.',
          department: 'CS',
          subject: 'DBMS',
          batch: '2024-2028',
          deadline: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000), // 4 days out
          maxMarks: 50,
          attachments: [],
          createdBy: adminUser._id
        },
        {
          title: 'Assignment 2: CPU Scheduling Process Simulation',
          description: 'Implement a scheduling simulation script that calculates average waiting time and turnaround time for Round Robin (time quantum = 2ms) and Priority scheduling algorithms.',
          department: 'CS',
          subject: 'OS',
          batch: '2024-2028',
          deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days out
          maxMarks: 100,
          attachments: [],
          createdBy: adminUser._id
        }
      ]);
      console.log('Seeded Assignments');
    }

    console.log('--- DATABASE SEEDING COMPLETED SUCCESSFULLY ---');
  } catch (error) {
    console.error('Error during database seeding:', error);
  }
};
