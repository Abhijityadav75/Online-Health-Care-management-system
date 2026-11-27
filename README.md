# MediCare - Online Healthcare Management System

MediCare is a comprehensive online healthcare management system built for college project evaluation. It demonstrates robust Object-Oriented Programming (OOP), Collections & Generics, Multithreading & Synchronization, and JDBC Database Connectivity with a modern React & TypeScript GUI.

---

## 🔑 Login Credentials (ID & Password)

You can instantly sign in using any of the pre-configured accounts:

### 1. Patient Portal
- **Email / ID:** `john@example.com` (or phone `+1 98765 43210`)
- **Password:** `password123`
- **Features:** Book in-clinic appointments, view/reschedule/cancel appointments, view medical history & consultation records.

### 2. Doctor Portal
- **Email / ID:** `ananya@medicare.local` (Dr. Ananya Sharma)
- **Password:** `password123`
- **Features:** Manage weekly availability calendars, view patient queues, record clinical consultation notes and diagnoses, track patient records.

### 3. Administrator Portal
- **Email / ID:** `admin@medicare.local`
- **Password:** `password123`
- **Features:** System overview, user management & approval workflow, hospital performance analytics, appointment oversight.

---

## 🛠️ Core Technical Requirements

1. **OOP Implementation:**
   - Inheritance (`UserEntity` -> `Patient`, `Doctor`, `Admin`)
   - Polymorphism (`displayRoleDashboard()`)
   - Exception Handling (`AppointmentException`, validation checks)
   - Interfaces (`GenericDAO<T>`)

2. **Collections & Generics:**
   - Type-safe generic repositories (`GenericDAO<T>`)
   - `ArrayList`, `HashMap`, and `Optional` for data querying and caching.

3. **Multithreading & Synchronization:**
   - Thread-safe appointment slot booking queue using `ReentrantLock` and synchronized worker threads.

4. **Database Operations & JDBC Connectivity:**
   - Connection pool manager (`DatabaseConnectionPool`) with environment-based credential separation (`DB_USER`, `DB_PASSWORD`).
   - DAO classes for Patients, Doctors, and Appointments.

---

## 🚀 Getting Started & Running the Project

1. Install dependencies:
   ```bash
   npm install
   ```
2. Run the development server:
   ```bash
   npm run dev
   ```
3. Build for production:
   ```bash
   npm run build
   ```
