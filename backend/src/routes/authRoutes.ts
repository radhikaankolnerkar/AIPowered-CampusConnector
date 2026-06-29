import { Router } from 'express';
import { registerValidator, loginValidator } from '../validators/authValidators';
import {
  register,
  verifyPhoneOTP,
  verifyEmailLink,
  resendPhoneOTP,
  login,
  refreshToken,
  logout
} from '../controllers/authController';

const router = Router();

router.post('/register', registerValidator, register);
router.post('/verify-otp', verifyPhoneOTP);
router.post('/verify-email', verifyEmailLink);
router.post('/resend-otp', resendPhoneOTP);
router.post('/login', loginValidator, login);
router.post('/refresh', refreshToken);
router.post('/logout', logout);

export default router;
