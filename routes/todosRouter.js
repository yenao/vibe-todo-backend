const mongoose = require("mongoose");
const Todo = require("../models/Todo");
const { readBody } = require("../lib/readBody");

async function listTodos(req, res) {
  try {
    const items = await Todo.find().sort({ createdAt: -1 }).lean();
    res.writeHead(200);
    res.end(JSON.stringify(items));
  } catch (err) {
    res.writeHead(500);
    res.end(JSON.stringify({ error: err.message }));
  }
}

async function createTodo(req, res) {
  try {
    const body = await readBody(req);
    const title = typeof body.title === "string" ? body.title.trim() : "";
    if (!title) {
      res.writeHead(400);
      res.end(JSON.stringify({ error: "title is required" }));
      return;
    }
    const doc = await Todo.create({
      title,
      completed: Boolean(body.completed),
    });
    res.writeHead(201);
    res.end(JSON.stringify(doc.toObject()));
  } catch (err) {
    if (err.code === "INVALID_JSON") {
      res.writeHead(400);
      res.end(JSON.stringify({ error: err.message }));
      return;
    }
    if (err.name === "ValidationError") {
      res.writeHead(400);
      res.end(JSON.stringify({ error: err.message }));
      return;
    }
    res.writeHead(500);
    res.end(JSON.stringify({ error: err.message }));
  }
}

async function updateTodo(req, res, id) {
  try {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.writeHead(400);
      res.end(JSON.stringify({ error: "invalid id" }));
      return;
    }
    const body = await readBody(req);
    const updates = {};
    if (Object.hasOwn(body, "title")) {
      if (typeof body.title !== "string") {
        res.writeHead(400);
        res.end(JSON.stringify({ error: "title must be a string" }));
        return;
      }
      const trimmed = body.title.trim();
      if (!trimmed) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: "title cannot be empty" }));
        return;
      }
      updates.title = trimmed;
    }
    if (Object.hasOwn(body, "completed")) {
      if (typeof body.completed !== "boolean") {
        res.writeHead(400);
        res.end(JSON.stringify({ error: "completed must be a boolean" }));
        return;
      }
      updates.completed = body.completed;
    }
    if (Object.keys(updates).length === 0) {
      res.writeHead(400);
      res.end(
        JSON.stringify({ error: "provide at least one of: title, completed" }),
      );
      return;
    }
    const doc = await Todo.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    }).lean();
    if (!doc) {
      res.writeHead(404);
      res.end(JSON.stringify({ error: "not found" }));
      return;
    }
    res.writeHead(200);
    res.end(JSON.stringify(doc));
  } catch (err) {
    if (err.code === "INVALID_JSON") {
      res.writeHead(400);
      res.end(JSON.stringify({ error: err.message }));
      return;
    }
    if (err.name === "ValidationError") {
      res.writeHead(400);
      res.end(JSON.stringify({ error: err.message }));
      return;
    }
    res.writeHead(500);
    res.end(JSON.stringify({ error: err.message }));
  }
}

async function deleteTodo(req, res, id) {
  try {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.writeHead(400);
      res.end(JSON.stringify({ error: "invalid id" }));
      return;
    }
    const doc = await Todo.findByIdAndDelete(id).lean();
    if (!doc) {
      res.writeHead(404);
      res.end(JSON.stringify({ error: "not found" }));
      return;
    }
    res.writeHead(200);
    res.end(JSON.stringify({ ok: true }));
  } catch (err) {
    res.writeHead(500);
    res.end(JSON.stringify({ error: err.message }));
  }
}

module.exports = { listTodos, createTodo, updateTodo, deleteTodo };
