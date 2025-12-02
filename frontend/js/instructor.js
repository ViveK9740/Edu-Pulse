// Instructor dashboard functionality

let questionCounter = 0;

// Check if user is logged in and is an instructor
document.addEventListener('DOMContentLoaded', () => {
    if (!isLoggedIn()) {
        window.location.href = 'login.html';
        return;
    }

    const user = getCurrentUser();
    if (!user || user.role !== 'instructor') {
        showNotification('Access denied. Instructor account required.', 'error');
        setTimeout(() => window.location.href = '../index.html', 2000);
        return;
    }

    // Set user name
    document.getElementById('userName').textContent = user.name;

    // Initialize dashboard
    initializeInstructorDashboard();
});

// Initialize dashboard
function initializeInstructorDashboard() {
    // Load initial data
    loadInstructorOverview();
    loadInstructorCourses();
    
    // Set up sidebar navigation
    setupSidebarNavigation();
    
    // Set up create course form
    setupCreateCourseForm();
}

// Setup sidebar navigation
function setupSidebarNavigation() {
    const sidebarLinks = document.querySelectorAll('.sidebar-link');
    
    sidebarLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            sidebarLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            
            const sectionId = link.getAttribute('data-section');
            showSection(sectionId);
        });
    });
}

// Show section
function showSection(sectionId) {
    document.querySelectorAll('.dashboard-section').forEach(section => {
        section.classList.remove('active');
    });
    
    const section = document.getElementById(sectionId);
    if (section) {
        section.classList.add('active');
        
        if (sectionId === 'overview') {
            loadInstructorOverview();
        } else if (sectionId === 'courses') {
            loadInstructorCourses();
        } else if (sectionId === 'students') {
            loadEnrolledStudents();
        }
    }
}

// Load instructor overview
async function loadInstructorOverview() {
    try {
        const [courses, students] = await Promise.all([
            apiCall('/courses/instructor/my-courses'),
            apiCall('/enrollments/instructor/students')
        ]);

        document.getElementById('totalCourses').textContent = courses.length;
        document.getElementById('totalStudents').textContent = students.length;
        document.getElementById('totalQuizzes').textContent = '0';
        
        const totalMaterials = courses.reduce((sum, course) => sum + (course.materials?.length || 0), 0);
        document.getElementById('avgRating').textContent = totalMaterials;

        loadRecentEnrollments(students);
    } catch (error) {
        showNotification('Failed to load overview', 'error');
    }
}

// Load recent enrollments
function loadRecentEnrollments(students) {
    const enrollmentsList = document.getElementById('recentEnrollments');
    if (!enrollmentsList) return;

    if (!students || students.length === 0) {
        enrollmentsList.innerHTML = '<p style="text-align: center; padding: 2rem; color: var(--text-light);">No recent enrollments</p>';
        return;
    }

    // Sort by enrolled date (most recent first) and take top 5
    const recentStudents = [...students]
        .sort((a, b) => new Date(b.enrolled_at) - new Date(a.enrolled_at))
        .slice(0, 5);

    enrollmentsList.innerHTML = recentStudents.map(student => {
        const enrollDate = new Date(student.enrolled_at);
        const daysAgo = Math.floor((Date.now() - enrollDate) / (1000 * 60 * 60 * 24));
        const timeText = daysAgo === 0 ? 'Today' : daysAgo === 1 ? '1 day ago' : `${daysAgo} days ago`;
        
        return `
            <div class="enrollment-item">
                <div class="enrollment-info">
                    <h4>${student.student_name}</h4>
                    <p>Enrolled in ${student.course_title}</p>
                </div>
                <div class="enrollment-time">${timeText}</div>
            </div>
        `;
    }).join('');
}

// Load instructor courses
async function loadInstructorCourses() {
    const coursesGrid = document.getElementById('instructorCoursesGrid');
    if (!coursesGrid) return;

    try {
        coursesGrid.innerHTML = '<div class="loading-state"><div class="spinner"></div><p>Loading your courses...</p></div>';

        const courses = await apiCall('/courses/instructor/my-courses');

        if (courses.length === 0) {
            coursesGrid.innerHTML = '<div class="empty-state"><div class="empty-state-icon">📚</div><p>You haven\'t created any courses yet</p></div>';
            return;
        }

        coursesGrid.innerHTML = courses.map(course => `
            <div class="course-card">
                <div class="course-thumbnail">📚</div>
                <div class="course-content">
                    <h3>${course.title}</h3>
                    <p>${course.description}</p>
                    <div class="course-meta">
                        <span>👥 ${course.enrolled_count || 0} students</span>
                        <span>⏱️ ${course.duration}h</span>
                        <span>📚 ${course.materials?.length || 0} materials</span>
                    </div>
                    <div class="course-actions">
                        <button class="btn-outline btn-small" onclick="deleteCourse('${course._id}')">Delete</button>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        coursesGrid.innerHTML = '<div class="empty-state"><div class="empty-state-icon">❌</div><p>Error loading courses</p></div>';
        showNotification('Failed to load courses', 'error');
    }
}

// Setup create course form
function setupCreateCourseForm() {
    const form = document.getElementById('createCourseForm');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const formData = new FormData(form);
        const duration = formData.get('duration');
        
        const courseData = {
            title: formData.get('title'),
            description: formData.get('description'),
            category: formData.get('category'),
            level: formData.get('level')
        };

        // Only add duration if it's provided and valid
        if (duration && duration.trim() !== '') {
            const parsedDuration = parseInt(duration);
            if (!isNaN(parsedDuration) && parsedDuration > 0) {
                courseData.duration = parsedDuration;
            }
        }

        try {
            await apiCall('/courses', {
                method: 'POST',
                body: JSON.stringify(courseData)
            });

            showNotification('Course created successfully!', 'success');
            form.reset();
            showSection('courses');
            loadInstructorCourses();
            loadInstructorOverview();
        } catch (error) {
            console.error('Course creation error:', error);
            showNotification(error.message || 'Failed to create course', 'error');
        }
    });
}

// Edit course
function editCourse(courseId) {
    showNotification('Edit functionality coming soon', 'info');
    // TODO: Implement edit course functionality
}

// Delete course
async function deleteCourse(courseId) {
    if (!confirm('Are you sure you want to delete this course?')) {
        return;
    }

    try {
        await apiCall(`/courses/${courseId}`, { method: 'DELETE' });

        showNotification('Course deleted successfully', 'success');
        loadInstructorCourses();
        loadInstructorOverview();
    } catch (error) {
        showNotification('Failed to delete course', 'error');
    }
}

// Load enrolled students
async function loadEnrolledStudents() {
    const tableBody = document.getElementById('studentsTableBody');
    if (!tableBody) return;

    try {
        tableBody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 2rem;">Loading students...</td></tr>';
        
        const students = await apiCall('/enrollments/instructor/students');

        if (students.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 2rem; color: var(--text-light);">No students enrolled yet</td></tr>';
            return;
        }

        tableBody.innerHTML = students.map(student => `
            <tr>
                <td>${student.student_name}</td>
                <td>${student.student_email}</td>
                <td>${student.course_title}</td>
                <td>${student.enrolled_at}</td>
                <td>
                    <div class="progress-bar" style="width: 100px;">
                        <div class="progress-fill" style="width: ${student.progress}%"></div>
                    </div>
                    <span style="font-size: 0.875rem; color: var(--text-light);">${student.progress}%</span>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        tableBody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 2rem; color: var(--danger);">Error loading students</td></tr>';
        showNotification('Failed to load enrolled students', 'error');
    }
}
