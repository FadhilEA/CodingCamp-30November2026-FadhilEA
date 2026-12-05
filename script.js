
document.addEventListener("DOMContentLoaded", () => {

    // LOCAL STORAGE
    const getData = (key, fallback) => {
        try {
            const value = JSON.parse(localStorage.getItem(key));
            return value ?? fallback;
        } catch {
            return fallback;
        }
    };

    const saveData = (key, value) => {
        localStorage.setItem(key, JSON.stringify(value));
    };

    // GREETING AND CLOCK
    const clock = document.getElementById("clock");
    const greeting = document.getElementById("greeting");
    const todayDate = document.getElementById("todayDate");
    const clockDate = document.getElementById("clockDate");

    let username = localStorage.getItem("username") || "Friend";

    document.getElementById("displayName").textContent = username;
    document.getElementById("nameInput").value =
        username === "Friend" ? "" : username;

    function updateClock() {
        const now = new Date();
        const hour = now.getHours();

        let message = "Good evening";

        if (hour < 12) message = "Good morning";
        else if (hour < 18) message = "Good afternoon";

        greeting.textContent = message + "!";

        clock.textContent = now.toLocaleTimeString(
            "en-US",
            { hour12: true }
        );

        todayDate.textContent = now.toLocaleDateString(
            "en-US",
            { weekday: "short", month: "short", day: "numeric" }
        );

        clockDate.textContent = now.toLocaleDateString(
            "en-US",
            { weekday: "long", year: "numeric",
              month: "long", day: "numeric" }
        );
    }

    updateClock();
    setInterval(updateClock, 1000);

    // CUSTOM NAME
    document.getElementById("saveName").addEventListener("click", () => {
        const name = document.getElementById("nameInput")
            .value.trim();

        if (!name) return;

        username = name;
        localStorage.setItem("username", username);
        document.getElementById("displayName").textContent = username;
    });

    // LIGHT / DARK MODE
    const themeToggle = document.getElementById("themeToggle");

    function applyTheme(dark) {
        document.body.classList.toggle("dark", dark);
        themeToggle.textContent = dark ? "☀️" : "🌙";
        localStorage.setItem("darkMode", dark);
    }

    applyTheme(localStorage.getItem("darkMode") === "true");

    themeToggle.addEventListener("click", () => {
        applyTheme(!document.body.classList.contains("dark"));
    });

    // TASK MANAGEMENT
    let tasks = getData("tasks", []);
    let currentFilter = "all";

    const taskForm = document.getElementById("taskForm");
    const taskInput = document.getElementById("taskInput");
    const taskList = document.getElementById("taskList");
    const taskMessage = document.getElementById("taskMessage");

    function updateStats() {
        document.getElementById("totalTasks").textContent =
            tasks.length;

        document.getElementById("completedTasks").textContent =
            tasks.filter(task => task.done).length;

        document.getElementById("pendingTasks").textContent =
            tasks.filter(task => !task.done).length;
    }

    function renderTasks() {
        taskList.innerHTML = "";

        const filtered = tasks.filter(task => {
            if (currentFilter === "pending") return !task.done;
            if (currentFilter === "completed") return task.done;
            return true;
        });

        if (filtered.length === 0) {
            taskList.innerHTML =
                '<li class="empty-state">No tasks here. Enjoy your day! ✨</li>';
        }

        filtered.forEach(task => {
            const li = document.createElement("li");
            li.className = "task-item" + (task.done ? " done" : "");

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.checked = task.done;
            checkbox.setAttribute("aria-label", "Complete task");

            checkbox.addEventListener("change", () => {
                task.done = checkbox.checked;
                saveData("tasks", tasks);
                renderTasks();
            });

            const text = document.createElement("span");
            text.className = "task-text";
            text.textContent = task.text;

            const editButton = document.createElement("button");
            editButton.textContent = "✏️";
            editButton.title = "Edit task";

            editButton.addEventListener("click", () => {
                const updated = prompt("Edit your task:", task.text);

                if (updated === null) return;

                const value = updated.trim();

                if (!value) {
                    alert("Task cannot be empty.");
                    return;
                }

                const duplicate = tasks.some(item =>
                    item.id !== task.id &&
                    item.text.toLowerCase() === value.toLowerCase()
                );

                if (duplicate) {
                    alert("This task already exists!");
                    return;
                }

                task.text = value;
                saveData("tasks", tasks);
                renderTasks();
            });

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "🗑️";
            deleteButton.title = "Delete task";

            deleteButton.addEventListener("click", () => {
                tasks = tasks.filter(item => item.id !== task.id);
                saveData("tasks", tasks);
                renderTasks();
            });

            li.append(checkbox, text, editButton, deleteButton);
            taskList.appendChild(li);
        });

        updateStats();
    }

    taskForm.addEventListener("submit", event => {
        event.preventDefault();

        const value = taskInput.value.trim();

        if (!value) return;

        const duplicate = tasks.some(task =>
            task.text.toLowerCase() === value.toLowerCase()
        );

        if (duplicate) {
            taskMessage.textContent = "⚠️ Task already exists!";
            return;
        }

        tasks.push({
            id: Date.now() + Math.random(),
            text: value,
            done: false
        });

        saveData("tasks", tasks);

        taskInput.value = "";
        taskMessage.textContent = "";
        renderTasks();
    });

    document.querySelectorAll(".filter").forEach(button => {
        button.addEventListener("click", () => {
            document.querySelector(".filter.active")
                ?.classList.remove("active");

            button.classList.add("active");
            currentFilter = button.dataset.filter;

            renderTasks();
        });
    });

    renderTasks();

    // FOCUS TIMER - 25 MINUTES
    const timerDisplay = document.getElementById("timerDisplay");
    const timerStatus = document.getElementById("timerStatus");

    const FOCUS_TIME = 25 * 60;
    let remainingTime = FOCUS_TIME;
    let timerInterval = null;

    function updateTimer() {
        const minutes = Math.floor(remainingTime / 60);
        const seconds = remainingTime % 60;

        timerDisplay.textContent =
            String(minutes).padStart(2, "0") + ":" +
            String(seconds).padStart(2, "0");
    }

    document.getElementById("startTimer").addEventListener("click", () => {
        if (timerInterval !== null || remainingTime <= 0) return;

        timerStatus.textContent = "🔥 Stay focused!";

        timerInterval = setInterval(() => {
            remainingTime--;
            updateTimer();

            if (remainingTime <= 0) {
                clearInterval(timerInterval);
                timerInterval = null;

                timerStatus.textContent = "🎉 Focus session completed!";
                alert("Congratulations! You completed 25 minutes.");
            }
        }, 1000);
    });

    document.getElementById("stopTimer").addEventListener("click", () => {
        clearInterval(timerInterval);
        timerInterval = null;
        timerStatus.textContent = "Timer paused.";
    });

    document.getElementById("resetTimer").addEventListener("click", () => {
        clearInterval(timerInterval);
        timerInterval = null;
        remainingTime = FOCUS_TIME;

        updateTimer();
        timerStatus.textContent = "Ready to focus?";
    });

    updateTimer();

    // QUICK LINKS
    let links = getData("quickLinks", [
        { name: "Google", url: "https://google.com" },
        { name: "YouTube", url: "https://youtube.com" },
        { name: "GitHub", url: "https://github.com" }
    ]);

    const linkForm = document.getElementById("linkForm");
    const quickLinks = document.getElementById("quickLinks");

    function renderLinks() {
        quickLinks.innerHTML = "";

        links.forEach((link, index) => {
            const wrapper = document.createElement("div");
            wrapper.className = "quick-link";

            const anchor = document.createElement("a");
            anchor.href = link.url;
            anchor.target = "_blank";
            anchor.rel = "noopener noreferrer";
            anchor.textContent = "🌐 " + link.name;

            const remove = document.createElement("button");
            remove.textContent = "✕";
            remove.title = "Remove link";

            remove.addEventListener("click", () => {
                links.splice(index, 1);
                saveData("quickLinks", links);
                renderLinks();
            });

            wrapper.append(anchor, remove);
            quickLinks.appendChild(wrapper);
        });
    }

    linkForm.addEventListener("submit", event => {
        event.preventDefault();

        const name = document.getElementById("linkName")
            .value.trim();

        const url = document.getElementById("linkURL")
            .value.trim();

        try {
            const parsedURL = new URL(url);

            if (!["http:", "https:"].includes(parsedURL.protocol)) {
                throw new Error("Invalid protocol");
            }

            links.push({
                name,
                url: parsedURL.href
            });

            saveData("quickLinks", links);
            renderLinks();
            linkForm.reset();

        } catch {
            alert("Please enter a valid HTTP or HTTPS website URL.");
        }
    });

    renderLinks();

});
