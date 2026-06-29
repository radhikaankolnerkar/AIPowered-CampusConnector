import { body } from 'express-validator';

export const registerValidator = [
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Full Name is required'),
  
  body('email')
    .trim()
    .isEmail()
    .withMessage('Invalid email format'),

  body('phone')
    .trim()
    .custom((value) => {
      // Validate starts with +91 and has 10 digits
      if (!/^\+91\d{10}$/.test(value)) {
        throw new Error('Phone number must start with +91 followed by 10 digits');
      }
      return true;
    }),

  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/[a-z]/)
    .withMessage('Password must contain at least one lowercase letter')
    .matches(/[A-Z]/)
    .withMessage('Password must contain at least one uppercase letter')
    .matches(/\d/)
    .withMessage('Password must contain at least one number')
    .matches(/[@$!%*?&#]/)
    .withMessage('Password must contain at least one special character'),

  body('role')
    .isIn(['student', 'faculty', 'placement', 'admin'])
    .withMessage('Role must be student, faculty, placement, or admin'),

  body('department')
    .trim()
    .notEmpty()
    .withMessage('Department is required')
];

export const loginValidator = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Invalid email format'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];
