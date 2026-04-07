require("dotenv").config({ quiet: true });

const http = require("http");
const cors = require("cors");
const mongoose = require("mongoose");
const {
  listTodos,
  createTodo,
  updateTodo,
  deleteTodo,
} = require("./routes/todosRouter");

const PORT = Number(process.env.PORT) || 5050;
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/todo-backend";

/** 쉼표로 구분. 비우면 `origin: true`(요청 Origin 반영, 로컬 프론트 개발용). */
const CORS_ORIGINS = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const corsMiddleware = cors({
  origin: CORS_ORIGINS.length > 0 ? CORS_ORIGINS : true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  maxAge: 86400,
});

const server = http.createServer((req, res) => {
  corsMiddleware(req, res, () => {
    res.setHeader("Content-Type", "application/json; charset=utf-8");

    const url = new URL(req.url || "/", "http://localhost");
    const path = url.pathname;

    if (path === "/health") {
      const dbOk = mongoose.connection.readyState === 1;
      res.writeHead(200);
      res.end(JSON.stringify({ ok: true, db: dbOk }));
      return;
    }

    if (path === "/todos" && req.method === "GET") {
      listTodos(req, res).catch((err) => {
        if (!res.writableEnded) {
          res.writeHead(500);
          res.end(JSON.stringify({ error: err.message }));
        }
      });
      return;
    }

    if (path === "/todos" && req.method === "POST") {
      createTodo(req, res).catch((err) => {
        if (!res.writableEnded) {
          res.writeHead(500);
          res.end(JSON.stringify({ error: err.message }));
        }
      });
      return;
    }

    const todoById = path.match(/^\/todos\/([a-fA-F0-9]{24})$/);
    if (todoById && req.method === "DELETE") {
      deleteTodo(req, res, todoById[1]).catch((err) => {
        if (!res.writableEnded) {
          res.writeHead(500);
          res.end(JSON.stringify({ error: err.message }));
        }
      });
      return;
    }

    if (
      todoById &&
      (req.method === "PATCH" || req.method === "PUT")
    ) {
      updateTodo(req, res, todoById[1]).catch((err) => {
        if (!res.writableEnded) {
          res.writeHead(500);
          res.end(JSON.stringify({ error: err.message }));
        }
      });
      return;
    }

    if (path === "/todos") {
      res.writeHead(405);
      res.setHeader("Allow", "GET, POST");
      res.end(JSON.stringify({ error: "Method Not Allowed" }));
      return;
    }

    if (/^\/todos\/[a-fA-F0-9]{24}$/.test(path)) {
      res.writeHead(405);
      res.setHeader("Allow", "DELETE, PATCH, PUT");
      res.end(JSON.stringify({ error: "Method Not Allowed" }));
      return;
    }

    res.writeHead(200);
    res.end(
      JSON.stringify({
        name: "todo-backend",
        hint:
          "GET /health, GET /todos, POST /todos, PATCH|PUT /todos/:id, DELETE /todos/:id",
      }),
    );
  });
});

async function main() {
  await mongoose.connect(MONGODB_URI);
  console.log("연결 성공");

  server.listen(PORT, () => {
    console.log(`Listening on http://localhost:${PORT}`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
