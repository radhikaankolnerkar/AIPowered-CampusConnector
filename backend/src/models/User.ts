import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  fullName: string;
  name: string; // Compatibility alias
  email: string;
  phone: string;
  password?: string;
  role: 'student' | 'faculty' | 'placement' | 'admin';
  department: string;
  branch?: string;
  semester?: number;
  section?: string;
  enrollmentNumber?: string;
  profilePhoto?: string;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  isActive: boolean;
  
  // Nested profiles for rich modules compatibility
  studentProfile?: {
    rollNumber: string;
    batch: string;
    course: string;
    cgpa?: number;
    achievements: string[];
    bio?: string;
    skills: string[];
    attendancePredictions?: {
      predictedPercentage: number;
      classesCanMiss: number;
    };
  };

  facultyProfile?: {
    facultyId: string;
    designation: string;
    officeHours?: string;
    subjects: string[];
  };

  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    fullName: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true }, // Keep synced
    email: { 
      type: String, 
      required: true, 
      unique: true, 
      lowercase: true, 
      trim: true 
    },
    phone: { 
      type: String, 
      required: true, 
      unique: true, 
      trim: true 
    },
    password: { type: String },
    role: { 
      type: String, 
      enum: ['student', 'faculty', 'placement', 'admin'], 
      required: true 
    },
    department: { type: String, required: true },
    branch: { type: String },
    semester: { type: Number },
    section: { type: String },
    enrollmentNumber: { type: String },
    profilePhoto: { 
      type: String, 
      default: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200' 
    },
    isEmailVerified: { type: Boolean, default: false },
    isPhoneVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: false },

    studentProfile: {
      rollNumber: { type: String },
      batch: { type: String },
      course: { type: String },
      cgpa: { type: Number },
      achievements: [{ type: String }],
      bio: { type: String, default: '' },
      skills: [{ type: String }],
      attendancePredictions: {
        predictedPercentage: { type: Number, default: 100 },
        classesCanMiss: { type: Number, default: 0 }
      }
    },

    facultyProfile: {
      facultyId: { type: String },
      designation: { type: String },
      officeHours: { type: String },
      subjects: [{ type: String }]
    }
  },
  { timestamps: true }
);

// Pre-validate hook to keep name and fullName in sync before validation
UserSchema.pre('validate', function (next) {
  if (this.fullName && !this.name) {
    this.name = this.fullName;
  } else if (this.name && !this.fullName) {
    this.fullName = this.name;
  }
  next();
});

// Pre-save hook to populate default profile structure if empty
UserSchema.pre('save', function (next) {
  if (this.role === 'student' && (!this.studentProfile || !this.studentProfile.batch)) {
    this.studentProfile = {
      rollNumber: this.enrollmentNumber || 'STU' + Math.floor(100000 + Math.random() * 900000).toString(),
      batch: '2024-2028',
      course: 'Bachelor of Technology',
      cgpa: 8.5,
      achievements: ['Dean List Semester 4', 'First Place Hackathon 2025'],
      bio: 'Enthusiastic computer science student focusing on AI and full-stack development.',
      skills: ['React', 'Node.js', 'MongoDB', 'Python', 'Machine Learning'],
      attendancePredictions: {
        predictedPercentage: 85,
        classesCanMiss: 3
      }
    };
  }
  if (this.role === 'faculty' && (!this.facultyProfile || !this.facultyProfile.facultyId)) {
    this.facultyProfile = {
      facultyId: 'FAC' + Math.floor(100000 + Math.random() * 900000).toString(),
      designation: 'Assistant Professor',
      officeHours: 'Mon, Wed 2:00 PM - 4:00 PM',
      subjects: ['DBMS', 'OS', 'DSA']
    };
  }
  next();
});

export default mongoose.model<IUser>('User', UserSchema);
