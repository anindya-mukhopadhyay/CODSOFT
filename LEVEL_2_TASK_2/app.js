// Application State & Default Quizzes
const DEFAULT_QUIZZES = [
    {
        id: "default-1",
        title: "Sports & Health Trivia",
        category: "Health & Sports",
        difficulty: "Medium",
        description: "Test your knowledge on physical activity, sports, nutrition, and general health guidelines.",
        creator: "System",
        questions: [
            {
                question: "HAVE YOU PRACTICED SPORT OR ANY PHYSICAL ACTIVITY OUT OF YOUR WORKING HOURS AT LEAST 30 MIN OR MORE DURING THE LAST MONTH?",
                options: [
                    "3 times or more per week",
                    "1 or 2 times per week",
                    "Less than 4 times per month",
                    "I don't practice sport during the month"
                ],
                correctIndex: 1
            },
            {
                question: "WHAT IS THE RECOMMENDED DAILY WATER INTAKE FOR AN AVERAGE ADULT?",
                options: [
                    "1-1.5 Liters",
                    "2-3.5 Liters",
                    "4-5 Liters",
                    "500 Milliliters"
                ],
                correctIndex: 1
            },
            {
                question: "WHICH NUTRIENT IS PRIMARILY RESPONSIBLE FOR MUSCLE REPAIR AND GROWTH?",
                options: [
                    "Carbohydrates",
                    "Fats",
                    "Protein",
                    "Vitamins"
                ],
                correctIndex: 2
            },
            {
                question: "HOW MANY MINUTES OF MODERATE AEROBIC ACTIVITY SHOULD ADULTS DO PER WEEK ACCORDING TO THE WHO?",
                options: [
                    "60 minutes",
                    "150 minutes",
                    "300 minutes",
                    "45 minutes"
                ],
                correctIndex: 1
            }
        ]
    },
    {
        id: "default-2",
        title: "Web Development Essentials",
        category: "Technology",
        difficulty: "Medium",
        description: "Assess your core skills in HTML5, CSS Grid/Flexbox, ES6+ Javascript, and modern frontend patterns.",
        creator: "System",
        questions: [
            {
                question: "WHICH HTML5 PSEUDO-CLASS DETECTS INVALID FORM INPUTS ONLY AFTER THE USER HAS INTERACTED WITH THEM?",
                options: [
                    ":invalid",
                    ":user-invalid",
                    ":dirty-invalid",
                    ":on-invalid"
                ],
                correctIndex: 1
            },
            {
                question: "WHAT DOES SPA STAND FOR IN MODERN WEB DESIGN CONTEXT?",
                options: [
                    "Style Page Application",
                    "Single Page Application",
                    "Simple Program Architecture",
                    "Structured Portal Access"
                ],
                correctIndex: 1
            },
            {
                question: "WHICH CSS PROPERTY DEFINES A NOTCH OR CUSTOM HOLE IN A RENDERED ELEMENT?",
                options: [
                    "clip-path",
                    "mask-image",
                    "outline-offset",
                    "backdrop-filter"
                ],
                correctIndex: 0
            }
        ]
    },
    {
        id: "default-3",
        title: "General Trivia Challenge",
        category: "General Knowledge",
        difficulty: "Easy",
        description: "A fun and engaging quiz covering history, geography, science, and popular culture.",
        creator: "System",
        questions: [
            {
                question: "WHICH PLANET IN OUR SOLAR SYSTEM IS KNOWN AS THE RED PLANET?",
                options: [
                    "Venus",
                    "Mars",
                    "Jupiter",
                    "Saturn"
                ],
                correctIndex: 1
            },
            {
                question: "WHO PAINTED THE FAMOUS 'MONA LISA'?",
                options: [
                    "Vincent van Gogh",
                    "Pablo Picasso",
                    "Leonardo da Vinci",
                    "Michelangelo"
                ],
                correctIndex: 2
            },
            {
                question: "WHICH IS THE LARGEST OCEAN ON EARTH?",
                options: [
                    "Atlantic Ocean",
                    "Indian Ocean",
                    "Pacific Ocean",
                    "Arctic Ocean"
                ],
                correctIndex: 2
            }
        ]
    }
];

