# APEX GYM - Full Stack Fitness Management System

A modern, full-stack gym management application with user authentication, program enrollment, and membership tracking.

## 🚀 Features

### Frontend (React + Vite)
- **Modern UI/UX**: Dark theme with vibrant orange-gradient accents
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **User Authentication**: Login and registration with JWT tokens
- **Program Browsing**: View all available training programs with details
- **Enrollment System**: One-click enrollment in programs
- **User Dashboard**: Track active memberships and progress
- **Protected Routes**: Secure access to authenticated pages

### Backend (Node.js + Express)
- **RESTful API**: Clean, organized API endpoints
- **SQLite Database**: Lightweight, file-based database (no external DB required)
- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt for secure password storage
- **Input Validation**: Server-side validation with express-validator
- **CORS Enabled**: Cross-origin resource sharing configured

## 📁 Project Structure

```
apex-gym-project/
├── backend/
│   ├── server.js          # Express server and API routes
│   ├── database.js        # Database initialization and seeding
│   ├── package.json       # Backend dependencies
│   ├── .env              # Environment variables
│   └── gym.db            # SQLite database (created on first run)
│
└── frontend/
    ├── src/
    │   ├── components/    # Reusable React components
    │   │   ├── Navbar.jsx
    │   │   └── Navbar.css
    │   ├── pages/         # Page components
    │   │   ├── Home.jsx
    │   │   ├── Programs.jsx
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── Dashboard.jsx
    │   │   └── *.css
    │   ├── context/       # React Context
    │   │   └── AuthContext.jsx
    │   ├── utils/         # Utility functions
    │   │   └── api.js
    │   ├── App.jsx        # Main app component
    │   ├── App.css        # Global styles
    │   └── main.jsx       # Entry point
    ├── index.html
    ├── package.json
    └── vite.config.js
```

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Step 1: Install Backend Dependencies

```bash
cd backend
npm install
```

### Step 2: Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

### Step 3: Start the Backend Server

```bash
cd ../backend
npm start
```

The backend API will run on **http://localhost:3000**

You should see:
```
🚀 APEX Gym API server running on port 3000
📊 Health check: http://localhost:3000/api/health
✅ Database tables created successfully
✅ Initial programs data seeded
```

### Step 4: Start the Frontend Development Server

Open a new terminal window:

```bash
cd frontend
npm run dev
```

The frontend will run on **http://localhost:5173**

### Step 5: Open the Application

Visit **http://localhost:5173** in your browser

## 🎯 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Programs
- `GET /api/programs` - Get all programs
- `GET /api/programs/:id` - Get single program

### Memberships
- `POST /api/memberships` - Enroll in program (protected)
- `GET /api/memberships` - Get user's memberships (protected)

### Stats
- `GET /api/stats` - Get gym statistics

### Health Check
- `GET /api/health` - API health check

## 💾 Database Schema

### Users Table
```sql
- id (PRIMARY KEY)
- email (UNIQUE)
- password (hashed)
- first_name
- last_name
- phone
- created_at
```

### Programs Table
```sql
- id (PRIMARY KEY)
- name
- description
- category (STRENGTH, CONDITIONING, ATHLETICS)
- duration
- difficulty (Beginner, Intermediate, Advanced)
- price
- image_url
```

### Memberships Table
```sql
- id (PRIMARY KEY)
- user_id (FOREIGN KEY)
- program_id (FOREIGN KEY)
- start_date
- end_date
- status (active, expired)
- created_at
```

### Contact Submissions Table
```sql
- id (PRIMARY KEY)
- name
- email
- phone
- message
- created_at
```

## 🔐 Environment Variables

Create a `.env` file in the backend directory:

```env
PORT=3000
JWT_SECRET=your-super-secret-jwt-key-change-this
NODE_ENV=development
```

**Important**: Change the JWT_SECRET to a secure random string in production!

## 🧪 Testing the Application

### 1. Register a New User
- Navigate to http://localhost:5173/register
- Fill in the registration form
- Submit to create an account

### 2. Login
- Navigate to http://localhost:5173/login
- Use your registered credentials
- You'll be redirected to the dashboard

### 3. Browse Programs
- Visit http://localhost:5173/programs
- View all available training programs
- Click "Enroll Now" to join a program

### 4. View Dashboard
- After enrolling, visit http://localhost:5173/dashboard
- See your active memberships
- Track your progress

## 📝 Sample Programs

The database comes pre-seeded with 6 programs:

1. **Strength Training** - $299.99 (12 weeks, Intermediate)
2. **HIIT Conditioning** - $249.99 (8 weeks, Advanced)
3. **Athletic Performance** - $349.99 (10 weeks, Advanced)
4. **Beginner Fitness** - $199.99 (6 weeks, Beginner)
5. **Weight Loss Program** - $279.99 (12 weeks, Beginner)
6. **Powerlifting** - $399.99 (16 weeks, Advanced)

## 🎨 Customization

### Change Colors
Edit CSS variables in `frontend/src/App.css`:

```css
:root {
  --primary: #FF3C00;    /* Main orange */
  --secondary: #FFA500;  /* Yellow-orange */
  --accent: #00FF85;     /* Green accent */
  --dark: #0A0A0A;       /* Background */
}
```

### Add More Programs
Modify `backend/database.js` to add more programs to the seed data.

### Change JWT Secret
Update the `JWT_SECRET` in `backend/.env`

## 🚀 Production Deployment

### Backend
1. Set environment variables
2. Use a production database (PostgreSQL, MySQL)
3. Enable HTTPS
4. Set secure CORS origins
5. Add rate limiting
6. Deploy to platforms like Heroku, Railway, or DigitalOcean

### Frontend
1. Build the production bundle:
   ```bash
   npm run build
   ```
2. Deploy to Vercel, Netlify, or any static hosting
3. Update API URL to production backend URL

## 🔧 Troubleshooting

### Port Already in Use
If port 3000 or 5173 is already in use, change it:
- Backend: Edit `.env` file
- Frontend: Edit `vite.config.js`

### CORS Errors
Ensure the backend CORS configuration includes your frontend URL.

### Database Errors
Delete `gym.db` file and restart the backend to recreate the database.

### Authentication Issues
Clear browser localStorage and re-login.

## 📚 Technologies Used

### Frontend
- React 18
- React Router 6
- Axios
- Vite
- CSS3

### Backend
- Node.js
- Express
- SQLite (better-sqlite3)
- bcryptjs
- jsonwebtoken
- express-validator

## 🤝 Contributing

Feel free to fork this project and customize it for your needs!

## 📄 License

This project is open source and available for personal and commercial use.

## 👨‍💻 Author

Created with ❤️ for APEX Gym

---

**Happy Coding! 💪🏋️‍♂️**
