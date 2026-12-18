(() => {
  const STORAGE_KEY = "devpulse_kanban_tasks_v1";
  const THEME_KEY = "devpulse_theme_v1";
  const COLUMNS = ["backlog", "in-progress", "review", "done"];

  const SAMPLE_TASKS = [
    {
      id: "t-101",
      title: "Design responsive hero & dashboard layout",
      desc: "Finalize CSS Grid breakpoints and accessible color contrast tokens.",
      status: "done",
      priority: "medium",
      tag: "Design",
      due: "2026-12-20"
    },
    {
      id: "t-102",
      title: "Implement JWT refresh token interceptor",
      desc: "Handle 401 responses gracefully and queue concurrent API retries.",
      status: "in-progress",
      priority: "high",
      tag: "Backend",
      due: "2026-12-22"
    },
    {
      id: "t-103",
      title: "Fix mobile drawer overflow on iOS Safari",
      desc: "Address 100vh viewport issue using dynamic dvh units.",
      status: "review",
      priority: "high",
      tag: "Bug",
      due: "2026-12-21"
    },
    {
      id: "t-104",
      title: "Write API integration guide in README",
      desc: "Document authentication headers, rate limits, and curl examples.",
      status: "backlog",
      priority: "low",
      tag: "Docs",
      due: "2026-12-26"
    },
    {
      id: "t-105",
      title: "Add keyboard shortcuts for card navigation",
      desc: "Support quick modal open and column transitions.",
      status: "backlog",
      priority: "medium",
      tag: "Frontend",
      due: "2026-12-24"
    }
  ];

  let tasks = loadTasks();
  let draggedTaskId = null;

  const els = {
    lists: Object.fromEntries(COLUMNS.map((c) => [c, document.getElementById(`list-${c}`)])),
    counts: Object.fromEntries(
      COLUMNS.map((c) => [c, document.querySelector(`[data-count="${c}"]`)])
    ),
    searchInput: document.getElementById("searchInput"),
    priorityFilter: document.getElementById("priorityFilter"),
    tagFilter: document.getElementById("tagFilter"),
    progressPercent: document.getElementById("progressPercent"),
    progressFill: document.getElementById("progressFill"),
    themeToggle: document.getElementById("themeToggle"),
    newTaskBtn: document.getElementById("newTaskBtn"),
    resetSampleBtn: document.getElementById("resetSampleBtn"),
    exportBtn: document.getElementById("exportBtn"),
    importInput: document.getElementById("importInput"),
    modal: document.getElementById("taskModal"),
    form: document.getElementById("taskForm"),
    modalTitle: document.getElementById("modalTitle"),
    taskId: document.getElementById("taskId"),
    taskTitle: document.getElementById("taskTitle"),
    taskDesc: document.getElementById("taskDesc"),
    taskStatus: document.getElementById("taskStatus"),
    taskPriority: document.getElementById("taskPriority"),
    taskTag: document.getElementById("taskTag"),
    taskDue: document.getElementById("taskDue"),
    deleteTaskBtn: document.getElementById("deleteTaskBtn"),
    closeModalBtn: document.getElementById("closeModalBtn"),
    cancelModalBtn: document.getElementById("cancelModalBtn")
  };

  function loadTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(SAMPLE_TASKS);
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : structuredClone(SAMPLE_TASKS);
    } catch {
      return structuredClone(SAMPLE_TASKS);
    }
  }

  function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    els.themeToggle.textContent = theme === "dark" ? "Light" : "Dark";
    localStorage.setItem(THEME_KEY, theme);
  }

  function getFilteredTasks() {
    const query = els.searchInput.value.trim().toLowerCase();
    const priority = els.priorityFilter.value;
    const tag = els.tagFilter.value;

    return tasks.filter((t) => {
      const matchesQuery =
        !query ||
        t.title.toLowerCase().includes(query) ||
        (t.desc || "").toLowerCase().includes(query);
      const matchesPriority = priority === "all" || t.priority === priority;
      const matchesTag = tag === "all" || t.tag === tag;
      return matchesQuery && matchesPriority && matchesTag;
    });
  }

  function updateProgress() {
    const total = tasks.length;
    const done = tasks.filter((t) => t.status === "done").length;
    const pct = total === 0 ? 0 : Math.round((done / total) * 100);
    els.progressPercent.textContent = `${pct}%`;
    els.progressFill.style.width = `${pct}%`;
  }

  function moveTask(id, nextStatus) {
    const item = tasks.find((t) => t.id === id);
    if (!item || !COLUMNS.includes(nextStatus)) return;
    item.status = nextStatus;
    saveTasks();
    render();
  }

  function createCardElement(task) {
    const card = document.createElement("article");
    card.className = "card";
    card.draggable = true;
    card.dataset.id = task.id;

    const top = document.createElement("div");
    top.className = "card-top";

    const priorityPill = document.createElement("span");
    priorityPill.className = `pill priority-${task.priority}`;
    priorityPill.textContent = task.priority;

    const tagPill = document.createElement("span");
    tagPill.className = "tag-pill";
    tagPill.textContent = task.tag;

    top.append(priorityPill, tagPill);

    const title = document.createElement("h3");
    title.className = "card-title";
    title.textContent = task.title;

    const desc = document.createElement("p");
    desc.className = "card-desc";
    desc.textContent = task.desc || "No description provided.";

    const footer = document.createElement("div");
    footer.className = "card-footer";

    const due = document.createElement("span");
    due.textContent = task.due ? `Due ${task.due}` : "No due date";

    const actions = document.createElement("div");
    actions.className = "card-actions";

    const colIndex = COLUMNS.indexOf(task.status);
    if (colIndex > 0) {
      const prevBtn = document.createElement("button");
      prevBtn.type = "button";
      prevBtn.className = "mini-btn";
      prevBtn.title = "Move left";
      prevBtn.textContent = "<";
      prevBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        moveTask(task.id, COLUMNS[colIndex - 1]);
      });
      actions.appendChild(prevBtn);
    }

    if (colIndex < COLUMNS.length - 1) {
      const nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.className = "mini-btn";
      nextBtn.title = "Move right";
      nextBtn.textContent = ">";
      nextBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        moveTask(task.id, COLUMNS[colIndex + 1]);
      });
      actions.appendChild(nextBtn);
    }

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "mini-btn";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      openModal(task);
    });
    actions.appendChild(editBtn);

    footer.append(due, actions);
    card.append(top, title, desc, footer);

    card.addEventListener("dragstart", () => {
      draggedTaskId = task.id;
      card.classList.add("dragging");
    });

    card.addEventListener("dragend", () => {
      draggedTaskId = null;
      card.classList.remove("dragging");
      Object.values(els.lists).forEach((list) => list.classList.remove("drag-over"));
    });

    return card;
  }

  function render() {
    const filtered = getFilteredTasks();

    COLUMNS.forEach((status) => {
      const listEl = els.lists[status];
      listEl.innerHTML = "";
      const colTasks = filtered.filter((t) => t.status === status);
      els.counts[status].textContent = String(colTasks.length);

      if (colTasks.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.textContent = "Drop a task here or click +";
        listEl.appendChild(empty);
      } else {
        colTasks.forEach((task) => listEl.appendChild(createCardElement(task)));
      }
    });

    updateProgress();
  }

  function openModal(task = null, defaultStatus = "backlog") {
    if (task) {
      els.modalTitle.textContent = "Edit Task";
      els.taskId.value = task.id;
      els.taskTitle.value = task.title;
      els.taskDesc.value = task.desc || "";
      els.taskStatus.value = task.status;
      els.taskPriority.value = task.priority;
      els.taskTag.value = task.tag;
      els.taskDue.value = task.due || "";
      els.deleteTaskBtn.hidden = false;
    } else {
      els.modalTitle.textContent = "Create Task";
      els.form.reset();
      els.taskId.value = "";
      els.taskStatus.value = defaultStatus;
      els.taskPriority.value = "medium";
      els.deleteTaskBtn.hidden = true;
    }
    els.modal.showModal();
  }

  function bindEvents() {
    Object.values(els.lists).forEach((listEl) => {
      listEl.addEventListener("dragover", (e) => {
        e.preventDefault();
        listEl.classList.add("drag-over");
      });
      listEl.addEventListener("dragleave", () => {
        listEl.classList.remove("drag-over");
      });
      listEl.addEventListener("drop", (e) => {
        e.preventDefault();
        listEl.classList.remove("drag-over");
        if (draggedTaskId) {
          moveTask(draggedTaskId, listEl.dataset.status);
        }
      });
    });

    els.searchInput.addEventListener("input", render);
    els.priorityFilter.addEventListener("change", render);
    els.tagFilter.addEventListener("change", render);

    els.themeToggle.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") || "dark";
      applyTheme(current === "dark" ? "light" : "dark");
    });

    els.newTaskBtn.addEventListener("click", () => openModal(null, "backlog"));
    document.querySelectorAll(".add-col-btn").forEach((btn) => {
      btn.addEventListener("click", () => openModal(null, btn.dataset.addStatus));
    });

    els.closeModalBtn.addEventListener("click", () => els.modal.close());
    els.cancelModalBtn.addEventListener("click", () => els.modal.close());

    els.form.addEventListener("submit", (e) => {
      e.preventDefault();
      const id = els.taskId.value;
      const payload = {
        id: id || `t-${Date.now()}`,
        title: els.taskTitle.value.trim(),
        desc: els.taskDesc.value.trim(),
        status: els.taskStatus.value,
        priority: els.taskPriority.value,
        tag: els.taskTag.value,
        due: els.taskDue.value
      };
      if (!payload.title) return;

      if (id) {
        const idx = tasks.findIndex((t) => t.id === id);
        if (idx !== -1) tasks[idx] = payload;
      } else {
        tasks.unshift(payload);
      }

      saveTasks();
      els.modal.close();
      render();
    });

    els.deleteTaskBtn.addEventListener("click", () => {
      const id = els.taskId.value;
      if (!id) return;
      tasks = tasks.filter((t) => t.id !== id);
      saveTasks();
      els.modal.close();
      render();
    });

    els.resetSampleBtn.addEventListener("click", () => {
      tasks = structuredClone(SAMPLE_TASKS);
      saveTasks();
      render();
    });

    els.exportBtn.addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(tasks, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "devpulse-board.json";
      a.click();
      URL.revokeObjectURL(url);
    });

    els.importInput.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (Array.isArray(parsed)) {
            tasks = parsed.filter((t) => t && t.title && COLUMNS.includes(t.status));
            saveTasks();
            render();
          }
        } catch {
          alert("Invalid JSON file.");
        }
      };
      reader.readAsText(file);
      e.target.value = "";
    });
  }

  applyTheme(localStorage.getItem(THEME_KEY) || "dark");
  bindEvents();
  render();
})();
