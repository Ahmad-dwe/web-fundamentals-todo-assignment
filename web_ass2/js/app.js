// File: js/app.js
// Student: Ahmad Maher Ghassan Dweikat (12400764)

// Configuration (do not change STUDENT_ID)
const STUDENT_ID = "12400764";
const API_KEY = "nYs43u5f1oGK9";
const API_BASE = "https://portal.almasar101.com/assignment/api";

// DOM Elements
const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const list = document.getElementById("task-list");
const statusDiv = document.getElementById("status");

// Helper message function
function setStatus(msg, isError = false) {
  if (!statusDiv) return;
  statusDiv.textContent = msg || "";
  statusDiv.style.color = isError ? "#d9363e" : "#666";
}

// ------------------------------------------------------
// 1) Load tasks on page load
// ------------------------------------------------------
document.addEventListener("DOMContentLoaded", loadTasks);

async function loadTasks() {
  setStatus("Loading tasks...");

  const url =
    `${API_BASE}/get.php?stdid=${STUDENT_ID}&key=${API_KEY}`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to load tasks");

    const data = await res.json();
    list.innerHTML = ""; // Clear old items

    if (data.tasks && Array.isArray(data.tasks)) {
      data.tasks.forEach(task => renderTask(task));
    }

    setStatus("");

  } catch (err) {
    console.error(err);
    setStatus("Error loading tasks", true);
  }
}

// ------------------------------------------------------
// 2) Add a new task using POST
// ------------------------------------------------------
if (form) {
  form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const title = input.value.trim();
    if (!title) {
      setStatus("Please write a task first.", true);
      return;
    }

    setStatus("Adding task...");

    const url =
      `${API_BASE}/add.php?stdid=${STUDENT_ID}&key=${API_KEY}`;

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title })
      });

      if (!res.ok) throw new Error("Failed to add task");

      const data = await res.json();

      if (data.success && data.task) {
        renderTask(data.task);
        input.value = "";
        setStatus("Task added successfully.");
      } else {
        setStatus(data.message || "Add failed", true);
      }

    } catch (err) {
      console.error(err);
      setStatus(err.message, true);
    }
  });
}

// ------------------------------------------------------
// 3) Render each task + create Delete button
// ------------------------------------------------------
function renderTask(task) {
  const li = document.createElement("li");
  li.className = "task-item";

  const text = document.createElement("span");
  text.textContent = task.title;

  const delBtn = document.createElement("button");
  delBtn.textContent = "Delete";
  delBtn.className = "delete-btn";

  delBtn.addEventListener("click", () => deleteTask(task.id, li));

  li.appendChild(text);
  li.appendChild(delBtn);

  list.appendChild(li);
}

// ------------------------------------------------------
// 4) Delete a task
// ------------------------------------------------------
async function deleteTask(id, liElement) {
  if (!confirm("Delete this task?")) return;

  const url =
    `${API_BASE}/delete.php?stdid=${STUDENT_ID}&key=${API_KEY}&id=${id}`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to delete task");

    const data = await res.json();
    if (data.success) {
      liElement.remove();
      setStatus("Task deleted.");
    } else {
      setStatus(data.message || "Delete failed", true);
    }

  } catch (err) {
    console.error(err);
    setStatus(err.message, true);
  }
}
