
const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");
const sortInput = document.getElementById("sortInput");

const filterButtons = document.querySelectorAll(".filter-btn");
const priorityInput = document.getElementById("priorityInput");
const dueDateInput = document.getElementById("dueDateInput");
const categoryInput = document.getElementById("categoryInput");

const totalTasks = document.getElementById("totalTasks");
const pendingTasks = document.getElementById("pendingTasks");
const completedTasks = document.getElementById("completedTasks");

const themeToggle = document.getElementById("themeToggle");
const emptyMessage = document.getElementById("emptyMessage");

const completeAllBtn = document.getElementById("completeAllBtn");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");

const editModal = document.getElementById("editModal");
const editTaskInput = document.getElementById("editTaskInput");
const editPriorityInput = document.getElementById("editPriorityInput");
const editDueDateInput = document.getElementById("editDueDateInput");
const editCategoryInput = document.getElementById("editCategoryInput");
const saveEditBtn = document.getElementById("saveEditBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";
let editingTaskId = null;

// Theme
function applyTheme() {
    const savedTheme = localStorage.getItem("theme") || "light";

    document.body.classList.toggle("dark-mode", savedTheme === "dark");

    themeToggle.textContent =
        savedTheme === "dark" ? "☀ Light Mode" : "☾ Dark Mode";
}

themeToggle.addEventListener("click", function () {
    const isDark = document.body.classList.toggle("dark-mode");
    localStorage.setItem("theme", isDark ? "dark" : "light");
    applyTheme();
});

// Save tasks
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Dashboard
function updateDashboard() {
    const completed = tasks.filter(task => task.completed).length;
    const pending = tasks.length - completed;

    totalTasks.textContent = tasks.length;
    pendingTasks.textContent = pending;
    completedTasks.textContent = completed;
}

// Sorting
function sortTasks(taskArray) {
    const sortedTasks = [...taskArray];
    const sortValue = sortInput.value;

    if (sortValue === "newest") {
        sortedTasks.sort((a, b) => b.id - a.id);
    } else if (sortValue === "oldest") {
        sortedTasks.sort((a, b) => a.id - b.id);
    } else if (sortValue === "priority") {
        const order = { high: 3, medium: 2, low: 1 };

        sortedTasks.sort((a, b) =>
            (order[b.priority || "medium"] || 2) -
            (order[a.priority || "medium"] || 2)
        );
    } else if (sortValue === "dueDate") {
        sortedTasks.sort((a, b) => {
            if (!a.dueDate) return 1;
            if (!b.dueDate) return -1;
            return a.dueDate.localeCompare(b.dueDate);
        });
    } else if (sortValue === "alphabetical") {
        sortedTasks.sort((a, b) => a.text.localeCompare(b.text));
    }

    return sortedTasks;
}

// Render tasks
function renderTasks() {
    taskList.innerHTML = "";

    const searchText = searchInput.value.toLowerCase();

    const filteredTasks = tasks.filter(function (task) {
        const matchesSearch = task.text.toLowerCase().includes(searchText);

        const matchesFilter =
            currentFilter === "all" ||
            (currentFilter === "completed" && task.completed) ||
            (currentFilter === "pending" && !task.completed);

        return matchesSearch && matchesFilter;
    });

    const sortedTasks = sortTasks(filteredTasks);

    sortedTasks.forEach(function (task) {
        const li = document.createElement("li");

        const span = document.createElement("span");
        span.textContent = task.text;
        span.classList.add("task-text");

        if (task.completed) {
            span.classList.add("completed");
        }

        const priority = document.createElement("span");
        priority.textContent = task.priority || "medium";
        priority.classList.add("priority", task.priority || "medium");

        const category = document.createElement("span");
        category.textContent = task.category || "other";
        category.classList.add("category", task.category || "other");

        const dueDate = document.createElement("span");
        dueDate.classList.add("due-date");

        if (task.dueDate) {
            dueDate.textContent = "Due: " + task.dueDate;

            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const deadline = new Date(task.dueDate + "T00:00:00");

            if (!task.completed && deadline < today) {
                dueDate.textContent = "Overdue: " + task.dueDate;
                dueDate.classList.add("overdue");
            }
        }

        const actions = document.createElement("div");
        actions.classList.add("task-actions");

        const completeBtn = document.createElement("button");
        completeBtn.textContent = task.completed ? "Undo" : "Complete";
        completeBtn.classList.add("complete-btn");

        completeBtn.addEventListener("click", function () {
            task.completed = !task.completed;
            saveTasks();
            renderTasks();
        });

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.classList.add("edit-btn");

        editBtn.addEventListener("click", function () {
            openEditModal(task);
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.classList.add("delete-btn");

        deleteBtn.addEventListener("click", function () {
            if (confirm("Are you sure you want to delete this task?")) {
                tasks = tasks.filter(item => item.id !== task.id);
                saveTasks();
                renderTasks();
            }
        });

        actions.appendChild(completeBtn);
        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);

        li.appendChild(span);
        li.appendChild(priority);
        li.appendChild(category);
        li.appendChild(dueDate);
        li.appendChild(actions);

        taskList.appendChild(li);
    });

    emptyMessage.classList.toggle("show", filteredTasks.length === 0);
    updateDashboard();
}

// Add task
function addTask() {
    const taskText = taskInput.value.trim();

    if (taskText === "") {
        alert("Please enter a task!");
        taskInput.focus();
        return;
    }

    const newTask = {
        id: Date.now(),
        text: taskText,
        completed: false,
        priority: priorityInput.value,
        category: categoryInput.value,
        dueDate: dueDateInput.value
    };

    tasks.push(newTask);

    saveTasks();

    taskInput.value = "";
    dueDateInput.value = "";

    renderTasks();
}

addTaskBtn.addEventListener("click", addTask);

taskInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") addTask();
});

