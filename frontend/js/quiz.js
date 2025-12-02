// Quiz functionality

// Mock quiz data
const mockQuizzes = [
    {
        _id: 'quiz1',
        course_id: '1',
        title: 'Python Basics Quiz',
        time_limit: 30,
        questions: [
            {
                id: 'q1',
                question: 'What is Python?',
                options: [
                    'A snake',
                    'A programming language',
                    'A coffee type',
                    'A web browser'
                ],
                correct_answer: 1
            },
            {
                id: 'q2',
                question: 'Which of the following is used to define a function in Python?',
                options: [
                    'function',
                    'def',
                    'func',
                    'define'
                ],
                correct_answer: 1
            },
            {
                id: 'q3',
                question: 'What is the output of print(2 ** 3)?',
                options: [
                    '6',
                    '8',
                    '9',
                    '23'
                ],
                correct_answer: 1
            }
        ]
    }
];

let currentQuiz = null;
let quizTimer = null;
let timeRemaining = 0;
let userAnswers = {};

// Load quizzes
async function loadQuizzes() {
    const quizzesGrid = document.getElementById('quizzesGrid');
    if (!quizzesGrid) return;

    try {
        quizzesGrid.innerHTML = '<div class="loading-state"><div class="spinner"></div><p>Loading quizzes...</p></div>';

        // TODO: Replace with actual API call
        // const data = await apiCall('/quizzes');
        
        await new Promise(resolve => setTimeout(resolve, 500));
        const quizzes = mockQuizzes;

        if (quizzes.length === 0) {
            quizzesGrid.innerHTML = '<div class="empty-state"><div class="empty-state-icon">🎯</div><p>No quizzes available</p></div>';
            return;
        }

        quizzesGrid.innerHTML = quizzes.map(quiz => `
            <div class="quiz-card">
                <div class="quiz-header">
                    <h3>${quiz.title}</h3>
                    <span class="quiz-badge">Active</span>
                </div>
                <div class="quiz-info">
                    <span>⏱️ ${quiz.time_limit} minutes</span>
                    <span>❓ ${quiz.questions.length} questions</span>
                </div>
                <div class="quiz-actions">
                    <button class="btn-primary btn-small" onclick="startQuiz('${quiz._id}')">Start Quiz</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        quizzesGrid.innerHTML = '<div class="empty-state"><div class="empty-state-icon">❌</div><p>Error loading quizzes</p></div>';
        showNotification('Failed to load quizzes', 'error');
    }
}

// Start quiz
function startQuiz(quizId) {
    currentQuiz = mockQuizzes.find(q => q._id === quizId);
    if (!currentQuiz) return;

    userAnswers = {};
    timeRemaining = currentQuiz.time_limit * 60; // Convert to seconds

    const modal = document.getElementById('quizModal');
    const quizDetail = document.getElementById('quizDetail');

    quizDetail.innerHTML = `
        <div class="quiz-header-info">
            <h2>${currentQuiz.title}</h2>
            <div class="quiz-timer" id="quizTimer">
                ⏱️ <span id="timeDisplay">${formatTime(timeRemaining)}</span>
            </div>
        </div>
        <div id="quizQuestions">
            ${renderQuizQuestions()}
        </div>
        <div class="quiz-submit">
            <button class="btn-primary" onclick="submitQuiz()">Submit Quiz</button>
            <button class="btn-secondary" onclick="cancelQuiz()">Cancel</button>
        </div>
    `;

    modal.classList.add('active');
    startQuizTimer();
}

// Render quiz questions
function renderQuizQuestions() {
    return currentQuiz.questions.map((q, index) => `
        <div class="quiz-question">
            <h3>Question ${index + 1}</h3>
            <p>${q.question}</p>
            <div class="quiz-options">
                ${q.options.map((option, optIndex) => `
                    <label class="quiz-option">
                        <input type="radio" name="question_${q.id}" value="${optIndex}" 
                               onchange="saveAnswer('${q.id}', ${optIndex})">
                        <span>${option}</span>
                    </label>
                `).join('')}
            </div>
        </div>
    `).join('');
}

// Save answer
function saveAnswer(questionId, answerIndex) {
    userAnswers[questionId] = answerIndex;
}

// Start quiz timer
function startQuizTimer() {
    quizTimer = setInterval(() => {
        timeRemaining--;
        const timeDisplay = document.getElementById('timeDisplay');
        
        if (timeDisplay) {
            timeDisplay.textContent = formatTime(timeRemaining);
            
            // Change color when time is running out
            if (timeRemaining <= 60) {
                document.getElementById('quizTimer').style.color = 'var(--danger-color)';
            }
        }

        if (timeRemaining <= 0) {
            clearInterval(quizTimer);
            showNotification('Time is up! Submitting quiz...', 'warning');
            submitQuiz();
        }
    }, 1000);
}

// Format time
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// Submit quiz
async function submitQuiz() {
    if (quizTimer) {
        clearInterval(quizTimer);
    }

    // Calculate score
    let correctCount = 0;
    currentQuiz.questions.forEach(q => {
        if (userAnswers[q.id] === q.correct_answer) {
            correctCount++;
        }
    });

    const score = Math.round((correctCount / currentQuiz.questions.length) * 100);

    try {
        // TODO: Replace with actual API call
        // await apiCall('/quizzes/submit', {
        //     method: 'POST',
        //     body: JSON.stringify({
        //         quiz_id: currentQuiz._id,
        //         answers: userAnswers,
        //         score: score
        //     })
        // });

        showQuizResult(score, correctCount, currentQuiz.questions.length);
    } catch (error) {
        showNotification('Failed to submit quiz', 'error');
    }
}

// Show quiz result
function showQuizResult(score, correct, total) {
    const quizDetail = document.getElementById('quizDetail');
    
    let message = '';
    let emoji = '';
    
    if (score >= 80) {
        message = 'Excellent work!';
        emoji = '🎉';
    } else if (score >= 60) {
        message = 'Good job!';
        emoji = '👍';
    } else {
        message = 'Keep practicing!';
        emoji = '💪';
    }

    quizDetail.innerHTML = `
        <div class="quiz-result">
            <div class="result-emoji">${emoji}</div>
            <h2>${message}</h2>
            <div class="result-score">
                <h3>${score}%</h3>
                <p>You got ${correct} out of ${total} questions correct</p>
            </div>
            <button class="btn-primary" onclick="closeModal('quizModal')">Close</button>
        </div>
    `;

    showNotification('Quiz submitted successfully!', 'success');
}

// Cancel quiz
function cancelQuiz() {
    if (quizTimer) {
        clearInterval(quizTimer);
    }
    
    if (confirm('Are you sure you want to cancel? Your progress will be lost.')) {
        closeModal('quizModal');
    } else {
        startQuizTimer(); // Resume timer
    }
}

// Add quiz result styles
const quizStyles = document.createElement('style');
quizStyles.textContent = `
    .quiz-header-info {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 2rem;
        padding-bottom: 1rem;
        border-bottom: 2px solid var(--border-color);
    }
    
    .quiz-timer {
        font-size: 1.25rem;
        font-weight: bold;
        color: var(--primary-color);
    }
    
    .quiz-question {
        margin-bottom: 2rem;
        padding: 1.5rem;
        background-color: var(--bg-secondary);
        border-radius: var(--radius-md);
    }
    
    .quiz-question h3 {
        font-size: 1rem;
        color: var(--primary-color);
        margin-bottom: 0.5rem;
    }
    
    .quiz-question p {
        font-size: 1.125rem;
        margin-bottom: 1rem;
    }
    
    .quiz-options {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
    }
    
    .quiz-option {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 1rem;
        background: white;
        border: 2px solid var(--border-color);
        border-radius: var(--radius-md);
        cursor: pointer;
        transition: var(--transition);
    }
    
    .quiz-option:hover {
        border-color: var(--primary-color);
    }
    
    .quiz-option input[type="radio"] {
        width: 1.25rem;
        height: 1.25rem;
        cursor: pointer;
    }
    
    .quiz-submit {
        display: flex;
        gap: 1rem;
        margin-top: 2rem;
    }
    
    .quiz-result {
        text-align: center;
        padding: 2rem;
    }
    
    .result-emoji {
        font-size: 5rem;
        margin-bottom: 1rem;
    }
    
    .result-score {
        margin: 2rem 0;
        padding: 2rem;
        background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
        border-radius: var(--radius-lg);
        color: white;
    }
    
    .result-score h3 {
        font-size: 3rem;
        margin-bottom: 0.5rem;
    }
`;
document.head.appendChild(quizStyles);
