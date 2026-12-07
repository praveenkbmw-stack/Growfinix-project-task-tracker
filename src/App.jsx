import { useEffect, useMemo, useState } from "react";

const TASKS_KEY = "goal-crusher-tasks-v1";
const THEME_KEY = "goal-crusher-theme";

const starterTasks = [
  {
    id: 1,
    title: "Plan my first goal",
    description: "Break a big goal into smaller, achievable tasks.",
    priority: "High",
    dueDate: "",
    completed: false,
    createdAt: new Date().toISOString()
  },
  {
    id: 2,
    title: "Practice React fundamentals",
    description: "Review components, props, hooks and state management.",
    priority: "Medium",
    dueDate: "",
    completed: true,
    createdAt: new Date().toISOString()
  }
];

function readTasks() {
  try {
    const saved = localStorage.getItem(TASKS_KEY);
    if (saved === null) return starterTasks;
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : starterTasks;
  } catch {
    return starterTasks;
  }
}

export default function App() {
  const [tasks, setTasks] = useState(readTasks);
  const [theme, setTheme] = useState(
    () => localStorage.getItem(THEME_KEY) || "dark"
  );
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    title: "",
    description: "",
    priority: "Medium",
    dueDate: ""
  });

  useEffect(() => {
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem(THEME_KEY, theme);
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const completedCount = tasks.filter((task) => task.completed).length;
  const pendingCount = tasks.length - completedCount;
  const progress = tasks.length
    ? Math.round((completedCount / tasks.length) * 100)
    : 0;

  const filteredTasks = useMemo(() => {
    const query = search.trim().toLowerCase();

    return tasks.filter((task) => {
      const matchesSearch =
        task.title.toLowerCase().includes(query) ||
        task.description.toLowerCase().includes(query);

      const matchesFilter =
        filter === "All" ||
        (filter === "Pending" && !task.completed) ||
        (filter === "Completed" && task.completed);

      return matchesSearch && matchesFilter;
    });
  }, [tasks, search, filter]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function resetForm() {
    setForm({
      title: "",
      description: "",
      priority: "Medium",
      dueDate: ""
    });
    setEditingId(null);
  }

  function handleSubmit(event) {
    event.preventDefault();
    const title = form.title.trim();
    if (!title) return;

    if (editingId !== null) {
      setTasks((current) =>
        current.map((task) =>
          task.id === editingId ? { ...task, ...form, title } : task
        )
      );
    } else {
      const newTask = {
        id: Date.now(),
        ...form,
        title,
        completed: false,
        createdAt: new Date().toISOString()
      };
      setTasks((current) => [newTask, ...current]);
    }

    resetForm();
  }

  function startEditing(task) {
    setEditingId(task.id);
    setForm({
      title: task.title,
      description: task.description || "",
      priority: task.priority || "Medium",
      dueDate: task.dueDate || ""
    });
    document.getElementById("task-form")?.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  }

  function deleteTask(id) {
    if (!window.confirm("Delete this task? This action cannot be undone.")) {
      return;
    }
    setTasks((current) => current.filter((task) => task.id !== id));
    if (editingId === id) resetForm();
  }

  function toggleTask(id) {
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  }

  function clearCompleted() {
    if (!completedCount) return;
    if (window.confirm(`Delete all ${completedCount} completed task(s)?`)) {
      setTasks((current) => current.filter((task) => !task.completed));
    }
  }

  function formatDate(date) {
    if (!date) return "";
    return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  }

  return (
    <div className={`app-shell ${theme}`}>
      <header className="topbar">
        <a className="brand" href="#" aria-label="Goal Crusher home">
          <span className="brand-mark">G</span>
          <span className="brand-copy">
            <strong>Goal Crusher</strong>
            <small>Task Manager</small>
          </span>
        </a>
        <button
          className="theme-toggle"
          type="button"
          onClick={() => setTheme((current) => current === "dark" ? "light" : "dark")}
          aria-label="Toggle color theme"
        >
          <span>{theme === "dark" ? "☀" : "☾"}</span>
          {theme === "dark" ? "Light mode" : "Dark mode"}
        </button>
      </header>

      <main className="main-content">
        <section className="hero">
          <div>
            <p className="eyebrow">YOUR PRODUCTIVITY WORKSPACE</p>
            <h1>Make today <span>count.</span></h1>
            <p className="hero-description">
              Plan your work, focus on what matters, and celebrate every completed task.
            </p>
          </div>
          <div className="today-card">
            <span className="today-icon">▦</span>
            <div>
              <small>TODAY</small>
              <strong>{new Date().toLocaleDateString("en-IN", {
                weekday: "short", day: "numeric", month: "short", year: "numeric"
              })}</strong>
            </div>
          </div>
        </section>

        <section className="stats-grid" aria-label="Task statistics">
          <article className="stat-card">
            <span className="stat-icon violet">▤</span>
            <p>Total tasks</p>
            <strong>{tasks.length}</strong>
            <small>All your tasks</small>
          </article>
          <article className="stat-card">
            <span className="stat-icon amber">◷</span>
            <p>Pending</p>
            <strong>{pendingCount}</strong>
            <small>Still in progress</small>
          </article>
          <article className="stat-card">
            <span className="stat-icon emerald">✓</span>
            <p>Completed</p>
            <strong>{completedCount}</strong>
            <small>Great work</small>
          </article>
          <article className="stat-card">
            <span className="stat-icon blue">↗</span>
            <p>Progress</p>
            <strong>{progress}%</strong>
            <small>Completion rate</small>
          </article>
        </section>

        <section className="progress-panel">
          <div className="progress-topline">
            <div>
              <h2>Your progress</h2>
              <p>Small steps lead to big achievements.</p>
            </div>
            <strong>{progress}%</strong>
          </div>
          <div
            className="progress-track"
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin="0"
            aria-valuemax="100"
            aria-label="Task completion progress"
          >
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <div className="progress-foot">
            <span>{completedCount} completed</span>
            <span>{pendingCount} remaining</span>
          </div>
        </section>

        <section className="content-grid">
          <section className="panel form-panel" id="task-form">
            <div className="panel-heading">
              <div>
                <span className="heading-kicker">{editingId ? "UPDATE DETAILS" : "GET ORGANIZED"}</span>
                <h2>{editingId ? "Edit task" : "Create a task"}</h2>
                <p>{editingId ? "Make changes and save your task." : "Add something you want to accomplish."}</p>
              </div>
              <span className="heading-symbol">{editingId ? "✎" : "+"}</span>
            </div>

            <form onSubmit={handleSubmit} className="task-form">
              <label htmlFor="title">Task title <span>*</span></label>
              <input
                id="title"
                name="title"
                type="text"
                placeholder="e.g. Finish my project"
                value={form.title}
                onChange={updateField}
                maxLength="100"
                required
              />

              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                placeholder="Add a few details about this task..."
                value={form.description}
                onChange={updateField}
                rows="4"
                maxLength="500"
              />

              <div className="form-row">
                <div>
                  <label htmlFor="priority">Priority</label>
                  <select id="priority" name="priority" value={form.priority} onChange={updateField}>
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="dueDate">Due date</label>
                  <input
                    id="dueDate"
                    name="dueDate"
                    type="date"
                    value={form.dueDate}
                    onChange={updateField}
                  />
                </div>
              </div>

              <div className="form-buttons">
                <button className="primary-button" type="submit">
                  {editingId ? "Save changes" : "+ Add task"}
                </button>
                {editingId && (
                  <button className="secondary-button" type="button" onClick={resetForm}>
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </section>

          <section className="panel tasks-panel">
            <div className="panel-heading tasks-heading">
              <div>
                <span className="heading-kicker">YOUR WORKLOAD</span>
                <h2>My tasks <span className="count-pill">{filteredTasks.length}</span></h2>
                <p>Keep your momentum going.</p>
              </div>
              <button className="clear-button" type="button" onClick={clearCompleted} disabled={!completedCount}>
                Clear completed
              </button>
            </div>

            <div className="search-wrap">
              <span>⌕</span>
              <input
                type="search"
                placeholder="Search tasks..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Search tasks"
              />
              {search && (
                <button type="button" onClick={() => setSearch("")} aria-label="Clear search">×</button>
              )}
            </div>

            <div className="filter-tabs" role="group" aria-label="Filter tasks">
              {["All", "Pending", "Completed"].map((item) => (
                <button
                  key={item}
                  type="button"
                  className={filter === item ? "filter-active" : ""}
                  onClick={() => setFilter(item)}
                >
                  {item}
                  {item === "All" && <span>{tasks.length}</span>}
                </button>
              ))}
            </div>

            <div className="task-list">
              {filteredTasks.length === 0 ? (
                <div className="empty-state">
                  <span>✧</span>
                  <h3>{search ? "No matching tasks" : "Nothing here yet"}</h3>
                  <p>{search ? "Try a different search term." : "Create your first task using the form."}</p>
                </div>
              ) : (
                filteredTasks.map((task) => (
                  <article className={`task-item ${task.completed ? "task-done" : ""}`} key={task.id}>
                    <button
                      className={`task-check ${task.completed ? "is-checked" : ""}`}
                      type="button"
                      onClick={() => toggleTask(task.id)}
                      aria-label={task.completed ? "Mark as pending" : "Mark as completed"}
                    >
                      {task.completed ? "✓" : ""}
                    </button>
                    <div className="task-content">
                      <h3>{task.title}</h3>
                      {task.description && <p>{task.description}</p>}
                      <div className="task-tags">
                        <span className={`priority-tag priority-${task.priority.toLowerCase()}`}>
                          {task.priority} priority
                        </span>
                        {task.dueDate && <span className="due-date">◷ {formatDate(task.dueDate)}</span>}
                        <span className="status-label">{task.completed ? "Completed" : "Pending"}</span>
                      </div>
                    </div>
                    <div className="task-controls">
                      <button type="button" onClick={() => startEditing(task)} aria-label={`Edit ${task.title}`} title="Edit">✎</button>
                      <button type="button" onClick={() => deleteTask(task.id)} aria-label={`Delete ${task.title}`} title="Delete">⌫</button>
                    </div>
                  </article>
                ))
              )}
            </div>
          </section>
        </section>

        <footer className="footer">
          <div className="footer-brand"><span className="brand-mark small-mark">G</span> GOAL CRUSHER</div>
          <p>Built with React, Tailwind CSS & LocalStorage</p>
          <small>© {new Date().getFullYear()} Goal Crusher</small>
        </footer>
      </main>
    </div>
  );
}