// Edit task
function openEditModal(task) {
    editingTaskId = task.id;

    editTaskInput.value = task.text;
    editPriorityInput.value = task.priority || "medium";
    editDueDateInput.value = task.dueDate || "";
    editCategoryInput.value = task.category || "other";

    editModal.classList.remove("hidden");
    editTaskInput.focus();
}

function saveEditedTask() {
    const newText = editTaskInput.value.trim();

    if (newText === "") {
        alert("Task name cannot be empty!");
        return;
    }

    const task = tasks.find(item => item.id === editingTaskId);

    if (task) {
        task.text = newText;
        task.priority = editPriorityInput.value;
        task.dueDate = editDueDateInput.value;
        task.category = editCategoryInput.value;

        saveTasks();
        closeEditModal();
        renderTasks();
    }
}

function closeEditModal() {
    editModal.classList.add("hidden");
    editingTaskId = null;
}

saveEditBtn.addEventListener("click", saveEditedTask);
cancelEditBtn.addEventListener("click", closeEditModal);

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeEditModal();
});

// Filters
filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        currentFilter = button.dataset.filter;

        filterButtons.forEach(btn => btn.classList.remove("active"));
        button.classList.add("active");

        renderTasks();
    });
});

// Search and sorting
searchInput.addEventListener("input", renderTasks);
sortInput.addEventListener("change", renderTasks);

// Complete all
completeAllBtn.addEventListener("click", function () {
    tasks.forEach(task => {
        task.completed = true;
    });

    saveTasks();
    renderTasks();
});

// Clear completed
clearCompletedBtn.addEventListener("click", function () {
    const completedCount = tasks.filter(task => task.completed).length;

    if (completedCount === 0) {
        alert("There are no completed tasks to clear.");
        return;
    }

    if (confirm("Delete all completed tasks?")) {
        tasks = tasks.filter(task => !task.completed);
        saveTasks();
        renderTasks();
    }
});

// Start application
applyTheme();
renderTasks();
