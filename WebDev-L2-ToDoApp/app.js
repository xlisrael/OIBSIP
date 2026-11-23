(function () {
  "use strict";

  const STORAGE_KEY = "daily-tasks.tasks.v1";
  const MAX_TEXT_LENGTH = 140;

  /* ------------------------------------------------------------------ *
   * Store — persistence layer (localStorage with an in-memory fallback)
   * ------------------------------------------------------------------ */

  const Store = {
    available: (function () {
      try {
        const probe = "__storage_probe__";
        window.localStorage.setItem(probe, probe);
        window.localStorage.removeItem(probe);
        return true;
      } catch (error) {
        return false;
      }
    })(),

    load() {
      if (!Store.available) return [];
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];

        return parsed
          .filter((item) => item && typeof item === "object")
          .map((item) => {
            const createdAt = Number.isFinite(Number(item.createdAt))
              ? Number(item.createdAt)
              : Date.now();
            const completed = item.completed === true;
            const completedAt =
              completed && Number.isFinite(Number(item.completedAt))
                ? Number(item.completedAt)
                : completed
                  ? createdAt
                  : null;

            return {
              id: String(item.id || createId()),
              text: String(item.text || "").trim().slice(0, MAX_TEXT_LENGTH),
              completed,
              createdAt,
              completedAt,
            };
          })
          .filter((task) => task.text.length > 0);
      } catch (error) {
        return [];
      }
    },

    save(tasks) {
      if (!Store.available) return;
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
      } catch (error) {
        /* Quota or security errors: keep working in memory. */
      }
    },
  };

  /* ------------------------------------------------------------------ *
   * State
   * ------------------------------------------------------------------ */

  let tasks = Store.load();
  let editingId = null;

  const els = {
    form: document.getElementById("task-form"),
    input: document.getElementById("task-input"),
    pendingCount: document.getElementById("pending-count"),
    completedCount: document.getElementById("completed-count"),
    pendingList: document.getElementById("pending-list"),
    completedList: document.getElementById("completed-list"),
    board: document.querySelector(".board"),
    clearCompleted: document.getElementById("clear-completed"),
    liveRegion: document.getElementById("live-region"),
    today: document.getElementById("today"),
    storageNote: document.getElementById("storage-note"),
  };

  /* ------------------------------------------------------------------ *
   * Helpers
   * ------------------------------------------------------------------ */

  function createId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }

  const dateFormatter = new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

  function formatDate(timestamp) {
    return dateFormatter.format(new Date(timestamp));
  }

  function fullDate(timestamp) {
    return new Date(timestamp).toLocaleString();
  }

  function announce(message) {
    els.liveRegion.textContent = "";
    window.requestAnimationFrame(() => {
      els.liveRegion.textContent = message;
    });
  }

  function focusTaskAction(id, action) {
    const item = Array.from(document.querySelectorAll(".task-item")).find(
      (node) => node.dataset.id === id
    );
    const button = item && item.querySelector(`[data-action="${action}"]`);
    if (button) button.focus();
  }

  function findTask(id) {
    return tasks.find((task) => task.id === id);
  }

  /* ------------------------------------------------------------------ *
   * Controller — all state mutations go through here
   * ------------------------------------------------------------------ */

  function addTask(text) {
    const clean = text.trim().slice(0, MAX_TEXT_LENGTH);
    if (!clean) return;

    tasks.unshift({
      id: createId(),
      text: clean,
      completed: false,
      createdAt: Date.now(),
      completedAt: null,
    });

    Store.save(tasks);
    render();
    announce(`Added task: ${clean}`);
  }

  function toggleTask(id) {
    const task = findTask(id);
    if (!task) return;

    task.completed = !task.completed;
    task.completedAt = task.completed ? Date.now() : null;

    Store.save(tasks);
    render();
    if (task.completed) {
      focusTaskAction(id, "toggle");
    }
    announce(
      `${task.text} marked ${task.completed ? "complete" : "pending"}`
    );
  }

  function updateTask(id, text) {
    const task = findTask(id);
    if (!task) return;

    const clean = text.trim().slice(0, MAX_TEXT_LENGTH);
    if (!clean) {
      const input = document.querySelector(".edit-input");
      if (input) {
        input.focus();
        input.select();
      }
      return;
    }

    task.text = clean;
    editingId = null;

    Store.save(tasks);
    render();
    focusTaskAction(id, "edit");
    announce(`Task updated to: ${clean}`);
  }

  function deleteTask(id) {
    const task = findTask(id);
    if (!task) return;

    tasks = tasks.filter((item) => item.id !== id);
    if (editingId === id) editingId = null;

    Store.save(tasks);
    render();
    announce(`Deleted task: ${task.text}`);
  }

  function clearCompleted() {
    const count = tasks.filter((task) => task.completed).length;
    if (count === 0) return;

    tasks = tasks.filter((task) => !task.completed);
    if (editingId && !findTask(editingId)) editingId = null;

    Store.save(tasks);
    render();
    announce(`Cleared ${count} completed ${count === 1 ? "task" : "tasks"}`);
  }

  function startEdit(id) {
    editingId = id;
    render();
    const input = document.querySelector(".edit-input");
    if (input) {
      input.focus();
      input.select();
    }
  }

  function cancelEdit() {
    const id = editingId;
    editingId = null;
    render();
    if (id) focusTaskAction(id, "edit");
  }

  /* ------------------------------------------------------------------ *
   * View — builds DOM from state using textContent (no HTML injection)
   * ------------------------------------------------------------------ */

  function iconButton(action, label, path, extraClass) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "icon-button" + (extraClass ? ` ${extraClass}` : "");
    button.dataset.action = action;
    button.setAttribute("aria-label", label);
    button.title = label;
    button.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ' +
      "aria-hidden=\"true\">" +
      path +
      "</svg>";
    return button;
  }

  const PENCIL_ICON =
    '<path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />';
  const TRASH_ICON =
    '<polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />';

  function createEditForm(task) {
    const form = document.createElement("form");
    form.className = "edit-form";
    form.noValidate = true;

    const input = document.createElement("input");
    input.type = "text";
    input.className = "edit-input";
    input.value = task.text;
    input.maxLength = MAX_TEXT_LENGTH;
    input.setAttribute("aria-label", "Edit task text");
    form.appendChild(input);

    const actions = document.createElement("div");
    actions.className = "edit-actions";

    const save = document.createElement("button");
    save.type = "submit";
    save.className = "btn btn-small btn-save";
    save.textContent = "Save";

    const cancel = document.createElement("button");
    cancel.type = "button";
    cancel.className = "btn btn-small btn-cancel";
    cancel.dataset.action = "cancel";
    cancel.textContent = "Cancel";

    actions.append(save, cancel);
    form.appendChild(actions);
    return form;
  }

  function createTaskItem(task) {
    const li = document.createElement("li");
    li.className = "task-item" + (task.completed ? " is-completed" : "");
    li.dataset.id = task.id;

    if (editingId === task.id) {
      li.appendChild(createEditForm(task));
      return li;
    }

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.completed;
    checkbox.dataset.action = "toggle";
    checkbox.setAttribute(
      "aria-label",
      `${task.completed ? "Mark as pending" : "Mark as complete"}: ${task.text}`
    );
    li.appendChild(checkbox);

    const body = document.createElement("div");
    body.className = "task-body";

    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = task.text;
    body.appendChild(text);

    const meta = document.createElement("div");
    meta.className = "task-meta";

    const added = document.createElement("span");
    added.textContent = `Added ${formatDate(task.createdAt)}`;
    added.title = fullDate(task.createdAt);
    meta.appendChild(added);

    if (task.completed && task.completedAt !== null) {
      const completed = document.createElement("span");
      completed.className = "completed-meta";
      completed.textContent = `Completed ${formatDate(task.completedAt)}`;
      completed.title = fullDate(task.completedAt);
      meta.appendChild(completed);
    }

    body.appendChild(meta);
    li.appendChild(body);

    const actions = document.createElement("div");
    actions.className = "task-actions";
    actions.appendChild(
      iconButton(
        "edit",
        `Edit task: ${task.text}`,
        PENCIL_ICON
      )
    );
    actions.appendChild(
      iconButton(
        "delete",
        `Delete task: ${task.text}`,
        TRASH_ICON,
        "danger"
      )
    );
    li.appendChild(actions);

    return li;
  }

  function createEmptyState(kind) {
    const li = document.createElement("li");
    li.className = "empty-state";

    const icon = document.createElement("span");
    icon.className = "empty-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = kind === "pending" ? "🌱" : "🎉";

    const title = document.createElement("span");
    title.className = "empty-title";
    title.textContent =
      kind === "pending"
        ? "Nothing pending — nice work!"
        : "No completed tasks yet";

    const subtitle = document.createElement("span");
    subtitle.className = "empty-subtitle";
    subtitle.textContent =
      kind === "pending"
        ? "Add a task above to get started."
        : "Finish a task and it will show up here.";

    li.append(icon, title, subtitle);
    return li;
  }

  function renderList(items, listElement, kind) {
    const fragment = document.createDocumentFragment();

    if (items.length === 0) {
      fragment.appendChild(createEmptyState(kind));
    } else {
      items.forEach((task) => fragment.appendChild(createTaskItem(task)));
    }

    listElement.replaceChildren(fragment);
  }

  function render() {
    const pending = tasks
      .filter((task) => !task.completed)
      .sort((a, b) => b.createdAt - a.createdAt);
    const completed = tasks
      .filter((task) => task.completed)
      .sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0));

    els.pendingCount.textContent = `${pending.length} pending`;
    els.completedCount.textContent = `${completed.length} completed`;
    els.clearCompleted.disabled = completed.length === 0;

    renderList(pending, els.pendingList, "pending");
    renderList(completed, els.completedList, "completed");
  }

  /* ------------------------------------------------------------------ *
   * Events
   * ------------------------------------------------------------------ */

  els.form.addEventListener("submit", (event) => {
    event.preventDefault();
    addTask(els.input.value);
    els.form.reset();
    els.input.focus();
  });

  els.board.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-action]");
    if (!trigger || !els.board.contains(trigger)) return;

    const item = trigger.closest(".task-item");
    if (!item) return;
    const id = item.dataset.id;

    switch (trigger.dataset.action) {
      case "toggle":
        toggleTask(id);
        break;
      case "edit":
        startEdit(id);
        break;
      case "delete":
        deleteTask(id);
        break;
      case "cancel":
        cancelEdit();
        break;
    }
  });

  els.board.addEventListener("submit", (event) => {
    if (!event.target.matches(".edit-form")) return;
    event.preventDefault();
    const item = event.target.closest(".task-item");
    if (!item) return;
    updateTask(item.dataset.id, event.target.querySelector(".edit-input").value);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && editingId) {
      event.preventDefault();
      cancelEdit();
    }
  });

  els.clearCompleted.addEventListener("click", clearCompleted);

  /* ------------------------------------------------------------------ *
   * Init
   * ------------------------------------------------------------------ */

  els.today.textContent = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date());

  if (!Store.available && els.storageNote) {
    els.storageNote.textContent =
      "Browser storage is unavailable — tasks will not persist after a refresh.";
  }

  render();
})();
