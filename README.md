# Campus Resource Management System

A full-stack web application for managing campus resources, users, and bookings.
Built with Django REST Framework (Backend) and React + TailwindCSS (Frontend).

## Prerequisites

- Python 3.12+
- Node.js 18+
- MySQL Server

## Backend Setup (Django)

1. **Create MySQL Database**:
   ```sql
   CREATE DATABASE campus_db CHARACTER SET utf8mb4;
   ```
   *Note: Update `campus_resource_backend/campus_resource_backend/settings.py` with your MySQL `USER` and `PASSWORD`.*

2. **Navigate to Backend Directory**:
   ```bash
   cd campus_resource_backend
   ```

3. **Install Dependencies**:
   ```bash
   pip install -r ../requirements.txt
   ```

4. **Run Migrations**:
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```

5. **Create Superuser (Optional)**:
   ```bash
   python manage.py createsuperuser
   ```

6. **Run Server**:
   ```bash
   python manage.py runserver
   ```
   Backend will run at http://localhost:8000.

## Frontend Setup (React)

1. **Navigate to Frontend Directory**:
   ```bash
   cd campus-resource-frontend
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Run Dev Server**:
   ```bash
   npm run dev
   ```
   Frontend will run at http://localhost:5173 (usually).

## API Endpoints

- **Users**: `/api/users/` (GET, POST), `/api/users/{id}/` (GET, PUT, DELETE)
  - Filter: `/api/users/?status=ACTIVE`
- **Resources**: `/api/resources/` (GET, POST), `/api/resources/{id}/` (GET, PUT, DELETE)
- **Bookings**: `/api/bookings/` (GET, POST)
  - Approve: PATCH `/api/bookings/{id}/approve/`
  - Reject: PATCH `/api/bookings/{id}/reject/`

## Sample JSON Requests

### Create User
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "9876543210",
  "role": "STUDENT",
  "status": "ACTIVE"
}
```

### Create Resource
```json
{
  "name": "Lab 101",
  "type": "LAB",
  "capacity": 30,
  "status": "AVAILABLE"
}
```

### Create Booking
This will return 409 Conflict if the slot is already booked (PENDING or APPROVED).
```json
{
  "user": 1,
  "resource": 1,
  "booking_date": "2025-10-25",
  "time_slot": "09:00-11:00"
}
```

## Conflict Handling

- If a booking conflict occurs (Same Resource, Date, Time + Status PENDING/APPROVED), the backend returns `409 Conflict`.
- Frontend displays an alert: "⚠️ This resource is already booked for this time slot."
