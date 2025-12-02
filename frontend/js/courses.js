// Courses functionality

// Mock data for development (remove when backend is ready)
const mockCourses = [
    {
        _id: '1',
        title: 'Introduction to Python Programming',
        description: 'Learn Python from scratch with hands-on projects and exercises. Perfect for beginners who want to start their programming journey.',
        category: 'programming',
        instructor_id: 'instructor1',
        instructor_name: 'John Smith',
        level: 'beginner',
        duration: 40,
        created_at: new Date('2025-01-15'),
        enrolled_count: 245
    },
    {
        _id: '2',
        title: 'Web Design Fundamentals',
        description: 'Master HTML, CSS, and responsive design principles. Create beautiful websites from scratch.',
        category: 'design',
        instructor_id: 'instructor2',
        instructor_name: 'Sarah Johnson',
        level: 'beginner',
        duration: 30,
        created_at: new Date('2025-01-20'),
        enrolled_count: 189
    },
    {
        _id: '3',
        title: 'Digital Marketing Strategy',
        description: 'Learn modern digital marketing techniques including SEO, social media, and content marketing.',
        category: 'marketing',
        instructor_id: 'instructor3',
        instructor_name: 'Mike Davis',
        level: 'intermediate',
        duration: 35,
        created_at: new Date('2025-02-01'),
        enrolled_count: 156
    }
];

