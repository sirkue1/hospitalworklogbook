# Hospital Logbook Management System - Specification

## 1. Project Overview

**Project Name:** Hospital Logbook Management System (HLMS)
**Type:** Full-stack Web Application with AI/ML Analytics
**Core Functionality:** Enable healthcare professionals to record, manage, and analyze daily medical activities with AI-powered insights
**Target Users:** Doctors, Nurses, Interns, Administrators

## 2. Technology Stack

- **Frontend:** React 18 with Vite, Chart.js, Axios
- **Backend:** Django 4.2 (Python), Django REST Framework
- **Database:** SQLite (dev) / PostgreSQL (prod)
- **AI/ML:** Scikit-learn, Pandas, NumPy, NLTK
- **Authentication:** JWT (djangorestframework-simplejwt)
- **Deployment:** Local development server

## 3. UI/UX Specification

### Color Palette
- Primary: `#0D9488` (Teal)
- Secondary: `#1E293B` (Slate Dark)
- Accent: `#F59E0B` (Amber)
- Success: `#10B981` (Emerald)
- Danger: `#EF4444` (Red)
- Background: `#F8FAFC` (Light Gray)
- Card Background: `#FFFFFF`
- Text Primary: `#1E293B`
- Text Secondary: `#64748B`

### Typography
- Primary Font: 'Inter', sans-serif
- Headings: Bold, `#1E293B`
- Body: Regular, `#334155`

### Layout Structure
- **Sidebar:** 260px fixed left, dark theme (#1E293B)
- **Header:** 64px fixed top with user info
- **Main Content:** Fluid, responsive grid
- **Breakpoints:** Mobile (<768px), Tablet (768-1024px), Desktop (>1024px)

### Components
- Cards with subtle shadows (`box-shadow: 0 1px 3px rgba(0,0,0,0.1)`)
- Rounded buttons (6px radius)
- Form inputs with focus states
- Data tables with pagination
- Charts using Chart.js

## 4. Data Models

### User (Extended Django User)
- id, username, email, password
- role (Admin, Doctor, Nurse, Intern)
- department, specialization
- phone, is_active, date_joined

### Patient
- id, patient_id (unique), name, age, gender
- diagnosis, treatment_history
- admitted_date, discharged_date
- created_by (user FK), created_at

### LogbookEntry
- id, user (FK), patient (FK nullable)
- entry_type (Patient Care, Procedure, Observation, Medication)
- title, description, notes
- attachments (file paths)
- department, created_at, updated_at

### ActivityLog
- id, user (FK), action, entity_type, entity_id
- timestamp, ip_address

## 5. API Endpoints

### Authentication
- POST /api/auth/login/ - Login
- POST /api/auth/logout/ - Logout
- GET /api/auth/me/ - Current user

### Patients
- GET /api/patients/ - List patients
- POST /api/patients/ - Create patient
- GET /api/patients/{id}/ - Get patient
- PUT /api/patients/{id}/ - Update patient
- DELETE /api/patients/{id}/ - Delete patient

### Logbook Entries
- GET /api/logbook/ - List entries
- POST /api/logbook/ - Create entry
- GET /api/logbook/{id}/ - Get entry
- PUT /api/logbook/{id}/ - Update entry
- DELETE /api/logbook/{id}/ - Delete entry

### Analytics (AI/ML)
- GET /api/analytics/dashboard/ - Dashboard stats
- GET /api/analytics/trends/ - Trend analysis
- GET /api/analytics/predictions/ - ML predictions
- GET /api/analytics/anomalies/ - Anomaly detection
- POST /api/analytics/nlp/ - NLP analysis

### Reports
- GET /api/reports/summary/ - Generate summary
- GET /api/reports/export/ - Export PDF/Excel

## 6. AI/ML Features

### Predictive Analytics
- Readmission risk prediction (Random Forest classifier)
- Complication risk assessment
- Treatment outcome prediction

### Trend Analysis
- Disease frequency trends
- Treatment effectiveness over time
- Workload patterns by department

### NLP Features
- Medical term extraction (TF-IDF + keyword matching)
- Entry summarization
- Sentiment analysis on notes

### Anomaly Detection
- Outlier detection in vitals
- Rare diagnosis alerts
- Unusual prescribing patterns

### Recommendations
- Treatment suggestions based on diagnosis
- Similar case history retrieval

## 7. Security Features

- JWT authentication with refresh tokens
- Role-based access control (RBAC)
- Password hashing with PBKDF2
- CORS configuration
- Input validation and sanitization
- Audit logging for all actions

## 8. Acceptance Criteria

1. Users can register and login with role-based access
2. Admins can manage all users, patients, and entries
3. Healthcare professionals can create/edit logbook entries
4. Entries can be linked to patients
5. Dashboard shows real-time statistics
6. AI predictions display risk scores
7. Reports can be generated and exported
8. All endpoints require authentication (except login)
9. UI is responsive and user-friendly
10. System handles 100+ concurrent users