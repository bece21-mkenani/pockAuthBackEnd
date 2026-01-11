import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import {
  findUserByPhone,
  createUser,
  deleteUnverifiedByPhone,
  createUnverifiedUser,
  findUnverifiedByPhone
} from '../models/user.model.js';

/* ================= REGISTER ================= */
export const register = async (req, res) => {
  try {
    const { fullName, phone, password } = req.body;

    if (!fullName || !phone || !password) {
      return res.status(400).json({ message: 'Please provide all required fields.' });
    }

    const existingUser = await findUserByPhone(phone);
    if (existingUser.length > 0) {
      return res.status(409).json({ message: 'Phone number is already registered.' });
    }

    await deleteUnverifiedByPhone(phone);

    const hashedPassword = await bcrypt.hash(password, 10);
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expires_at = new Date(Date.now() + 10 * 60 * 1000);

    const tempUserId = await createUnverifiedUser({
      fullName,
      phone,
      password: hashedPassword,
      otp,
      expires_at
    });

    res.status(201).json({
      message: 'Use this OTP for verification',
      otp,
      phone,
      tempUserId
    });

  } catch (error) {
    console.error('Registration Error:', error);
    res.status(500).json({ message: 'Server error during registration.' });
  }
};

/* ================= VERIFY OTP ================= */
export const verifyOtp = async (req, res) => {
  try {
    const { phone, otp } = req.body;

    if (!phone || !otp) {
      return res.status(400).json({ message: 'Phone and OTP are required.' });
    }

    const users = await findUnverifiedByPhone(phone);
    if (users.length === 0) {
      return res.status(404).json({ message: 'Verification failed. Please register again.' });
    }

    const tempUser = users[0];

    if (new Date() > new Date(tempUser.expires_at)) {
      await deleteUnverifiedByPhone(phone);
      return res.status(400).json({ message: 'OTP has expired.' });
    }

    if (tempUser.otp !== otp) {
      return res.status(400).json({ message: 'Invalid OTP.' });
    }

    const userId = await createUser({
      fullName: tempUser.fullName,
      phone,
      password: tempUser.password
    });

    await deleteUnverifiedByPhone(phone);

    const token = jwt.sign(
      { id: userId },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.status(201).json({
      message: 'User verified successfully!',
      token,
      user: { id: userId, fullName: tempUser.fullName, phone }
    });

  } catch (error) {
    console.error('OTP Verification Error:', error);
    res.status(500).json({ message: 'Server error during OTP verification.' });
  }
};

/* ================= LOGIN ================= */
export const login = async (req, res) => {
  try {
    const { phone, password } = req.body;

    if (!phone || !password) {
      return res.status(400).json({ message: 'Please provide phone and password.' });
    }

    const users = await findUserByPhone(phone);
    if (users.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const user = users[0];
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.status(200).json({
      message: 'Login successful!',
      token,
      user: {
        id: user.id,
        fullName: user.fullName,
        phone: user.phone
      }
    });

  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ message: 'Server error during login.' });
  }
};
