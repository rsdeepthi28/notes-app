import express from "express";
import cors from "cors";
import { randomUUID } from "crypto";
import fs from "fs";
import path from "path";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Backend is running 🚀");
});

/* 🔥 Store execution history */
const executions = [];

/* 🔥 Store notes (in-memory) */
const notes = {};

/* 🔥 Execute Code Route */
app.post("/execute", async (req, res) => {
  try {
    const { source_code, language_id } = req.body;

    const response = await fetch(
      "https://ce.judge0.com/submissions?base64_encoded=false&wait=true",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          source_code,
          language_id,
          cpu_time_limit: 2,
          memory_limit: 128000,
        }),
      }
    );

    const data = await response.json();
    const filePath = path.resolve("./notes.json");

    const result =
      data.stdout ||
      data.stderr ||
      data.compile_output ||
      "No output";

    executions.push({
      code: source_code,
      language: language_id,
      output: result,
      time: new Date(),
    });

    res.json({ output: result });

  } catch (error) {
    console.error("REAL ERROR:", error);
    res.status(500).json({ error: error.message });
  }
});

/* 🔥 Get execution history */
app.get("/history", (req, res) => {
  res.json(executions);
});



/* ========================= */
/* 💾 NOTES FEATURE START */
/* ========================= */

/* 🔥 Save Note */
app.post("/notes", (req, res) => {
  const { content } = req.body;
  const id = randomUUID();

  let notes = [];

  try {
    const data = fs.readFileSync(filePath, "utf-8");
    notes = JSON.parse(data);
  } catch (err) {
    notes = [];
  }

  const newNote = {
    id,
    content,
    createdAt: new Date(),
  };

  notes.push(newNote);

  fs.writeFileSync(filePath, JSON.stringify(notes, null, 2));

  res.json({ id });
});

/* 🔥 Get Note by ID */
app.get("/notes/:id", (req, res) => {
  try {
    const data = fs.readFileSync(filePath, "utf-8");
    const notes = JSON.parse(data);

    const note = notes.find(n => n.id === req.params.id);

    if (!note) {
      return res.status(404).json({ error: "Note not found" });
    }

    res.json(note);

  } catch (err) {
    res.status(500).json({ error: "Failed to read notes" });
  }
});
/* ========================= */
/* 💾 NOTES FEATURE END */
/* ========================= */


app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});