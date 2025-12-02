# EDU-PULSE 🎓

> A modern online education and course management platform showcasing responsive frontend design with role-based dashboards for students and instructors.

## ✨ Features

### For Students
- 📚 Browse and search courses
- 📝 Register for courses and track progress
- 🎯 Take interactive quizzes with timers
- 📊 View scores and performance

### For Instructors
- 🎨 Create and manage courses
- 📤 Upload course materials and resources
- ✏️ Design quizzes with multiple question types
- 👥 Track student enrollments and performance

## 🛠️ Tech Stack

**Frontend** (Portfolio Focus)
- HTML5 - Semantic markup
- CSS3 - Grid, Flexbox, animations
- JavaScript (Vanilla) - ES6+, Fetch API

**Backend**
- FastAPI - Modern Python web framework
- MongoDB Atlas - Cloud database
- JWT - Authentication
- Motor - Async MongoDB driver

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- MongoDB Atlas account
- Modern web browser

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/EDU-PULSE.git
cd EDU-PULSE
```

2. **Set up MongoDB Atlas**
- Create a cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- Get your connection string
- Whitelist your IP address

3. **Configure environment variables**
```bash
cp backend/.env.example backend/.env
# Edit backend/.env with your MongoDB URI and secret key
```

4. **Install backend dependencies**
```bash
cd backend
pip install -r requirements.txt
```

5. **Run the backend server**
```bash
uvicorn app.main:app --reload
```
Backend will run at `http://localhost:8000`  
API docs available at `http://localhost:8000/docs`

6. **Run the frontend**
- Open `frontend/index.html` in your browser, or
- Use VS Code Live Server extension for hot reload

## 📁 Project Structure

```
EDU-PULSE/
├── frontend/
│   ├── index.html              # Landing page
│   ├── pages/
│   │   ├── login.html          # Authentication
│   │   ├── register.html
│   │   ├── student.html        # Student dashboard
│   │   └── instructor.html     # Instructor dashboard
│   ├── css/
│   │   ├── styles.css          # Global styles
│   │   └── dashboard.css       # Dashboard-specific
│   ├── js/
│   │   ├── auth.js             # Authentication logic
│   │   ├── courses.js          # Course operations
│   │   └── quiz.js             # Quiz functionality
│   └── assets/                 # Images, icons
├── backend/
│   ├── app/
│   │   ├── main.py             # FastAPI entry point
│   │   ├── routers/            # API endpoints
│   │   ├── models/             # Pydantic schemas
│   │   └── db/                 # Database connection
│   ├── requirements.txt
│   └── .env.example
└── .github/
    └── copilot-instructions.md # AI agent guidelines
```

## 🎨 Design Highlights

- **Responsive Design**: Mobile-first approach with breakpoints for all devices
- **Modern UI**: Clean layouts with smooth transitions and hover effects
- **Accessibility**: Semantic HTML and ARIA labels
- **Performance**: Optimized assets and lazy loading

## 📝 API Documentation

Once the backend is running, visit `http://localhost:8000/docs` for interactive API documentation powered by Swagger UI.

### Key Endpoints
- `POST /auth/register` - Create new account
- `POST /auth/login` - Get JWT token
- `GET /courses` - List all courses
- `POST /courses` - Create course (instructor only)
- `POST /quizzes/{quiz_id}/submit` - Submit quiz answers

## 🔐 Security

- Passwords hashed with bcrypt
- JWT tokens for stateless authentication
- CORS configuration for API security
- Input validation on frontend and backend
- File upload restrictions

## 🤝 Contributing

This is a portfolio project, but suggestions are welcome!

## 📄 License

MIT License - feel free to use this project as inspiration for your own portfolio.

## 👤 Author

**Your Name**
- Portfolio: [yourportfolio.com](https://yourportfolio.com)
- LinkedIn: [linkedin.com/in/yourprofile](https://linkedin.com/in/yourprofile)
- GitHub: [@yourusername](https://github.com/yourusername)

---

⭐ Star this repo if you find it helpful!