// App State Core
let appState = {
    users: [],
    activeUser: null,
    quizzes: [],
    currentQuiz: null,
    currentQuestionIndex: 0,
    selectedOptionIndex: null,
    isAnswerSubmitted: false,
    score: 0,
    answersLog: [] // tracks correct/incorrect details for results review
};

// ================= DATA SERVICES =================

// Initialize LocalStorage Database
function initDatabase() {
    // Load Users
    const savedUsers = localStorage.getItem("quizcraft_users");
    if (savedUsers) {
        appState.users = JSON.parse(savedUsers);
    } else {
        appState.users = [];
        localStorage.setItem("quizcraft_users", JSON.stringify(appState.users));
    }

    // Load Quizzes
    const savedQuizzes = localStorage.getItem("quizcraft_quizzes");
    if (savedQuizzes) {
        appState.quizzes = JSON.parse(savedQuizzes);
    } else {
        appState.quizzes = [...DEFAULT_QUIZZES];
        localStorage.setItem("quizcraft_quizzes", JSON.stringify(appState.quizzes));
    }

    // Check Active Login Session
    const sessionUser = sessionStorage.getItem("quizcraft_active_user") || localStorage.getItem("quizcraft_active_user");
    if (sessionUser) {
        appState.activeUser = JSON.parse(sessionUser);
    }
}

// Save Users database
function saveUsers() {
    localStorage.setItem("quizcraft_users", JSON.stringify(appState.users));
}

// Save Quizzes database
function saveQuizzes() {
    localStorage.setItem("quizcraft_quizzes", JSON.stringify(appState.quizzes));
}

// Update Active User State and Session
function setActiveUser(user, remember = true) {
    appState.activeUser = user;
    const userStr = JSON.stringify(user);
    if (user) {
        if (remember) {
            localStorage.setItem("quizcraft_active_user", userStr);
        } else {
            sessionStorage.setItem("quizcraft_active_user", userStr);
        }
    } else {
        localStorage.removeItem("quizcraft_active_user");
        sessionStorage.removeItem("quizcraft_active_user");
    }
}

// Calculate Dashboard Stats for User
function getUserStats() {
    if (!appState.activeUser) return { taken: 0, avgScore: 0, created: 0 };
    
    // Retrieve attempts history
    const allAttempts = JSON.parse(localStorage.getItem(`quizcraft_attempts_${appState.activeUser.email}`)) || [];
    const createdQuizzes = appState.quizzes.filter(q => q.creator === appState.activeUser.email);
    
    const taken = allAttempts.length;
    let avgScore = 0;
    
    if (taken > 0) {
        const totalPct = allAttempts.reduce((sum, attempt) => sum + (attempt.score / attempt.total) * 100, 0);
        avgScore = Math.round(totalPct / taken);
    }
    
    return {
        taken: taken,
        avgScore: avgScore,
        created: createdQuizzes.length
    };
}

// Save a completed quiz attempt
function saveQuizAttempt(quizId, score, total) {
    if (!appState.activeUser) return;
    
    const attemptsKey = `quizcraft_attempts_${appState.activeUser.email}`;
    const attempts = JSON.parse(localStorage.getItem(attemptsKey)) || [];
    attempts.push({
        quizId: quizId,
        score: score,
        total: total,
        timestamp: Date.now()
    });
    localStorage.setItem(attemptsKey, JSON.stringify(attempts));
}

// ================= VIEW NAVIGATION =================
function showScreen(screenId) {
    document.querySelectorAll(".screen").forEach(screen => {
        screen.classList.add("hidden");
        screen.classList.remove("active");
    });
    
    const targetScreen = document.getElementById(`${screenId}-screen`);
    if (targetScreen) {
        targetScreen.classList.remove("hidden");
        targetScreen.classList.add("active");
    }

    // Custom Screen Init Logics
    if (screenId === "dashboard") {
        renderDashboard();
    } else if (screenId === "browse") {
        renderBrowseList();
    } else if (screenId === "create") {
        resetQuizCreatorForm();
    }
}

