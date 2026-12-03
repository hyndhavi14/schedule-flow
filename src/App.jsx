import React, { useEffect, useMemo, useState } from "react";

const today = new Date();
const dateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};
const shiftDate = (offset) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return dateKey(date);
};
const categories = ["Personal", "Work", "Study", "Shopping", "Health", "Finance", "Other"];
const priorities = ["High", "Medium", "Low"];
const initialTasks = [
  { id: 1, title: "Review project proposal", description: "Polish the final sections and send it for feedback.", category: "Work", priority: "High", dueDate: dateKey(today), completed: false },
  { id: 2, title: "Read a chapter", description: "A little progress adds up.", category: "Study", priority: "Medium", dueDate: dateKey(today), completed: false },
  { id: 3, title: "Take an afternoon walk", description: "", category: "Health", priority: "Low", dueDate: dateKey(today), completed: true },
  { id: 4, title: "Plan the week ahead", description: "Pick the three most important things.", category: "Personal", priority: "Medium", dueDate: shiftDate(1), completed: false },
  { id: 5, title: "Pick up groceries", description: "Fruit, coffee, and a few essentials.", category: "Shopping", priority: "Low", dueDate: shiftDate(2), completed: false },
];

const icons = {
  today: <><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
  upcoming: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  completed: <><circle cx="12" cy="12" r="9" /><path d="m8 12 2.5 2.5L16 9" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
  close: <><path d="m18 6-12 12M6 6l12 12" /></>,
  trash: <><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6" /><path d="M10 11v5m4-5v5" /></>,
};

function Icon({ name, size = 18 }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{icons[name]}</svg>;
}

function getStoredTasks() {
  try {
    const saved = localStorage.getItem("schedule-flow-tasks");
    return saved ? JSON.parse(saved) : initialTasks;
  } catch (error) {
    console.error("Could not load saved tasks.", error);
    return initialTasks;
  }
}

function formatDueDate(value) {
  if (!value) return "No due date";
  const date = new Date(`${value}T00:00:00`);
  if (value === dateKey(today)) return "Today";
  if (value === shiftDate(1)) return "Tomorrow";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(date);
}

