import pool from '../config/db.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export const register = async (req, res) => {
  try {
    const { fullName, phone, password } = req.body;

    if (!fullName || !phone || !password) {
      return res.status(400).json({ message: 'Please provide all required fields.' });
    }

    const [existingVerifiedUser] = await pool.query('SELECT * FROM users WHERE phone = ?', [phone]);
    if (existingVerifiedUser.length > 0) {
        return res.status(409).json({ message: 'Phone number is already registered.' });
    }
    
    await pool.query('DELETE FROM unverified_users WHERE phone = ?', [phone]);

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expires_at = new Date(Date.now() + 10 * 60 * 1000);

    const [result] = await pool.query(
      'INSERT INTO unverified_users (fullName, phone, password, otp, expires_at) VALUES (?, ?, ?, ?, ?)',
      [fullName, phone, hashedPassword, otp, expires_at]
    );
    
    res.status(201).json({
      message: 'Use this OTP for verification',
      otp: otp,
      phone: phone,
      tempUserId: result.insertId,
    });
  } catch (error) {
    console.error('Registration Error:', error);
    res.status(500).json({ message: 'Server error during registration.' });
  }
};

export const verifyOtp = async (req, res) => {
  try {
    const { phone, otp } = req.body;

    if (!phone || !otp) {
      return res.status(400).json({ message: 'Phone and OTP are required.' });
    }

    const [unverifiedUsers] = await pool.query('SELECT * FROM unverified_users WHERE phone = ?', [phone]);
    if (unverifiedUsers.length === 0) {
      return res.status(404).json({ message: 'Verification failed. Please try registering again.' });
    }
    const unverifiedUser = unverifiedUsers[0];

    if (new Date() > new Date(unverifiedUser.expires_at)) {
      await pool.query('DELETE FROM unverified_users WHERE phone = ?', [phone]);
      return res.status(400).json({ message: 'OTP has expired. Please register again.' });
    }

    if (unverifiedUser.otp !== otp) {
      return res.status(400).json({ message: 'Invalid OTP.' });
    }

    const { fullName, password } = unverifiedUser;
    const [result] = await pool.query('INSERT INTO users (fullName, phone, password) VALUES (?, ?, ?)', [fullName, phone, password]);
    const newUserId = result.insertId;

    await pool.query('DELETE FROM unverified_users WHERE phone = ?', [phone]);

    const token = jwt.sign({ id: newUserId }, process.env.JWT_SECRET, { expiresIn: '30d' });

    res.status(201).json({
      message: 'User verified successfully!',
      token,
      user: { id: newUserId, fullName, phone },
    });
  } catch (error) {
    console.error('OTP Verification Error:', error);
    res.status(500).json({ message: 'Server error during OTP verification.' });
  }
};


export const login = async (req, res) => {
  try {
    const { phone, password } = req.body;

    if (!phone || !password) {
      return res.status(400).json({ message: 'Please provide phone and password.' });
    }

    const [users] = await pool.query('SELECT * FROM users WHERE phone = ?', [phone]);
    if (users.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }
    const user = users[0];

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '30d' });

    res.status(200).json({
      message: 'Login successful!',
      token,
      user: { id: user.id, fullName: user.fullName, phone: user.phone },
    });
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ message: 'Server error during login.' });
  }
};