function navigateTo(screenId) {
    // Auth Guard
    if (screenId !== "auth" && !appState.activeUser) {
        showScreen("auth");
        return;
    }
    showScreen(screenId);
}

// ================= AUTHENTICATION FLOW =================

function switchAuthTab(tab) {
    const loginForm = document.getElementById("login-form");
    const registerForm = document.getElementById("register-form");
    const tabLogin = document.getElementById("tab-login");
    const tabRegister = document.getElementById("tab-register");

    if (tab === "login") {
        loginForm.classList.remove("hidden");
        registerForm.classList.add("hidden");
        tabLogin.classList.add("active");
        tabRegister.classList.remove("active");
    } else {
        loginForm.classList.add("hidden");
        registerForm.classList.remove("hidden");
        tabLogin.classList.remove("active");
        tabRegister.classList.add("active");
    }
}

function togglePasswordVisibility(inputId) {
    const input = document.getElementById(inputId);
    if (input.type === "password") {
        input.type = "text";
    } else {
        input.type = "password";
    }
}

// Custom ARIA state sync for forms
function syncAriaState(el) {
    if (el.checkValidity) {
        el.setAttribute('aria-invalid', el.matches(':user-invalid') ? 'true' : 'false');
    }
}

// Set up listeners for validation
document.addEventListener('blur', (e) => syncAriaState(e.target), true);
document.addEventListener('input', (e) => {
    if (e.target.hasAttribute('aria-invalid')) {
        syncAriaState(e.target);
    }
});

function handleLogin(event) {
    event.preventDefault();
    const form = document.getElementById("login-form");
    const emailInput = document.getElementById("login-email");
    const passwordInput = document.getElementById("login-password");
    
    // Trigger user-invalid visual cues
    emailInput.classList.add("user-invalid-fallback"); // fallback if needed
    passwordInput.classList.add("user-invalid-fallback");
    
    if (!form.checkValidity()) {
        // Force evaluation of validation
        return;
    }
    
    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;
    
    const user = appState.users.find(u => u.email === email && u.password === password);
    if (!user) {
        alert("Invalid email address or password.");
        return;
    }
    
    setActiveUser(user, true);
    navigateTo("dashboard");
    form.reset();
}

function handleRegister(event) {
    event.preventDefault();
    const form = document.getElementById("register-form");
    const nameInput = document.getElementById("register-name");
    const emailInput = document.getElementById("register-email");
    const passwordInput = document.getElementById("register-password");

    if (!form.checkValidity()) {
        return;
    }

    const email = emailInput.value.trim().toLowerCase();
    const existing = appState.users.find(u => u.email === email);
    if (existing) {
        alert("An account with this email address already exists.");
        return;
    }

    const newUser = {
        name: nameInput.value.trim(),
        email: email,
        password: passwordInput.value
    };

    appState.users.push(newUser);
    saveUsers();
    
    setActiveUser(newUser, true);
    navigateTo("dashboard");
    form.reset();
}

function handleLogout() {
    setActiveUser(null);
    navigateTo("auth");
}

// ================= DASHBOARD CONTROLLER =================

function renderDashboard() {
    if (!appState.activeUser) return;
    
    document.getElementById("user-display-name").textContent = appState.activeUser.name;
    
    const stats = getUserStats();
    document.getElementById("stats-taken").textContent = stats.taken;
    document.getElementById("stats-score").textContent = `${stats.avgScore}%`;
    document.getElementById("stats-created").textContent = stats.created;
}

// ================= BROWSE CONTROLLER =================

