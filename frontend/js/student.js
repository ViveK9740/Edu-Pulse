// Student dashboard functionality

// Check if user is logged in and is a student
document.addEventListener('DOMContentLoaded', () => {
    if (!isLoggedIn()) {
        window.location.href = 'login.html';
        return;
    }

    const user = getCurrentUser();
    if (!user || user.role !== 'student') {
        showNotification('Access denied. Student account required.', 'error');
        setTimeout(() => window.location.href = '../index.html', 2000);
        return;
    }

    // Set user name
    document.getElementById('userName').textContent = user.name;

    // Initialize dashboard
    initializeStudentDashboard();
});

// Initialize dashboard
function initializeStudentDashboard() {
    // Load initial data
    loadCourses();
    loadEnrolledCourses();
    loadProgressData();

    // Set up sidebar navigation
    setupSidebarNavigation();

    // Set up search and filters
    setupSearchAndFilters();
}

// Setup sidebar navigation
function setupSidebarNavigation() {
    const sidebarLinks = document.querySelectorAll('.sidebar-link');
    
    sidebarLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Remove active class from all links
            sidebarLinks.forEach(l => l.classList.remove('active'));
            
            // Add active class to clicked link
            link.classList.add('active');
            
            // Show corresponding section
            const sectionId = link.getAttribute('data-section');
            showSection(sectionId);
        });
    });
}

// Show section
function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.dashboard-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Show selected section
    const section = document.getElementById(sectionId);
    if (section) {
        section.classList.add('active');
        
        // Load data for specific sections
        if (sectionId === 'enrolled') {
            loadEnrolledCourses();
        } else if (sectionId === 'progress') {
            loadProgressData();
        } else if (sectionId === 'browse') {
            loadCourses();
        }
    }
}

// Setup search and filters
function setupSearchAndFilters() {
    const searchInput = document.getElementById('courseSearch');
    const categoryFilter = document.getElementById('categoryFilter');

    if (searchInput) {
        let searchTimeout;
        searchInput.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                searchCourses(e.target.value);
            }, 300);
        });
    }

    if (categoryFilter) {
        categoryFilter.addEventListener('change', (e) => {
            loadCourses(e.target.value);
        });
    }
}

// Search courses
async function searchCourses(query) {
    if (!query.trim()) {
        loadCourses();
        return;
    }

    const coursesGrid = document.getElementById('coursesGrid');
    
    try {
        coursesGrid.innerHTML = '<div class="loading-state"><div class="spinner"></div><p>Searching...</p></div>';
        
        // Get all courses and filter client-side
        const allCourses = await apiCall('/courses');
        const filteredCourses = allCourses.filter(course => 
            course.title.toLowerCase().includes(query.toLowerCase()) ||
            course.description.toLowerCase().includes(query.toLowerCase())
        );

        if (filteredCourses.length === 0) {
            coursesGrid.innerHTML = '<div class="empty-state"><div class="empty-state-icon">🔍</div><p>No courses found matching your search</p></div>';
            return;
        }

        coursesGrid.innerHTML = filteredCourses.map(course => `
            <div class="course-card" onclick="showCourseDetail('${course._id}')">
                <div class="course-thumbnail">📚</div>
                <div class="course-content">
                    <h3>${course.title}</h3>
                    <p>${course.description}</p>
                    <div class="course-meta">
                        <span>⏱️ ${course.duration}h</span>
                        <span>👥 ${course.enrolled_count || 0} students</span>
                    </div>
                    <div class="course-actions">
                        <button class="btn-primary btn-small" onclick="enrollCourse(event, '${course._id}')">Enroll Now</button>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        coursesGrid.innerHTML = '<div class="empty-state"><div class="empty-state-icon">❌</div><p>Error searching courses</p></div>';
        showNotification('Failed to search courses', 'error');
    }
}

// Load progress data
async function loadProgressData() {
    try {
        const enrollments = await apiCall('/enrollments/my-enrollments');
        
        const enrolledCount = enrollments.length;
        const completedCount = enrollments.filter(e => e.progress === 100).length;
        const avgProgress = enrolledCount > 0 
            ? Math.round(enrollments.reduce((sum, e) => sum + (e.progress || 0), 0) / enrolledCount)
            : 0;

        document.getElementById('enrolledCount').textContent = enrolledCount;
        document.getElementById('completedCount').textContent = completedCount;
        document.getElementById('quizzesTaken').textContent = '0';
        document.getElementById('avgScore').textContent = avgProgress + '%';

        loadRecentActivity(enrollments);
    } catch (error) {
        showNotification('Failed to load progress data', 'error');
    }
}

// Load recent activity
function loadRecentActivity(enrollments) {
    const activityList = document.getElementById('recentActivity');
    if (!activityList) return;

    if (!enrollments || enrollments.length === 0) {
        activityList.innerHTML = '<p style="text-align: center; color: var(--text-light);">No recent activity</p>';
        return;
    }

    // Sort by enrollment date (most recent first)
    const sortedEnrollments = [...enrollments].sort((a, b) => 
        new Date(b.enrolled_at) - new Date(a.enrolled_at)
    ).slice(0, 5);

    activityList.innerHTML = sortedEnrollments.map(enrollment => {
        const daysAgo = Math.floor((Date.now() - new Date(enrollment.enrolled_at)) / (1000 * 60 * 60 * 24));
        const timeText = daysAgo === 0 ? 'Today' : daysAgo === 1 ? '1 day ago' : `${daysAgo} days ago`;
        
        return `
            <div class="activity-item">
                <div class="activity-info">
                    <h4>Enrolled in ${enrollment.course_title}</h4>
                    <p>Progress: ${enrollment.progress}%</p>
                </div>
                <div class="activity-time">${timeText}</div>
            </div>
        `;
    }).join('');
}
