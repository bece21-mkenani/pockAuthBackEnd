import { z } from 'zod';


export const registerSchema = z.object({
  fullName: z
    .string()
    .min(3, 'Full name must be at least 3 characters'),

  phone: z
    .string()
    .min(9, 'Phone number is too short')
    .max(15, 'Phone number is too long'),

  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
});


export const verifyOtpSchema = z.object({
  phone: z.string().min(9),
  otp: z.string().length(6, 'OTP must be 6 digits')
});

export const loginSchema = z.object({
  phone: z.string().min(9),
  password: z.string().min(6)
});
