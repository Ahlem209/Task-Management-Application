const express = require("express");
const router = express.Router();
const Task = require("../models/Task");
const protect = require("../middleware/authMiddleware");


// ========================
// 🟢 CREATE TASK
// ========================
router.post("/", protect, async (req, res) => {
  try {
    const { title, description, deadline } = req.body;

    const task = await Task.create({
      title,
      description,
      deadline,
      user: req.user
    });

    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// ========================
// 🔍 GET TASKS (FILTER + SEARCH + SORT)
// ========================
router.get("/", protect, async (req, res) => {
  try {
    const { status, search, sort } = req.query;

    let query = { user: req.user };

    // filter by status
    if (status) {
      query.status = status;
    }

    // search by title or description
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } }
      ];
    }

    let tasksQuery = Task.find(query);

    // sorting
    if (sort === "deadline") {
      tasksQuery = tasksQuery.sort({ deadline: 1 });
    } else if (sort === "recent") {
      tasksQuery = tasksQuery.sort({ createdAt: -1 });
    }

    const tasks = await tasksQuery;

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// ========================
// ✏️ UPDATE TASK
// ========================
router.put("/:id", protect, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    // check owner
    if (task.user.toString() !== req.user) {
      return res.status(401).json({ message: "Not authorized" });
    }

    task.title = req.body.title || task.title;
    task.description = req.body.description || task.description;
    task.deadline = req.body.deadline || task.deadline;
    task.status = req.body.status || task.status;

    const updatedTask = await task.save();

    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// ========================
// 🗑️ DELETE TASK
// ========================
router.delete("/:id", protect, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    // check owner
    if (task.user.toString() !== req.user) {
      return res.status(401).json({ message: "Not authorized" });
    }

    await task.deleteOne();

    res.json({ message: "Task deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


module.exports = router;

 