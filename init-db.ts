import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';
dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

const schema = `
  CREATE TABLE IF NOT EXISTS patients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    address TEXT,
    dob TIMESTAMP,
    gender TEXT,
    blood_group TEXT,
    medical_history TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS doctors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    specialization TEXT NOT NULL,
    experience INTEGER,
    availability TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
    doctor_id UUID REFERENCES doctors(id) ON DELETE CASCADE,
    date TIMESTAMP NOT NULL,
    status TEXT DEFAULT 'PENDING',
    reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );
`;

async function init() {
  try {
    console.log('Initializing database schema...');
    await pool.query(schema);
    console.log('Schema created successfully!');
    
    console.log('Adding dummy data...');
    // Clear and add dummy data
    await pool.query('DELETE FROM appointments');
    await pool.query('DELETE FROM doctors');
    await pool.query('DELETE FROM patients');

    const p1 = await pool.query("INSERT INTO patients (name, email, phone, gender, blood_group) VALUES ('John Doe', 'john@example.com', '555-0101', 'MALE', 'O+') RETURNING id");
    const p2 = await pool.query("INSERT INTO patients (name, email, phone, gender, blood_group) VALUES ('Jane Smith', 'jane@example.com', '555-0102', 'FEMALE', 'A-') RETURNING id");

    const d1 = await pool.query("INSERT INTO doctors (name, email, specialization, experience) VALUES ('Dr. Michael Smith', 'dr.smith@med.com', 'Cardiologist', 15) RETURNING id");
    const d2 = await pool.query("INSERT INTO doctors (name, email, specialization, experience) VALUES ('Dr. Sarah Wilson', 'dr.wilson@med.com', 'Pediatrician', 8) RETURNING id");

    await pool.query("INSERT INTO appointments (patient_id, doctor_id, date, reason, status) VALUES ($1, $2, '2026-04-10 10:00:00', 'General checkup', 'CONFIRMED')", [p1.rows[0].id, d1.rows[0].id]);
    await pool.query("INSERT INTO appointments (patient_id, doctor_id, date, reason, status) VALUES ($1, $2, '2026-04-12 14:30:00', 'Flu symptoms', 'PENDING')", [p2.rows[0].id, d2.rows[0].id]);

    console.log('Database initialized with dummy data!');
  } catch (err) {
    console.error('Error initializing database:', err);
  } finally {
    await pool.end();
  }
}

init();
