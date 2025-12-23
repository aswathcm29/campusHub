# Campus Placement Management System

A full-stack MERN application for managing campus placements with role-based access control.

## Tech Stack

### Backend
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication
- MVC Pattern

### Frontend
- React (Vite)
- Tailwind CSS
- Redux Toolkit
- React Router

## Project Structure

```
.
├── src/                    # Backend source
│   ├── config/            # Database & constants
│   ├── controllers/       # Route controllers
│   ├── middleware/        # Auth & error middleware
│   ├── models/           # Mongoose models
│   ├── routes/           # API routes
│   ├── services/         # Business logic
│   ├── app.js            # Express app setup
│   └── server.js         # Server entry point
├── client/               # Frontend source
│   ├── src/
│   │   ├── components/   # Reusable components
│   │   ├── pages/        # Page components
│   │   ├── store/        # Redux store & slices
│   │   └── utils/        # API utilities
│   └── package.json
└── package.json          # Backend dependencies
```

## Setup Instructions

### Prerequisites
- Node.js (v16+)
- MongoDB (local or Atlas)

### Backend Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file in root directory:
```env
MONGO_URI=mongodb://localhost:27017
MONGO_DB_NAME=campus_placement
JWT_SECRET=your_super_secret_jwt_key_here
PORT=5000
```

3. Start backend server:
```bash
npm run dev
```

Backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to client directory:
```bash
cd client
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file (optional, defaults to localhost:5000):
```env
VITE_API_URL=http://localhost:5000/api
```

4. Start frontend dev server:
```bash
npm run dev
```

Frontend will run on `http://localhost:3000`

## Roles & Permissions

### PLACEMENT_OFFICER
- Full control over system
- Manage students (add/edit academic data)
- Create companies and drives
- Publish drives (auto-evaluates eligibility)
- View analytics

### PLACEMENT_STAFF
- Manage drives
- Publish drives
- Track interview rounds
- Update round results

### STUDENT
- View eligible/ineligible drives
- Register for eligible drives
- View placement summary
- Cannot edit academic data

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/users` - Create user (Officer only)

### Students (Officer/Staff only)
- `GET /api/students` - List students
- `GET /api/students/:id` - Get student
- `POST /api/students` - Create student
- `PUT /api/students/:id` - Update student

### Drives
- `GET /api/drives/admin/companies` - List companies (Officer/Staff)
- `POST /api/drives/admin/companies` - Create company (Officer/Staff)
- `GET /api/drives/admin/drives` - List all drives (Officer/Staff)
- `POST /api/drives/admin/drives` - Create drive (Officer/Staff)
- `POST /api/drives/admin/drives/:id/publish` - Publish drive (Officer/Staff)
- `GET /api/drives/student/my-drives` - Get student's drives (Student)
- `POST /api/drives/student/register` - Register for drive (Student)

### Interviews (Officer/Staff only)
- `POST /api/interviews/round-result` - Update round result

### Analytics
- `GET /api/analytics/student/my-summary` - Student placement summary (Student)
- `GET /api/analytics/admin/company-selection-ratio` - Company stats (Officer/Staff)
- `GET /api/analytics/admin/round-rejection-trends` - Round stats (Officer/Staff)

## Features

✅ JWT Authentication & Role-based Authorization
✅ Student Database Management (Officer/Staff only)
✅ Company & Drive Creation
✅ Automatic Eligibility Evaluation
✅ Drive Registration (Students)
✅ Interview Round Tracking
✅ Automatic Placement Stats Calculation
✅ Analytics Dashboard

## Getting Started

1. Start MongoDB
2. Start backend: `npm run dev` (from root)
3. Start frontend: `npm run dev` (from client/)
4. Open `http://localhost:3000`
5. Login with credentials (create initial officer user via API or seed script)

## Notes

- Students cannot edit their own academic data - only Officer/Staff can
- Eligibility is automatically evaluated when a drive is published
- Placement stats are automatically updated when round results are recorded
- All API routes are protected with JWT authentication
- Role checks are enforced at both API and UI levels