function renderBrowseList() {
    const grid = document.getElementById("browse-quiz-grid");
    grid.innerHTML = "";
    
    appState.quizzes.forEach(quiz => {
        const card = document.createElement("div");
        card.className = "quiz-card";
        
        card.innerHTML = `
            <div>
                <div class="quiz-card-header">
                    <span class="quiz-tag">${quiz.category}</span>
                    <span class="quiz-difficulty">${quiz.difficulty}</span>
                </div>
                <h3>${quiz.title}</h3>
                <p>${quiz.description}</p>
            </div>
            <div class="quiz-card-footer">
                <span class="quiz-qcount">📋 ${quiz.questions.length} Questions</span>
                <button class="btn btn-primary btn-sm" onclick="startQuiz('${quiz.id}')">Start</button>
            </div>
        `;
        grid.appendChild(card);
    });
}

function filterQuizzes() {
    const query = document.getElementById("quiz-search").value.toLowerCase();
    const cards = document.querySelectorAll("#browse-quiz-grid .quiz-card");
    
    cards.forEach(card => {
        const title = card.querySelector("h3").textContent.toLowerCase();
        const category = card.querySelector(".quiz-tag").textContent.toLowerCase();
        if (title.includes(query) || category.includes(query)) {
            card.classList.remove("hidden");
        } else {
            card.classList.add("hidden");
        }
    });
}

// ================= CREATE QUIZ CONTROLLER =================

let questionBlockCounter = 0;

function resetQuizCreatorForm() {
    document.getElementById("create-quiz-form").reset();
    const container = document.getElementById("create-questions-container");
    container.innerHTML = "";
    questionBlockCounter = 0;
    
    // Add first question block by default
    addQuestionBlock();
}

function addQuestionBlock() {
    const container = document.getElementById("create-questions-container");
    questionBlockCounter++;
    const id = questionBlockCounter;
    
    const block = document.createElement("div");
    block.className = "question-block";
    block.id = `question-block-${id}`;
    
    block.innerHTML = `
        <button type="button" class="remove-question-btn" onclick="removeQuestionBlock(${id})" aria-label="Remove Question">🗑️</button>
        <div class="form-group">
            <label for="q-text-${id}">Question #${id} Text</label>
            <input type="text" id="q-text-${id}" class="q-text-input" required placeholder="e.g. Which organ is responsible for pumping blood?">
            <div class="error-msg">❌ Question text is required.</div>
        </div>
        
        <div class="options-builder">
            <div class="option-builder-group">
                <input type="radio" name="correct-opt-${id}" class="correct-option-radio" value="0" checked>
                <input type="text" id="q-${id}-opt-0" class="q-opt-input" required placeholder="Option A (Correct)">
            </div>
            <div class="option-builder-group">
                <input type="radio" name="correct-opt-${id}" class="correct-option-radio" value="1">
                <input type="text" id="q-${id}-opt-1" class="q-opt-input" required placeholder="Option B">
            </div>
            <div class="option-builder-group">
                <input type="radio" name="correct-opt-${id}" class="correct-option-radio" value="2">
                <input type="text" id="q-${id}-opt-2" class="q-opt-input" required placeholder="Option C">
            </div>
            <div class="option-builder-group">
                <input type="radio" name="correct-opt-${id}" class="correct-option-radio" value="3">
                <input type="text" id="q-${id}-opt-3" class="q-opt-input" required placeholder="Option D">
            </div>
        </div>
        <p class="hint">Select the radio button next to the correct answer option.</p>
    `;
    
    container.appendChild(block);
}

function removeQuestionBlock(id) {
    const blocks = document.querySelectorAll(".question-block");
    if (blocks.length <= 1) {
        alert("A quiz must have at least one question.");
        return;
    }
    const block = document.getElementById(`question-block-${id}`);
    if (block) {
        block.remove();
        reindexQuestionBlocks();
    }
}

function reindexQuestionBlocks() {
    const blocks = document.querySelectorAll(".question-block");
    blocks.forEach((block, index) => {
        const newIdx = index + 1;
        block.querySelector("label").textContent = `Question #${newIdx} Text`;
    });
}

