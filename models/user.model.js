import pool from '../config/db.js';

export const findUserByPhone = async (phone) => {
  const [rows] = await pool.query(
    'SELECT * FROM users WHERE phone = ?',
    [phone]
  );
  return rows;
};
export const createUser = async ({ fullName, phone, password }) => {
  const [result] = await pool.query(
    'INSERT INTO users (fullName, phone, password) VALUES (?, ?, ?)',
    [fullName, phone, password]
  );
  return result.insertId;
};

export const deleteUnverifiedByPhone = async (phone) => {
  await pool.query(
    'DELETE FROM unverified_users WHERE phone = ?',
    [phone]
  );
};

export const createUnverifiedUser = async ({
  fullName,
  phone,
  password,
  otp,
  expires_at
}) => {
  const [result] = await pool.query(
    `INSERT INTO unverified_users 
     (fullName, phone, password, otp, expires_at)
     VALUES (?, ?, ?, ?, ?)`,
    [fullName, phone, password, otp, expires_at]
  );
  return result.insertId;
};

export const findUnverifiedByPhone = async (phone) => {
  const [rows] = await pool.query(
    'SELECT * FROM unverified_users WHERE phone = ?',
    [phone]
  );
  return rows;
};
