# Hospital Logbook Management System

## Quick Start

### Prerequisites
- Python 3.8+
- Django 4.2+

### Installation

1. **Install Dependencies**
```bash
pip install -r requirements.txt
```

2. **Run Migrations**
```bash
python manage.py makemigrations
python manage.py migrate
```

3. **Create Admin User**
```bash
python manage.py createsuperuser
```

4. **Run Server**
```bash
python manage.py runserver
```

5. **Access the Application**
- Frontend: http://localhost:8000/frontend/index.html
- Admin Panel: http://localhost:8000/admin/

### Demo Credentials
- Username: admin
- Password: admin123

## Project Structure

```
hospital_logbook/
├── manage.py              # Django management script
├── requirements.txt       # Python dependencies
├── SPEC.md            # System specification
├── hospital_logbook/    # Django project config
│   ├── settings.py
│   ├── urls.py
│   └── wsgi.py
├── api/               # Main API application
│   ├── models.py      # User, Patient, LogbookEntry models
│   ├── views.py     # API views and viewSets
│   ├── serializers.py
│   └── urls.py     # API routes
├── analytics/         # AI/ML application
│   ├── views.py     # Predictive, NLP, Anomaly detection
│   └── urls.py     # Analytics routes
└── frontend/        # Web frontend
    ├── index.html   # Main HTML
    ├── styles.css # UI styles
    └── app.js    # Frontend JavaScript
```

## Features

### User Management
- Role-based access (Admin, Doctor, Nurse, Intern)
- JWT authentication
- Profile management

### Logbook Management
- Create/Read/Update/Delete entries
- Entry categorization (Patient Care, Procedure, Observation, Medication)
- Priority levels
- Patient linking

### Patient Records
- Patient profiles with medical history
- Diagnosis tracking
- Status management

### AI Analytics
- Disease trend analysis
- Complication risk prediction
- Treatment effectiveness
- NLP text analysis
- Anomaly detection
- Workload forecasting

### Reports
- Daily/Weekly/Monthly summaries
- Dashboard with charts

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/login/` | POST | User login |
| `/api/auth/logout/` | POST | User logout |
| `/api/users/` | GET/POST | User management |
| `/api/patients/` | GET/POST | Patient management |
| `/api/logbook/` | GET/POST | Logbook entries |
| `/api/dashboard/stats/` | GET | Dashboard data |
| `/analytics/dashboard/` | GET | AI analytics |
| `/analytics/predictions/` | GET | ML predictions |
| `/analytics/nlp/` | POST | NLP analysis |
| `/analytics/anomalies/` | GET | Anomaly detection |
| `/analytics/recommendations/` | GET | AI recommendations |