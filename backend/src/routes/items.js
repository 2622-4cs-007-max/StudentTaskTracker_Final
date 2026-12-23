const express = require("express");
const supabase = require("../db");

const router = express.Router();

const validPriorities = ["Low", "Medium", "High"];
const validStatuses = ["Pending", "Done"];

function formatTask(task) {
  return {
    id: task.id,
    title: task.title,
    description: task.description,
    priority: task.priority,
    dueDate: task.due_date,
    status: task.status,
    createdAt: task.created_at,
  };
}

function validateTask(body, partial = false) {
  const { title, description, priority, dueDate, status } = body;

  if (!partial || title !== undefined) {
    if (!title || typeof title !== "string" || !title.trim()) {
      return "Title is required";
    }
  }

  if (!partial || description !== undefined) {
    if (!description || typeof description !== "string" || !description.trim()) {
      return "Description is required";
    }
  }

  if (!partial || priority !== undefined) {
    if (!validPriorities.includes(priority)) {
      return "Priority must be Low, Medium, or High";
    }
  }

  if (!partial || dueDate !== undefined) {
    if (!dueDate || !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
      return "Valid dueDate is required in YYYY-MM-DD format";
    }
  }

  if (!partial || status !== undefined) {
    if (!validStatuses.includes(status)) {
      return "Status must be Pending or Done";
    }
  }

  return null;
}

// GET all tasks
router.get("/", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .order("id", { ascending: false });

    if (error) throw error;

    res.status(200).json(data.map(formatTask));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// GET one task
router.get("/:id", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .eq("id", req.params.id)
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        return res.status(404).json({ message: "Task not found" });
      }
      throw error;
    }

    res.status(200).json(formatTask(data));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// POST create task
router.post("/", async (req, res) => {
  try {
    const validationError = validateTask(req.body);

    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const { title, description, priority, dueDate, status } = req.body;

    const { data, error } = await supabase
      .from("tasks")
      .insert({
        title: title.trim(),
        description: description.trim(),
        priority,
        due_date: dueDate,
        status,
      })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json(formatTask(data));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// PATCH update task
router.patch("/:id", async (req, res) => {
  try {
    const validationError = validateTask(req.body, true);

    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const updates = {};

    if (req.body.title !== undefined) {
      updates.title = req.body.title.trim();
    }

    if (req.body.description !== undefined) {
      updates.description = req.body.description.trim();
    }

    if (req.body.priority !== undefined) {
      updates.priority = req.body.priority;
    }

    if (req.body.dueDate !== undefined) {
      updates.due_date = req.body.dueDate;
    }

    if (req.body.status !== undefined) {
      updates.status = req.body.status;
    }

    const { data, error } = await supabase
      .from("tasks")
      .update(updates)
      .eq("id", req.params.id)
      .select()
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        return res.status(404).json({ message: "Task not found" });
      }
      throw error;
    }

    res.status(200).json(formatTask(data));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// DELETE task
router.delete("/:id", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("tasks")
      .delete()
      .eq("id", req.params.id)
      .select()
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        return res.status(404).json({ message: "Task not found" });
      }
      throw error;
    }

    res.status(200).json({
      message: "Task deleted successfully",
      item: formatTask(data),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;