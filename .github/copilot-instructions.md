# EDU-PULSE AI Development Guide

## Project Overview
EDU-PULSE is a portfolio-focused online education platform showcasing frontend skills with role-based dashboards for students and instructors. **Frontend is the priority** - HTML/CSS/JavaScript with modern, responsive design. Backend is FastAPI (lightweight) with MongoDB Atlas.

## Architecture

### Frontend Structure (PRIMARY FOCUS)
- **Student Dashboard**: Course browsing/registration, learning content, quiz interface
- **Instructor Dashboard**: Course creation forms, material upload UI, quiz management
- **Design Priority**: Clean, modern, responsive layouts that showcase HTML/CSS/JS skills
- Vanilla JavaScript with fetch API for backend calls
- Focus on UI/UX: smooth transitions, interactive elements, form validation
- Mobile-first responsive design using CSS Grid/Flexbox

### Backend Structure (FastAPI + MongoDB)
- **Purpose**: Lightweight API to support frontend functionality
- **Stack**: FastAPI + Motor (async MongoDB driver) + MongoDB Atlas
- **Authentication**: JWT tokens with secure password hashing (passlib + bcrypt)
- **File Handling**: Upload course materials to `/static/uploads/` or cloud storage
- **API Endpoints**: RESTful design with automatic OpenAPI docs at `/docs`

### User Roles
- **Student**: Browse/register for courses, view materials, take quizzes
- **Instructor**: Create/edit courses, upload materials, manage quizzes
- Role stored in MongoDB user document, validated via JWT claims

## Development Patterns

### Frontend Conventions
- **File Structure**: Organize by feature (`/pages/student/`, `/pages/instructor/`)
- **Reusable Components**: Create modular JS functions and CSS classes
- **Forms**: Client-side validation with visual feedback before API calls
- **State Management**: Use localStorage for session persistence, display user info
- **Quiz UI**: Implement timer with JavaScript intervals, auto-submit on timeout

### Backend Conventions (FastAPI)
- **Project Structure**:
  ```
  /backend
    /app
      /routers     # auth.py, courses.py, quizzes.py
      /models      # Pydantic schemas
      /db          # MongoDB connection and helpers
      main.py      # FastAPI app entry point
  ```
- **MongoDB Models**: Use Pydantic models with MongoDB ObjectId handling
- **Middleware**: CORS for frontend access, dependency injection for auth
- **Error Handling**: Return proper HTTP status codes with clear error messages

### MongoDB Collections
- **users**: `{_id, email, password_hash, role, name, created_at}`
- **courses**: `{_id, title, description, instructor_id, materials[], created_at}`
- **enrollments**: `{_id, student_id, course_id, enrolled_at, progress}`
- **quizzes**: `{_id, course_id, title, questions[], time_limit}`
- **submissions**: `{_id, quiz_id, student_id, answers[], score, submitted_at}`

## Key Workflows

### Running the Application
**Backend**:
```powershell
cd backend
pip install fastapi uvicorn motor pymongo python-jose[cryptography] passlib[bcrypt] python-multipart
uvicorn app.main:app --reload
```
API available at `http://localhost:8000`, docs at `http://localhost:8000/docs`

**Frontend**:
- Open `index.html` directly in browser, or
- Use Live Server extension in VS Code for hot reload
- Update API URLs in JS files to point to `http://localhost:8000`

**MongoDB Atlas**:
- Store connection string in `.env` file: `MONGODB_URI=mongodb+srv://...`
- Never commit `.env` to git (add to `.gitignore`)

### Development Focus
- **Frontend First**: Build pixel-perfect, responsive pages before connecting to backend
- **Mock Data**: Use hardcoded JS arrays during initial UI development
- **Progressive Enhancement**: Start with static HTML, add CSS styling, then JavaScript interactivity
- **Backend Last**: Implement FastAPI endpoints only when frontend UI is complete

### Code Organization
```
/EDU-PULSE
  /frontend
    /css              # styles.css, dashboard.css, responsive.css
    /js               # app.js, auth.js, courses.js, quiz.js
    /pages            # student.html, instructor.html, course-detail.html
    /assets           # images, icons
    index.html        # Landing page
  /backend
    /app              # FastAPI application
    requirements.txt
    .env.example
  .gitignore
  README.md
```

## Security Considerations
- **Passwords**: Hash with bcrypt via passlib
- **JWT**: Use python-jose, set expiration (e.g., 24 hours)
- **File Uploads**: Validate file types and sizes, sanitize filenames
- **CORS**: Configure specific origins in production (not `*`)
- **MongoDB**: Use connection string with authentication, restrict IP access in Atlas
- **Environment Variables**: Store secrets in `.env`, use python-decouple or pydantic Settings

## API Design Patterns
- **Authentication**: POST `/auth/register`, POST `/auth/login` returns JWT
- **Protected Routes**: Use `Depends(get_current_user)` in FastAPI
- **Pagination**: Implement `?skip=0&limit=10` for course listings
- **File Uploads**: Use `UploadFile` type, save to `/static/uploads/{user_id}/{filename}`
- **Error Responses**: `{"detail": "Error message"}` with appropriate status codes

## Portfolio Showcase Tips
- **Visual Appeal**: Use CSS animations, hover effects, modern color schemes
- **Responsiveness**: Test on mobile, tablet, desktop breakpoints
- **Interactivity**: Implement real-time quiz timer, dynamic course cards, search filters
- **Code Quality**: Well-commented HTML/CSS/JS, semantic HTML5 tags
- **Demo Data**: Pre-populate MongoDB with sample courses and users for live demos
- **README**: Include screenshots, live demo link, tech stack, and setup instructions