// Load all courses
async function loadCourses(filter = '') {
    const coursesGrid = document.getElementById('coursesGrid');
    if (!coursesGrid) return;

    try {
        coursesGrid.innerHTML = '<div class="loading-state"><div class="spinner"></div><p>Loading courses...</p></div>';

        const courses = await apiCall('/courses' + (filter ? `?category=${filter}` : ''));

        if (courses.length === 0) {
            coursesGrid.innerHTML = '<div class="empty-state"><div class="empty-state-icon">📚</div><p>No courses found</p></div>';
            return;
        }

        coursesGrid.innerHTML = courses.map(course => `
            <div class="course-card" onclick="showCourseDetail('${course._id || course.id}')">
                <div class="course-thumbnail">📚</div>
                <div class="course-content">
                    <h3>${course.title}</h3>
                    <p>${course.description}</p>
                    <div class="course-meta">
                        <span>⏱️ ${course.duration || 0}h</span>
                        <span>👥 ${course.enrolled_count || 0} students</span>
                    </div>
                    <div class="course-actions">
                        <button class="btn-primary btn-small" onclick="enrollCourse(event, '${course._id || course.id}')">Enroll Now</button>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        coursesGrid.innerHTML = '<div class="empty-state"><div class="empty-state-icon">❌</div><p>Error loading courses</p></div>';
        showNotification('Failed to load courses', 'error');
    }
}

// Load enrolled courses
async function loadEnrolledCourses() {
    const enrolledGrid = document.getElementById('enrolledCoursesGrid');
    if (!enrolledGrid) return;

    try {
        enrolledGrid.innerHTML = '<div class="loading-state"><div class="spinner"></div><p>Loading your courses...</p></div>';

        // Use API call with fallback to mock data
        let enrolledCourses;
        try {
            enrolledCourses = await apiCall('/enrollments/my-courses');
        } catch (apiError) {
            console.log('API failed, using empty array:', apiError);
            enrolledCourses = [];
        }

        if (enrolledCourses.length === 0) {
            enrolledGrid.innerHTML = '<div class="empty-state"><div class="empty-state-icon">📚</div><p>You haven\'t enrolled in any courses yet</p></div>';
            return;
        }

        enrolledGrid.innerHTML = enrolledCourses.map(course => `
            <div class="course-card">
                <div class="course-thumbnail">📚</div>
                <div class="course-content">
                    <h3>${course.title}</h3>
                    <p>${course.description}</p>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${course.progress || 0}%"></div>
                    </div>
                    <div class="course-meta" style="margin-top: 0.5rem;">
                        <span>Progress: ${course.progress || 0}%</span>
                    </div>
                    <div class="course-actions">
                        <button class="btn-primary btn-small" onclick="viewCourseContent('${course._id || course.id}')">View Content</button>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        enrolledGrid.innerHTML = '<div class="empty-state"><div class="empty-state-icon">❌</div><p>Error loading courses</p></div>';
        showNotification('Failed to load enrolled courses', 'error');
    }
}

// Enroll in a course
async function enrollCourse(event, courseId) {
    event.stopPropagation();
    
    if (!isLoggedIn()) {
        showNotification('Please login to enroll', 'error');
        window.location.href = 'login.html';
        return;
    }

    try {
        await apiCall('/enrollments', {
            method: 'POST',
            body: JSON.stringify({ course_id: courseId })
        });

        showNotification('Successfully enrolled in course!', 'success');
        loadEnrolledCourses();
        loadCourses();
    } catch (error) {
        showNotification(error.message || 'Failed to enroll', 'error');
    }
}

// Show course detail modal
async function showCourseDetail(courseId) {
    try {
        const course = await apiCall(`/courses/${courseId}`);
        
        const modal = document.getElementById('courseModal');
        const courseDetail = document.getElementById('courseDetail');

        // Check if user is enrolled
        let isEnrolled = false;
        try {
            const enrollmentStatus = await apiCall(`/enrollments/check/${courseId}`);
            isEnrolled = enrollmentStatus.enrolled;
        } catch (e) {
            console.log('Could not check enrollment:', e);
        }

        const materialsHTML = course.materials && course.materials.length > 0 
            ? `<h3>Course Materials</h3>
               <ul style="margin-bottom: 1rem;">
                   ${course.materials.map(material => `
                       <li>
                           <strong>${material.title || 'Material'}</strong>
                           ${material.type ? `<span style="color: #6366f1;"> (${material.type})</span>` : ''}
                           ${material.description ? `<br><small>${material.description}</small>` : ''}
                       </li>
                   `).join('')}
               </ul>`
            : '<p style="color: #666;">No materials uploaded yet. Check back later!</p>';

        courseDetail.innerHTML = `
            <h2>${course.title}</h2>
            <div class="course-meta" style="margin-bottom: 1rem;">
                <span>👨‍🏫 ${course.instructor_name}</span>
                <span>⏱️ ${course.duration || 0} hours</span>
                <span>📊 ${course.level}</span>
                <span>👥 ${course.enrolled_count || 0} students</span>
            </div>
            <p>${course.description}</p>
            ${materialsHTML}
            ${!isEnrolled 
                ? `<button class="btn-primary" onclick="enrollCourse(event, '${courseId}'); closeModal('courseModal')">Enroll in This Course</button>`
                : `<p style="color: #10b981; font-weight: 600;">✅ You are enrolled in this course</p>
                   <button class="btn-primary" onclick="viewCourseContent('${courseId}'); closeModal('courseModal')">View Content</button>`
            }
        `;

        modal.classList.add('active');
    } catch (error) {
        showNotification('Failed to load course details', 'error');
        console.error('Error loading course:', error);
    }
}

// View course content (for enrolled students)
async function viewCourseContent(courseId) {
    try {
        const course = await apiCall(`/courses/${courseId}`);
        
        const modal = document.getElementById('courseModal');
        const courseDetail = document.getElementById('courseDetail');

        const materialsHTML = course.materials && course.materials.length > 0 
            ? course.materials.map((material, index) => `
                <div class="material-item" style="padding: 1rem; background: #f9fafb; border-radius: 0.5rem; margin-bottom: 1rem;">
                    <h4 style="margin: 0 0 0.5rem 0;">${index + 1}. ${material.title || 'Course Material'}</h4>
                    ${material.type ? `<p style="margin: 0.25rem 0;"><strong>Type:</strong> ${material.type}</p>` : ''}
                    ${material.description ? `<p style="margin: 0.25rem 0;">${material.description}</p>` : ''}
                    ${material.content ? `<div style="margin-top: 0.5rem; padding: 1rem; background: white; border-radius: 0.25rem;">${material.content}</div>` : ''}
                    ${material.url ? `<a href="${material.url}" target="_blank" class="btn-secondary btn-small" style="margin-top: 0.5rem; display: inline-block;">Open Material</a>` : ''}
                </div>
            `).join('')
            : '<p style="color: #666;">No materials available yet. The instructor will add materials soon.</p>';

        courseDetail.innerHTML = `
            <h2>${course.title}</h2>
            <div class="course-meta" style="margin-bottom: 1rem;">
                <span>👨‍🏫 ${course.instructor_name}</span>
            </div>
            <p>${course.description}</p>
            <hr style="margin: 1.5rem 0;">
            <h3>📚 Course Materials</h3>
            ${materialsHTML}
        `;

        modal.classList.add('active');
    } catch (error) {
        showNotification('Failed to load course content', 'error');
        console.error('Error loading content:', error);
    }
}

// Close modal
function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

// Modal close handlers
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.modal-close').forEach(closeBtn => {
        closeBtn.addEventListener('click', function() {
            this.closest('.modal').classList.remove('active');
        });
    });

    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                this.classList.remove('active');
            }
        });
    });
});
