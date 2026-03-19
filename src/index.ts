import 'dotenv/config';
import express, { Request, Response } from 'express';
import cors from 'cors';
import pkg from 'pg';
const { Pool } = pkg;

const app = express();
const port = process.env.PORT || 5000;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

app.use(cors());
app.use(express.json());

// Routes
app.get('/api/stats', async (req: Request, res: Response) => {
  try {
    const patients = await pool.query('SELECT COUNT(*) FROM patients');
    const doctors = await pool.query('SELECT COUNT(*) FROM doctors');
    const appointments = await pool.query('SELECT COUNT(*) FROM appointments');
    
    res.json({
      patients: parseInt(patients.rows[0].count),
      doctors: parseInt(doctors.rows[0].count),
      appointments: parseInt(appointments.rows[0].count),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// Patients
app.get('/api/patients', async (req: Request, res: Response) => {
  try {
    const result = await pool.query(`
      SELECT id, name, email, phone, address, dob, gender, 
             blood_group as "bloodGroup", medical_history as "medicalHistory", 
             created_at as "createdAt" 
      FROM patients 
      ORDER BY created_at DESC
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch patients' });
  }
});

app.post('/api/patients', async (req: Request, res: Response) => {
  try {
    const { name, email, phone, address, dob, gender, bloodGroup, medicalHistory } = req.body;
    const result = await pool.query(
      `INSERT INTO patients (name, email, phone, address, dob, gender, blood_group, medical_history) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [name, email, phone, address, dob ? new Date(dob) : null, gender, bloodGroup, medicalHistory]
    );
    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(400).json({ error: 'Email already exists or invalid data' });
  }
});

// Doctors
app.get('/api/doctors', async (req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT id, name, email, phone, specialization, experience, availability FROM doctors');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch doctors' });
  }
});

app.post('/api/doctors', async (req: Request, res: Response) => {
  try {
    const { name, email, phone, specialization, experience, availability } = req.body;
    const result = await pool.query(
      `INSERT INTO doctors (name, email, phone, specialization, experience, availability) 
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [name, email, phone, specialization, parseInt(experience), availability]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(400).json({ error: 'Email already exists or invalid data' });
  }
});

// Appointments
app.get('/api/appointments', async (req: Request, res: Response) => {
  try {
    const result = await pool.query(`
      SELECT a.id, a.date, a.status, a.reason, a.patient_id as "patientId", a.doctor_id as "doctorId",
             json_build_object('id', p.id, 'name', p.name) as patient,
             json_build_object('id', d.id, 'name', d.name) as doctor
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      JOIN doctors d ON a.doctor_id = d.id
      ORDER BY a.date ASC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch appointments' });
  }
});

app.post('/api/appointments', async (req: Request, res: Response) => {
  try {
    const { patientId, doctorId, date, reason } = req.body;
    const result = await pool.query(
      `INSERT INTO appointments (patient_id, doctor_id, date, reason) 
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [patientId, doctorId, new Date(date), reason]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(400).json({ error: 'Invalid data' });
  }
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