function handleCreateQuiz(event) {
    event.preventDefault();
    const form = document.getElementById("create-quiz-form");
    
    if (!form.checkValidity()) {
        alert("Please fix the errors in the form before saving.");
        return;
    }
    
    const title = document.getElementById("quiz-title").value.trim();
    const category = document.getElementById("quiz-category").value.trim();
    const difficulty = document.getElementById("quiz-difficulty").value;
    const description = document.getElementById("quiz-description").value.trim();
    
    // Parse Questions
    const questionBlocks = document.querySelectorAll(".question-block");
    const questions = [];
    
    let hasValidationError = false;
    
    questionBlocks.forEach(block => {
        const qTextInput = block.querySelector(".q-text-input");
        const optInputs = block.querySelectorAll(".q-opt-input");
        const correctRadio = block.querySelector(".correct-option-radio:checked");
        
        const qText = qTextInput.value.trim();
        const options = Array.from(optInputs).map(opt => opt.value.trim());
        const correctIndex = parseInt(correctRadio.value, 10);
        
        if (!qText || options.some(opt => !opt)) {
            hasValidationError = true;
        }
        
        questions.push({
            question: qText.toUpperCase(),
            options: options,
            correctIndex: correctIndex
        });
    });
    
    if (hasValidationError) {
        alert("Please ensure all questions and options have valid text.");
        return;
    }
    
    const newQuiz = {
        id: `custom-${Date.now()}`,
        title: title,
        category: category,
        difficulty: difficulty,
        description: description,
        creator: appState.activeUser.email,
        questions: questions
    };
    
    appState.quizzes.push(newQuiz);
    saveQuizzes();
    
    alert(`Success! "${title}" has been created.`);
    navigateTo("dashboard");
}

// ================= QUIZ PLAY CONTROLLER =================

function startQuiz(quizId) {
    const quiz = appState.quizzes.find(q => q.id === quizId);
    if (!quiz) return;
    
    appState.currentQuiz = quiz;
    appState.currentQuestionIndex = 0;
    appState.selectedOptionIndex = null;
    appState.isAnswerSubmitted = false;
    appState.score = 0;
    appState.answersLog = [];
    
    showScreen("take");
    renderCurrentQuestion();
}

function renderCurrentQuestion() {
    const quiz = appState.currentQuiz;
    const qIndex = appState.currentQuestionIndex;
    const question = quiz.questions[qIndex];
    
    // Reset selections
    appState.selectedOptionIndex = null;
    appState.isAnswerSubmitted = false;
    
    // Update progress bar
    const progressPct = ((qIndex + 1) / quiz.questions.length) * 100;
    document.getElementById("quiz-progress-bar").style.width = `${progressPct}%`;
    
    // Update labels
    document.getElementById("quiz-question-number").textContent = `Question ${qIndex + 1}/${quiz.questions.length}`;
    document.getElementById("quiz-question-text").textContent = question.question;
    
    // Render options
    const container = document.getElementById("quiz-options-container");
    container.innerHTML = "";
    
    const badges = ["A", "B", "C", "D"];
    question.options.forEach((optText, idx) => {
        const btn = document.createElement("button");
        btn.className = "option-btn";
        btn.id = `opt-btn-${idx}`;
        btn.onclick = () => selectOption(idx);
        
        btn.innerHTML = `
            <span class="option-badge">${badges[idx]}</span>
            <span class="option-text">${optText}</span>
        `;
        
        container.appendChild(btn);
    });
    
    // Reset action button
    const actionBtn = document.getElementById("quiz-next-btn");
    actionBtn.textContent = "Submit Answer";
    actionBtn.disabled = true;
}

function selectOption(idx) {
    if (appState.isAnswerSubmitted) return; // locked after submit
    
    appState.selectedOptionIndex = idx;
    
    // Update active visual classes
    document.querySelectorAll(".option-btn").forEach((btn, currentIdx) => {
        if (currentIdx === idx) {
            btn.classList.add("selected");
        } else {
            btn.classList.remove("selected");
        }
    });
    
    // Enable submit
    const actionBtn = document.getElementById("quiz-next-btn");
    actionBtn.textContent = "Submit Answer";
    actionBtn.disabled = false;
}

