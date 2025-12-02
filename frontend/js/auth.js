// Authentication functionality

// Email validation
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Password validation
function validatePassword(password) {
    return password.length >= 8;
}

// Show error message
function showError(fieldId, message) {
    const errorElement = document.getElementById(`${fieldId}Error`);
    const inputElement = document.getElementById(fieldId);
    
    if (errorElement && inputElement) {
        errorElement.textContent = message;
        errorElement.classList.add('show');
        inputElement.classList.add('error');
    }
}

// Clear error message
function clearError(fieldId) {
    const errorElement = document.getElementById(`${fieldId}Error`);
    const inputElement = document.getElementById(fieldId);
    
    if (errorElement && inputElement) {
        errorElement.textContent = '';
        errorElement.classList.remove('show');
        inputElement.classList.remove('error');
    }
}

// Clear all errors
function clearAllErrors() {
    document.querySelectorAll('.form-error').forEach(el => {
        el.textContent = '';
        el.classList.remove('show');
    });
    document.querySelectorAll('.error').forEach(el => {
        el.classList.remove('error');
    });
}

// Login Form Handler
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        clearAllErrors();

        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const loginBtn = document.getElementById('loginBtn');

        // Validation
        let isValid = true;

        if (!validateEmail(email)) {
            showError('email', 'Please enter a valid email address');
            isValid = false;
        }

        if (!password) {
            showError('password', 'Password is required');
            isValid = false;
        }

        if (!isValid) return;

        // Show loading state
        loginBtn.disabled = true;
        loginBtn.classList.add('loading');
        loginBtn.textContent = 'Logging in';

        try {
            // Create form data for OAuth2 password flow
            const formData = new FormData();
            formData.append('username', email);
            formData.append('password', password);

            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || 'Login failed');
            }

            // Store token and user data
            localStorage.setItem('token', data.access_token);
            localStorage.setItem('user', JSON.stringify(data.user));

            showNotification('Login successful! Redirecting...', 'success');

            // Redirect based on role
            setTimeout(() => {
                if (data.user.role === 'instructor') {
                    window.location.href = 'instructor.html';
                } else {
                    window.location.href = 'student.html';
                }
            }, 1000);

        } catch (error) {
            showNotification(error.message, 'error');
            loginBtn.disabled = false;
            loginBtn.classList.remove('loading');
            loginBtn.textContent = 'Login';
        }
    });

    // Clear errors on input
    ['email', 'password'].forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.addEventListener('input', () => clearError(fieldId));
        }
    });
}

// Register Form Handler
const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        clearAllErrors();

        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const role = document.getElementById('role').value;
        const terms = document.getElementById('terms').checked;
        const registerBtn = document.getElementById('registerBtn');

        // Validation
        let isValid = true;

        if (!name || name.length < 2) {
            showError('name', 'Please enter your full name');
            isValid = false;
        }

        if (!validateEmail(email)) {
            showError('email', 'Please enter a valid email address');
            isValid = false;
        }

        if (!validatePassword(password)) {
            showError('password', 'Password must be at least 8 characters');
            isValid = false;
        }

        if (password !== confirmPassword) {
            showError('confirmPassword', 'Passwords do not match');
            isValid = false;
        }

        if (!role) {
            showError('role', 'Please select your role');
            isValid = false;
        }

        if (!terms) {
            showNotification('Please accept the terms and conditions', 'error');
            isValid = false;
        }

        if (!isValid) return;

        // Show loading state
        registerBtn.disabled = true;
        registerBtn.classList.add('loading');
        registerBtn.textContent = 'Creating Account';

        try {
            const response = await fetch(`${API_BASE_URL}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name,
                    email,
                    password,
                    role
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || 'Registration failed');
            }

            showNotification('Account created successfully! Please login.', 'success');

            // Redirect to login after 2 seconds
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);

        } catch (error) {
            showNotification(error.message, 'error');
            registerBtn.disabled = false;
            registerBtn.classList.remove('loading');
            registerBtn.textContent = 'Create Account';
        }
    });

    // Clear errors on input
    ['name', 'email', 'password', 'confirmPassword', 'role'].forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.addEventListener('input', () => clearError(fieldId));
        }
    });
}

// Check if already logged in and redirect
document.addEventListener('DOMContentLoaded', () => {
    const currentPage = window.location.pathname;
    
    if ((currentPage.includes('login.html') || currentPage.includes('register.html')) && isLoggedIn()) {
        const user = getCurrentUser();
        if (user) {
            window.location.href = user.role === 'instructor' ? 'instructor.html' : 'student.html';
        }
    }
});
