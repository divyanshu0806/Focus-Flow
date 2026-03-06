document.addEventListener('DOMContentLoaded', () => {
    // ---- DOM Elements ----
    
    // Pomodoro Timer Elements
    const timerDisplay = document.getElementById('timer-display');
    const timerStatus = document.getElementById('timer-status');
    const startBtn = document.getElementById('start-btn');
    const pauseBtn = document.getElementById('pause-btn');
    const resetBtn = document.getElementById('reset-btn');

    // Task Elements
    const taskForm = document.getElementById('add-task-form');
    const taskSubjectInput = document.getElementById('task-subject');
    const taskDeadlineInput = document.getElementById('task-deadline');
    const taskList = document.getElementById('task-list');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const emptyState = document.getElementById('empty-state');
    
    // Progress Elements
    const progressBar = document.getElementById('progress-bar');
    const progressText = document.getElementById('progress-text');
    const taskCounter = document.getElementById('task-counter');

    // Theme Elements
    const themeToggleBtn = document.getElementById('theme-toggle');

    // Modal Elements
    const editModal = document.getElementById('edit-modal');
    const editTaskForm = document.getElementById('edit-task-form');
    const editTaskIdInput = document.getElementById('edit-task-id');
    const editTaskSubjectInput = document.getElementById('edit-task-subject');
    const editTaskDeadlineInput = document.getElementById('edit-task-deadline');
    const cancelEditBtn = document.getElementById('cancel-edit-btn');

    // ---- App State ----
    let tasks = JSON.parse(localStorage.getItem('student-planner-tasks')) || [];
    let currentFilter = 'all';

    // Timer State
    const POMODORO_TIME = 25 * 60; // 25 minutes in seconds
    let timeLeft = POMODORO_TIME;
    let timerInterval = null;
    let isTimerRunning = false;

    // ---- Initialization ----
    initApp();

    function initApp() {
        initTheme();
        renderTasks();
        updateProgress();
        updateTimerDisplay();
    }

    function initTheme() {
        const savedTheme = localStorage.getItem('student-planner-theme');
        if (savedTheme === 'dark') {
            document.body.setAttribute('data-theme', 'dark');
            themeToggleBtn.textContent = '☀️';
        } else {
            document.body.removeAttribute('data-theme');
            themeToggleBtn.textContent = '🌙';
        }

        themeToggleBtn.addEventListener('click', () => {
            const isDark = document.body.getAttribute('data-theme') === 'dark';
            if (isDark) {
                document.body.removeAttribute('data-theme');
                localStorage.setItem('student-planner-theme', 'light');
                themeToggleBtn.textContent = '🌙';
            } else {
                document.body.setAttribute('data-theme', 'dark');
                localStorage.setItem('student-planner-theme', 'dark');
                themeToggleBtn.textContent = '☀️';
            }
        });
    }

    // ---- Timer Functions ----
    function updateTimerDisplay() {
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        // Update document title for background tracking
        if (isTimerRunning) {
            document.title = `(${timerDisplay.textContent}) Focus Flow`;
        } else {
            document.title = 'Focus Flow - Student Planner';
        }
    }

    function startTimer() {
        if (isTimerRunning) return;
        
        isTimerRunning = true;
        startBtn.disabled = true;
        pauseBtn.disabled = false;
        timerStatus.textContent = "Stay focused!";
        
        timerInterval = setInterval(() => {
            timeLeft--;
            updateTimerDisplay();
            
            if (timeLeft <= 0) {
                clearInterval(timerInterval);
                isTimerRunning = false;
                timeLeft = POMODORO_TIME; // Reset for next session (or could prompt for short break)
                updateTimerDisplay();
                startBtn.disabled = false;
                pauseBtn.disabled = true;
                timerStatus.textContent = "Great work! Time for a short break.";
                // Optional: Play a sound here
                alert("Pomodoro completed! Time for a short break.");
            }
        }, 1000);
    }

    function pauseTimer() {
        if (!isTimerRunning) return;
        
        clearInterval(timerInterval);
        isTimerRunning = false;
        startBtn.disabled = false;
        pauseBtn.disabled = true;
        timerStatus.textContent = "Take a breath and continue.";
        document.title = 'Focus Flow - Student Planner';
    }

    function resetTimer() {
        clearInterval(timerInterval);
        isTimerRunning = false;
        timeLeft = POMODORO_TIME;
        startBtn.disabled = false;
        pauseBtn.disabled = true;
        timerStatus.textContent = "Ready to focus?";
        updateTimerDisplay();
    }

    // Timer Event Listeners
    startBtn.addEventListener('click', startTimer);
    pauseBtn.addEventListener('click', pauseTimer);
    resetBtn.addEventListener('click', resetTimer);


    // ---- Task Management Functions ----
    
    function saveTasks() {
        localStorage.setItem('student-planner-tasks', JSON.stringify(tasks));
        updateProgress();
    }

    function addTask(e) {
        e.preventDefault();
        
        const subject = taskSubjectInput.value.trim();
        const deadline = taskDeadlineInput.value;
        
        if (!subject || !deadline) return;

        const newTask = {
            id: Date.now().toString(),
            subject: subject,
            deadline: deadline,
            completed: false,
            createdAt: new Date().toISOString()
        };

        tasks.push(newTask);
        saveTasks();
        renderTasks();
        
        // Clear form
        taskSubjectInput.value = '';
        taskDeadlineInput.value = '';
        taskSubjectInput.focus();
    }

    function openEditModal(id) {
        const task = tasks.find(t => t.id === id);
        if (!task) return;

        editTaskIdInput.value = task.id;
        editTaskSubjectInput.value = task.subject;
        editTaskDeadlineInput.value = task.deadline;
        
        editModal.classList.remove('hidden');
        editTaskSubjectInput.focus();
    }

    function closeEditModal() {
        editModal.classList.add('hidden');
        editTaskIdInput.value = '';
        editTaskSubjectInput.value = '';
        editTaskDeadlineInput.value = '';
    }

    function saveTaskEdit(e) {
        e.preventDefault();
        
        const id = editTaskIdInput.value;
        const newSubject = editTaskSubjectInput.value.trim();
        const newDeadline = editTaskDeadlineInput.value;

        if (!newSubject || !newDeadline) return;

        const taskIndex = tasks.findIndex(t => t.id === id);
        if (taskIndex > -1) {
            tasks[taskIndex].subject = newSubject;
            tasks[taskIndex].deadline = newDeadline;
            saveTasks();
            renderTasks();
            closeEditModal();
        }
    }

    function toggleTaskStatus(id) {
        const task = tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            saveTasks();
            renderTasks();
        }
    }

    function deleteTask(id) {
        tasks = tasks.filter(t => t.id !== id);
        saveTasks();
        renderTasks();
    }

    function formatDate(dateString) {
        const options = { month: 'short', day: 'numeric', year: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    }

    function getFilteredTasks() {
        switch (currentFilter) {
            case 'active':
                return tasks.filter(t => !t.completed);
            case 'completed':
                return tasks.filter(t => t.completed);
            default:
                return tasks;
        }
    }

    function renderTasks() {
        taskList.innerHTML = '';
        const filteredTasks = getFilteredTasks();

        if (tasks.length === 0) {
            emptyState.style.display = 'block';
            emptyState.querySelector('p').textContent = 'No tasks yet. Add one above to get started!';
        } else if (filteredTasks.length === 0) {
            emptyState.style.display = 'block';
            emptyState.querySelector('p').textContent = `No ${currentFilter} tasks found.`;
        } else {
            emptyState.style.display = 'none';
            
            // Sort tasks: incomplete first, then sort by closer deadline
            filteredTasks.sort((a, b) => {
                if (a.completed === b.completed) {
                    return new Date(a.deadline) - new Date(b.deadline);
                }
                return a.completed ? 1 : -1;
            });

            const now = new Date();
            const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

            filteredTasks.forEach(task => {
                const isOverdue = !task.completed && (task.deadline < todayStr);
                const li = document.createElement('li');
                li.className = `task-item ${task.completed ? 'completed' : ''} ${isOverdue ? 'overdue' : ''}`;
                li.dataset.id = task.id;

                li.innerHTML = `
                    <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
                    <div class="task-content">
                        <div class="task-subject">${escapeHTML(task.subject)}</div>
                        <div class="task-deadline">📅 Due: ${formatDate(task.deadline)}${isOverdue ? ' <span class="overdue-label">Overdue</span>' : ''}</div>
                    </div>
                    <div class="task-actions">
                        <button class="task-action-btn task-edit" aria-label="Edit task">✏️</button>
                        <button class="task-action-btn task-delete" aria-label="Delete task">🗑️</button>
                    </div>
                `;

                // Add event listeners to newly created elements
                const checkbox = li.querySelector('.task-checkbox');
                checkbox.addEventListener('change', () => toggleTaskStatus(task.id));

                const editBtn = li.querySelector('.task-edit');
                editBtn.addEventListener('click', () => openEditModal(task.id));

                const deleteBtn = li.querySelector('.task-delete');
                deleteBtn.addEventListener('click', () => deleteTask(task.id));

                taskList.appendChild(li);
            });
        }
    }

    // Task Event Listeners
    taskForm.addEventListener('submit', addTask);
    editTaskForm.addEventListener('submit', saveTaskEdit);
    cancelEditBtn.addEventListener('click', closeEditModal);

    // Close modal if clicked outside of modal content
    editModal.addEventListener('click', (e) => {
        if (e.target === editModal) {
            closeEditModal();
        }
    });

    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Remove active class from all
            filterBtns.forEach(b => b.classList.remove('active'));
            // Add to clicked
            e.target.classList.add('active');
            
            currentFilter = e.target.dataset.filter;
            renderTasks();
        });
    });

    // ---- Progress Functions ----
    function updateProgress() {
        if (tasks.length === 0) {
            progressBar.style.width = '0%';
            progressText.textContent = '0%';
            taskCounter.textContent = '0 of 0 tasks completed';
            return;
        }

        const completedTasks = tasks.filter(t => t.completed).length;
        const totalTasks = tasks.length;
        const percentage = Math.round((completedTasks / totalTasks) * 100);

        progressBar.style.width = `${percentage}%`;
        progressText.textContent = `${percentage}%`;
        taskCounter.textContent = `${completedTasks} of ${totalTasks} tasks completed`;
        
        // Optional: Change color based on completion
        if (percentage === 100) {
            progressBar.style.backgroundColor = 'var(--success)';
            progressText.style.color = 'var(--success)';
        } else {
            progressBar.style.backgroundColor = 'var(--primary)';
            progressText.style.color = 'var(--primary)';
        }
    }

    // Utility function to prevent XSS
    function escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
});