function handleNextQuestion() {
    const actionBtn = document.getElementById("quiz-next-btn");
    const quiz = appState.currentQuiz;
    const qIndex = appState.currentQuestionIndex;
    const question = quiz.questions[qIndex];
    
    if (!appState.isAnswerSubmitted) {
        // SUBMIT ANSWER PHASE
        appState.isAnswerSubmitted = true;
        const selectedIdx = appState.selectedOptionIndex;
        const correctIdx = question.correctIndex;
        const isCorrect = (selectedIdx === correctIdx);
        
        // Log answers
        appState.answersLog.push({
            question: question.question,
            selectedOption: question.options[selectedIdx],
            correctOption: question.options[correctIdx],
            isCorrect: isCorrect
        });
        
        if (isCorrect) appState.score++;
        
        // Highlight options with verification feedback
        document.querySelectorAll(".option-btn").forEach((btn, idx) => {
            btn.classList.remove("selected");
            if (idx === correctIdx) {
                btn.classList.add("correct");
            } else if (idx === selectedIdx) {
                btn.classList.add("incorrect");
            }
        });
        
        // Update action button label
        const isLast = (qIndex === quiz.questions.length - 1);
        if (isLast) {
            actionBtn.textContent = "View Results";
        } else {
            actionBtn.textContent = "Next Question";
        }
    } else {
        // ADVANCE PHASE
        const isLast = (qIndex === quiz.questions.length - 1);
        if (isLast) {
            finishQuiz();
        } else {
            appState.currentQuestionIndex++;
            renderCurrentQuestion();
        }
    }
}

// ================= RESULTS SCREEN CONTROLLER =================

function finishQuiz() {
    const quiz = appState.currentQuiz;
    const score = appState.score;
    const total = quiz.questions.length;
    const pct = Math.round((score / total) * 100);
    
    // Save attempt to DB
    saveQuizAttempt(quiz.id, score, total);
    
    // Render Results screen
    document.getElementById("results-score-percent").textContent = `${pct}%`;
    document.getElementById("results-score-raw").textContent = `You scored ${score} out of ${total}`;
    
    // Feedbacks based on score
    const feedbackMsg = document.getElementById("results-feedback-message");
    if (pct === 100) {
        feedbackMsg.textContent = "🏆 Perfect Score! You're a true champion!";
    } else if (pct >= 75) {
        feedbackMsg.textContent = "🌟 Excellent! Great understanding of the topic!";
    } else if (pct >= 50) {
        feedbackMsg.textContent = "👍 Good effort! Keep practicing to improve!";
    } else {
        feedbackMsg.textContent = "📚 Keep learning! Review the correct answers below.";
    }
    
    // Render review items
    const container = document.getElementById("results-breakdown-container");
    container.innerHTML = "";
    
    appState.answersLog.forEach((item, idx) => {
        const itemDiv = document.createElement("div");
        itemDiv.className = "result-item";
        
        itemDiv.innerHTML = `
            <h4>Q${idx + 1}: ${item.question}</h4>
            <div class="result-ans ${item.isCorrect ? 'res-correct' : 'res-wrong'}">
                Your Answer: ${item.selectedOption} ${item.isCorrect ? '✓' : '✗'}
            </div>
            ${!item.isCorrect ? `<div class="result-ans res-correct">Correct Answer: ${item.correctOption}</div>` : ''}
        `;
        container.appendChild(itemDiv);
    });
    
    showScreen("results");
}

function retakeCurrentQuiz() {
    if (appState.currentQuiz) {
        startQuiz(appState.currentQuiz.id);
    }
}

// ================= INIT APPLICATION ON DOM LOAD =================
document.addEventListener("DOMContentLoaded", () => {
    initDatabase();
    
    // Route to Dashboard if already authenticated, else show Auth Login page
    if (appState.activeUser) {
        navigateTo("dashboard");
    } else {
        navigateTo("auth");
    }
});