function App() {
  const [tasks, setTasks] = useState(getStoredTasks);
  const [view, setView] = useState("today");
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All categories");
  const [priorityFilter, setPriorityFilter] = useState("All priorities");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem("schedule-flow-tasks", JSON.stringify(tasks));
    } catch (error) {
      console.error("Could not save tasks in this browser.", error);
    }
  }, [tasks]);

  const stats = useMemo(() => {
    const open = tasks.filter((task) => !task.completed);
    return {
      total: tasks.length,
      completed: tasks.filter((task) => task.completed).length,
      dueToday: open.filter((task) => task.dueDate === dateKey(today)).length,
      overdue: open.filter((task) => task.dueDate && task.dueDate < dateKey(today)).length,
    };
  }, [tasks]);

  const visibleTasks = useMemo(() => tasks.filter((task) => {
    if (view === "today" && (task.completed || (task.dueDate && task.dueDate > dateKey(today)))) return false;
    if (view === "upcoming" && (task.completed || !task.dueDate || task.dueDate <= dateKey(today))) return false;
    if (view === "completed" && !task.completed) return false;
    if (categoryFilter !== "All categories" && task.category !== categoryFilter) return false;
    if (priorityFilter !== "All priorities" && task.priority !== priorityFilter) return false;
    const text = `${task.title} ${task.description}`.toLowerCase();
    return text.includes(query.trim().toLowerCase());
  }).sort((a, b) => {
    if (view === "completed") return b.id - a.id;
    return (a.dueDate || "9999-12-31").localeCompare(b.dueDate || "9999-12-31");
  }), [tasks, view, categoryFilter, priorityFilter, query]);

  const heading = { today: "Today", upcoming: "Upcoming", completed: "Completed" }[view];

  function openCreate() {
    setEditingTask(null);
    setFormError("");
    setDialogOpen(true);
  }

  function saveTask(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const title = String(data.get("title") || "").trim();
    if (!title) {
      setFormError("Add a task title before saving.");
      return;
    }
    const task = {
      id: editingTask?.id ?? Date.now(),
      title,
      description: String(data.get("description") || "").trim(),
      category: String(data.get("category") || "Personal"),
      priority: String(data.get("priority") || "Medium"),
      dueDate: String(data.get("dueDate") || ""),
      completed: editingTask?.completed ?? false,
    };
    setTasks((current) => editingTask
      ? current.map((item) => item.id === editingTask.id ? task : item)
      : [task, ...current]);
    setDialogOpen(false);
    setEditingTask(null);
    setFormError("");
  }

  function toggleTask(id) {
    setTasks((current) => current.map((task) => task.id === id ? { ...task, completed: !task.completed } : task));
  }

  function deleteTask(id) {
    setTasks((current) => current.filter((task) => task.id !== id));
  }

  function clearCompleted() {
    setTasks((current) => current.filter((task) => !task.completed));
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="Schedule Flow home">
          <span className="brand-mark"><span /><span /><span /></span>
          <span className="brand-name">schedule<span>flow</span></span>
        </a>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="main-nav" aria-label="Task views">
          {[
            ["today", "Today", stats.dueToday],
            ["upcoming", "Upcoming", null],
            ["completed", "Completed", stats.completed],
          ].map(([key, label, count]) => (
            <button key={key} className={`nav-item ${view === key ? "active" : ""}`} onClick={() => setView(key)}>
              <Icon name={key} /><span>{label}</span>{count > 0 && <span className="nav-count">{count}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-divider" />
        <div className="sidebar-note">
          <span className="note-spark">✳</span>
          <p>Small steps, steady progress.</p>
          <span className="note-caption">You’re doing better than you think.</span>
        </div>
        <div className="profile-card">
          <div className="avatar">H</div>
          <div className="profile-copy"><strong>My planner</strong><span>Personal workspace</span></div>
          <span className="profile-menu" aria-hidden="true">···</span>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb"><span>My workspace</span><span className="crumb-slash">/</span><strong>{heading}</strong></div>
          <div className="topbar-right">
            <span className="today-date">{new Intl.DateTimeFormat("en", { weekday: "short", month: "short", day: "numeric" }).format(today)}</span>
            <div className="top-avatar" title="My planner">H</div>
          </div>
        </header>

        <section className="content-wrap">
          <div className="welcome-row">
            <div>
              <div className="eyebrow">{view === "today" ? "A FRESH PAGE" : view === "upcoming" ? "LOOKING AHEAD" : "LOOK HOW FAR YOU’VE COME"}</div>
              <h1>{view === "today" ? "Make today count." : view === "upcoming" ? "Good things are planned." : "Progress, not perfection."}</h1>
              <p className="page-subtitle">{view === "today" ? "A little focus goes a long way. Here’s what’s on your plate." : view === "upcoming" ? "Your future self will thank you for planning ahead." : "Every checked box is a moment you showed up."}</p>
            </div>
            <button className="primary-button" onClick={openCreate}><Icon name="plus" size={17} /> New task</button>
          </div>

          <div className="summary-grid">
            <div className="summary-card summary-main">
              <div className="summary-label">YOUR MOMENTUM <span className="summary-icon lavender"><Icon name="completed" size={17} /></span></div>
              <div className="summary-value">{stats.total === 0 ? 0 : Math.round((stats.completed / stats.total) * 100)}<span>%</span></div>
              <div className="progress-track"><div className="progress-fill" style={{ width: `${stats.total === 0 ? 0 : Math.round((stats.completed / stats.total) * 100)}%` }} /></div>
              <div className="summary-foot">{stats.completed} of {stats.total} tasks completed</div>
            </div>
            <div className="summary-card">
              <div className="summary-label">ON YOUR LIST <span className="summary-icon peach"><Icon name="today" size={17} /></span></div>
              <div className="summary-value">{stats.total - stats.completed}</div>
              <div className="summary-foot">tasks still in motion</div>
            </div>
            <div className="summary-card">
              <div className="summary-label">PAST DUE <span className="summary-icon mint"><span className="due-dot" /></span></div>
              <div className="summary-value">{stats.overdue}</div>
              <div className="summary-foot">{stats.overdue === 1 ? "one thing to catch up on" : "you’re right on track"}</div>
            </div>
          </div>

          <section className="task-section">
            <div className="task-section-heading">
              <div>
                <h2>{heading}<span className="task-total">{visibleTasks.length}</span></h2>
                <p>{view === "today" ? "Keep your attention on what matters now." : view === "upcoming" ? "The next few things on your horizon." : "Your wins, all in one place."}</p>
              </div>
              {view === "completed" && stats.completed > 0 && <button className="text-button danger-text" onClick={clearCompleted}><Icon name="trash" size={15} /> Clear completed</button>}
            </div>

            <div className="toolbar">
              <label className="search-box">
                <Icon name="search" size={17} />
                <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search your tasks..." aria-label="Search tasks" />
                {query && <button className="clear-search" onClick={() => setQuery("")} aria-label="Clear search"><Icon name="close" size={14} /></button>}
              </label>
              <div className="filter-group">
                <select aria-label="Filter by category" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
                  <option>All categories</option>{categories.map((category) => <option key={category}>{category}</option>)}
                </select>
                <select aria-label="Filter by priority" value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)}>
                  <option>All priorities</option>{priorities.map((priority) => <option key={priority}>{priority}</option>)}
                </select>
              </div>
            </div>

            <div className="task-list">
              {visibleTasks.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-illustration"><Icon name={view === "completed" ? "completed" : "today"} size={25} /></div>
                  <h3>{query || categoryFilter !== "All categories" || priorityFilter !== "All priorities" ? "No tasks match those filters" : view === "today" ? "A little breathing room" : view === "upcoming" ? "Nothing on the horizon yet" : "Your next win is waiting"}</h3>
                  <p>{query || categoryFilter !== "All categories" || priorityFilter !== "All priorities" ? "Try changing your search or filters." : "Add a task whenever something comes to mind."}</p>
                  {!query && view !== "completed" && <button className="text-button add-empty" onClick={openCreate}><Icon name="plus" size={15} /> Add a task</button>}
                </div>
              ) : visibleTasks.map((task) => (
                <article className={`task-row ${task.completed ? "task-done" : ""}`} key={task.id}>
                  <button className={`checkbox ${task.completed ? "checked" : ""}`} onClick={() => toggleTask(task.id)} aria-label={task.completed ? `Mark ${task.title} incomplete` : `Complete ${task.title}`}>
                    {task.completed && <Icon name="completed" size={14} />}
                  </button>
                  <button className="task-copy" onClick={() => { setEditingTask(task); setFormError(""); setDialogOpen(true); }}>
                    <span className="task-title">{task.title}</span>
                    {task.description && <span className="task-description">{task.description}</span>}
                  </button>
                  <span className={`category-pill category-${task.category.toLowerCase()}`}>{task.category}</span>
                  <span className={`priority-pill priority-${task.priority.toLowerCase()}`}><span />{task.priority}</span>
                  <span className={`due-date ${!task.completed && task.dueDate && task.dueDate < dateKey(today) ? "overdue" : ""}`}>{formatDueDate(task.dueDate)}</span>
                  <button className="delete-task" onClick={() => deleteTask(task.id)} aria-label={`Delete ${task.title}`}><Icon name="trash" size={16} /></button>
                </article>
              ))}
            </div>
            {visibleTasks.length > 0 && <button className="inline-add" onClick={openCreate}><Icon name="plus" size={16} /> Add a task <Icon name="arrow" size={14} /></button>}
          </section>

          <footer className="footer-note"><span>Made for your everyday.</span><span>One thing at a time <span className="footer-heart">♡</span></span></footer>
        </section>
      </main>

      {dialogOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setDialogOpen(false); }}>
        <form className="task-modal" onSubmit={saveTask}>
          <div className="modal-heading"><div><span className="eyebrow">{editingTask ? "MAKE IT JUST RIGHT" : "GET IT OUT OF YOUR HEAD"}</span><h2>{editingTask ? "Edit task" : "New task"}</h2></div><button type="button" className="modal-close" onClick={() => setDialogOpen(false)} aria-label="Close dialog"><Icon name="close" /></button></div>
          <label className="field-label">Task name<input autoFocus name="title" defaultValue={editingTask?.title || ""} placeholder="What needs to get done?" maxLength="120" /></label>
          <label className="field-label">A few details <span className="optional">optional</span><textarea name="description" defaultValue={editingTask?.description || ""} placeholder="Add a note or a little context..." rows="3" maxLength="500" /></label>
          <div className="form-grid">
            <label className="field-label">Category<select name="category" defaultValue={editingTask?.category || "Personal"}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
            <label className="field-label">Priority<select name="priority" defaultValue={editingTask?.priority || "Medium"}>{priorities.map((priority) => <option key={priority}>{priority}</option>)}</select></label>
          </div>
          <label className="field-label">Due date<input name="dueDate" type="date" defaultValue={editingTask?.dueDate || dateKey(today)} /></label>
          {formError && <p className="form-error" role="alert">{formError}</p>}
          <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setDialogOpen(false)}>Cancel</button><button type="submit" className="primary-button">{editingTask ? "Save changes" : "Create task"} <Icon name="arrow" size={15} /></button></div>
        </form>
      </div>}
    </div>
  );
}

export default App;
