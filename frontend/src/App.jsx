import { useEffect, useMemo, useState } from "react";
import {
  getItems,
  createItem,
  updateItem,
  deleteItem,
} from "./api.js";

function Header({ pendingCount }) {
  return (
    <header className="header">
      <div>
        <h1>Student Task Tracker</h1>
        <p>Manage your final exam tasks</p>
      </div>

      <div className="pending-box">
        <strong>{pendingCount}</strong>
        <span>Pending Tasks</span>
      </div>
    </header>
  );
}

function Filters({ search, setSearch, filter, setFilter }) {
  return (
    <div className="filters">
      <input
        type="text"
        placeholder="Search tasks..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <select value={filter} onChange={(e) => setFilter(e.target.value)}>
        <option value="All">All Tasks</option>
        <option value="Pending">Pending</option>
        <option value="Done">Done</option>
      </select>
    </div>
  );
}

function TaskForm({ editingTask, onSave, onCancel }) {
  const [form, setForm] = useState({
    title: "",
    description: "",
    priority: "Medium",
    dueDate: "",
    status: "Pending",
  });

  useEffect(() => {
    if (editingTask) {
      setForm({
        title: editingTask.title || "",
        description: editingTask.description || "",
        priority: editingTask.priority || "Medium",
        dueDate: editingTask.dueDate || "",
        status: editingTask.status || "Pending",
      });
    } else {
      setForm({
        title: "",
        description: "",
        priority: "Medium",
        dueDate: "",
        status: "Pending",
      });
    }
  }, [editingTask]);

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!form.title.trim() || !form.description.trim() || !form.dueDate) {
      alert("Please fill in all required fields.");
      return;
    }

    await onSave({
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
    });

    if (!editingTask) {
      setForm({
        title: "",
        description: "",
        priority: "Medium",
        dueDate: "",
        status: "Pending",
      });
    }
  }

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <h2>{editingTask ? "Edit Task" : "Add New Task"}</h2>

      <input
        name="title"
        placeholder="Task title"
        value={form.title}
        onChange={handleChange}
        required
      />

      <textarea
        name="description"
        placeholder="Task description"
        value={form.description}
        onChange={handleChange}
        required
      />

      <div className="form-row">
        <select
          name="priority"
          value={form.priority}
          onChange={handleChange}
        >
          <option value="Low">Low Priority</option>
          <option value="Medium">Medium Priority</option>
          <option value="High">High Priority</option>
        </select>

        <input
          type="date"
          name="dueDate"
          value={form.dueDate}
          onChange={handleChange}
          required
        />

        <select name="status" value={form.status} onChange={handleChange}>
          <option value="Pending">Pending</option>
          <option value="Done">Done</option>
        </select>
      </div>

      <div className="form-buttons">
        <button type="submit">
          {editingTask ? "Update Task" : "Add Task"}
        </button>

        {editingTask && (
          <button type="button" className="cancel" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

function TaskCard({ task, onEdit, onDelete, onToggle }) {
  return (
    <div className={`task-card ${task.status === "Done" ? "done" : ""}`}>
      <div className="task-top">
        <h3>{task.title}</h3>

        <span className={`priority ${task.priority.toLowerCase()}`}>
          {task.priority}
        </span>
      </div>

      <p>{task.description}</p>

      <div className="task-info">
        <span>Due: {task.dueDate}</span>

        <span className={`status ${task.status.toLowerCase()}`}>
          {task.status}
        </span>
      </div>

      <div className="task-actions">
        <button onClick={() => onToggle(task)}>
          {task.status === "Done" ? "↩ Mark Pending" : "✓ Mark Done"}
        </button>

        <button onClick={() => onEdit(task)}>Edit</button>

        <button className="delete" onClick={() => onDelete(task.id)}>
          Delete
        </button>
      </div>
    </div>
  );
}

function TaskList({ tasks, onEdit, onDelete, onToggle }) {
  if (tasks.length === 0) {
    return <div className="empty">No tasks found.</div>;
  }

  return (
    <div className="task-list">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onEdit={onEdit}
          onDelete={onDelete}
          onToggle={onToggle}
        />
      ))}
    </div>
  );
}

export default function App() {
  const [items, setItems] = useState([]);
  const [editingTask, setEditingTask] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadTasks() {
    try {
      setLoading(true);
      setError("");
      const data = await getItems();
      setItems(data);
    } catch (e) {
      setError("Could not load tasks: " + e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTasks();
  }, []);

  async function handleSave(task) {
    try {
      setError("");

      if (editingTask) {
        const updated = await updateItem(editingTask.id, task);

        setItems((current) =>
          current.map((item) =>
            item.id === editingTask.id ? updated : item
          )
        );

        setEditingTask(null);
      } else {
        const created = await createItem(task);
        setItems((current) => [created, ...current]);
      }
    } catch (e) {
      setError("Could not save task: " + e.message);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this task?")) return;

    try {
      setError("");
      await deleteItem(id);
      setItems((current) => current.filter((item) => item.id !== id));
    } catch (e) {
      setError("Could not delete task: " + e.message);
    }
  }

  async function handleToggle(task) {
    try {
      setError("");

      const updated = await updateItem(task.id, {
        status: task.status === "Done" ? "Pending" : "Done",
      });

      setItems((current) =>
        current.map((item) =>
          item.id === task.id ? updated : item
        )
      );
    } catch (e) {
      setError("Could not change status: " + e.message);
    }
  }

  const filteredTasks = useMemo(() => {
    return items.filter((task) => {
      const matchesSearch =
        task.title.toLowerCase().includes(search.toLowerCase()) ||
        task.description.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" || task.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [items, search, filter]);

  const pendingCount = items.filter(
    (task) => task.status === "Pending"
  ).length;

  return (
    <div className="page">
      <Header pendingCount={pendingCount} />

      <TaskForm
        editingTask={editingTask}
        onSave={handleSave}
        onCancel={() => setEditingTask(null)}
      />

      <Filters
        search={search}
        setSearch={setSearch}
        filter={filter}
        setFilter={setFilter}
      />

      {error && <div className="error">{error}</div>}

      {loading ? (
        <div className="loading">Loading tasks...</div>
      ) : (
        <TaskList
          tasks={filteredTasks}
          onEdit={setEditingTask}
          onDelete={handleDelete}
          onToggle={handleToggle}
        />
      )}
    </div>
  );
}