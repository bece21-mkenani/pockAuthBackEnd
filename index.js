import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import pool from './config/db.js';
import authRoutes from './routes/auth.routes.js';

dotenv.config();

const app = express();

app.use(cors()); 
app.use(express.json()); 

app.use((req, res, next) => {
  console.log(`--> Request Received: ${req.method} ${req.originalUrl}`);
  next();
});
app.use('/api/auth', authRoutes);

app.get('/', (req, res) => {
  res.send('SpendSaver API is running...');
});


const PORT = process.env.PORT || 3000;

app.listen(PORT, async () => {
  try {
   
    const connection = await pool.getConnection();
    console.log('Successfully connected to the database.');
    connection.release();
    console.log(`Server is running on port ${PORT}`);
  } catch (error) {
    console.error('Failed to connect to the database:', error);
    process.exit(1); 
  }
});