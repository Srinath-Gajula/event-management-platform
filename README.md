# Event Management & Registration Platform

A full-stack web application that allows organizations to create and manage events, customize event landing pages, configure registration forms and ticket categories, and manage participant registrations.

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

### Organization Management
- Organization signup and login
- Secure password hashing using Argon2
- JWT-based authentication
- Protected organization APIs
- Organization-specific event access

### Event Management
- Create and view events
- Update and delete events
- Publish and close events
- View event details
- Public event pages for published events

### Ticket Management
- Create ticket categories
- Set ticket price and capacity
- Track tickets sold and available
- Prevent registration when a ticket category is sold out

### Landing Page Builder
- Customize event heading and subtitle
- Add and remove event highlights
- Add, remove, reorder, and show or hide sections
- Customize primary and background colors
- Choose a font
- Save landing-page settings
- Display customized content on the public event page

### Registration Form Builder
- Create custom registration fields
- Support short text, long text, email, phone, number, dropdown, radio, checkbox, and date fields
- Mark fields as required or optional
- Configure options for dropdown, radio, and checkbox fields
- Save and load registration form configurations

### Participant Registration
- Public registration without organization login
- Display custom registration fields on public event pages
- Validate standard registration details
- Generate unique registration IDs
- Store custom form responses
- Display participant details and custom responses
- Search participants by name or email
- Export participant details and custom responses as CSV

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

### 1. Clone the Repository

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

Create a `.env` file using `.env.example` as a reference. Configure your MySQL database connection and a secure `SECRET_KEY`.

Start the backend:

```bash
uvicorn app.main:app --reload
```

Backend API: `http://127.0.0.1:8000`

Swagger API documentation: `http://127.0.0.1:8000/docs`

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
- Organization APIs use authentication and organization-specific access checks.
- Ticket category capacity is tracked, and registration is prevented when a ticket category is sold out.
- Email confirmations and payment processing are not implemented.
- Event-wide registration limits and scheduled registration windows are not currently implemented.
