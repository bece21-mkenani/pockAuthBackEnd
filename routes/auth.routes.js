import express from 'express';
import { register, verifyOtp, login } from '../controllers/auth.controller.js';
import { validate } from '../middlewares/validate.js';
import {
  registerSchema,
  verifyOtpSchema,
  loginSchema
} from '../schemas/auth.schema.js';

const router = express.Router();
router.post('/register', validate(registerSchema), register);
router.post('/verify-otp', validate(verifyOtpSchema), verifyOtp);
router.post('/login', validate(loginSchema), login);

export default router;
