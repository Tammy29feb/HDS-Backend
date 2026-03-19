# Hospital Management System - Backend

This is the Node.js backend for the Hospital Management System, built with Express and PostgreSQL.

## Features
- **RESTful API**: CRUD operations for Patients, Doctors, and Appointments.
- **Database**: PostgreSQL (Neon) integration using `pg`.
- **Stat Tracking**: Real-time statistics for the dashboard.
- **Seeding**: Includes a script to initialize the database with dummy data.

## Setup Instructions
1. **Install Dependencies**:
   ```bash
   npm install
   ```
2. **Environment Variables**:
   Create a `.env` file with your `DATABASE_URL`:
   ```
   DATABASE_URL=your_postgresql_connection_string
   PORT=5000
   ```
3. **Initialize Database**:
   ```bash
   npx ts-node init-db.ts
   ```
4. **Run Server**:
   ```bash
   npm run dev
   ```

## Tech Stack
- Node.js
- Express
- TypeScript
- Node-Postgres (pg)
- Neon PostgreSQL
