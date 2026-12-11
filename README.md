# Event Management & Registration Platform

A full-stack web application that allows organizations to create and manage events, configure ticket categories, and manage participant registrations.

## Tech Stack

**Frontend**
- React.js
- Vite
- Tailwind CSS
- Axios
- React Router

**Backend**
- Python
- FastAPI
- SQLAlchemy
- JWT Authentication
- Argon2 Password Hashing

**Database**
- MySQL

## Features

### Organization
- Organization signup and login
- Secure password hashing
- JWT-based authentication
- Protected organization APIs

### Event Management
- Create and view events
- Update and delete events through the API
- Publish and close events
- View event details

### Ticket Management
- Create ticket categories
- Set ticket price and capacity
- Track tickets sold and available

### Participant Registration
- Public event pages
- Public ticket listing
- Registration without organization login
- Unique registration ID generation
- Participant listing and search
- Export participant details as CSV

## Project Structure

```text
event-management-platform/
├── backend/
│   ├── app/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── database.py
│   │   └── main.py
│   ├── .env.example
│   └── requirements.txt
├── frontend/
└── README.md
```

## Setup Instructions

### 1. Clone the repository

```bash
git clone https://github.com/Srinath-Gajula/event-management-platform.git
cd event-management-platform
```

### 2. Database Setup

Create a MySQL database:

```sql
CREATE DATABASE event_platform;
```

### 3. Backend Setup

```bash
cd backend
python3 -m venv myenv
source myenv/bin/activate
pip install -r requirements.txt
```

Create a `.env` file using `.env.example` as a reference. Configure your MySQL credentials and a secure SECRET_KEY.

Start the backend:

```bash
uvicorn app.main:app --reload
```

Backend API: `http://127.0.0.1:8000`

Swagger documentation: `http://127.0.0.1:8000/docs`

### 4. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend: `http://localhost:5173`

## Notes

- MySQL must be running before starting the backend.
- Never commit the actual `.env` file or expose secret keys.
- Public event pages are available only for published events.
- Registration currently uses fixed name, email, phone, and ticket selection fields.
- Email confirmation, payment processing, and customizable landing-page sections are not implemented in this version.
