
const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const fs = require("fs");
const path = require("path");
const { randomUUID } = require("crypto");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"]
  }
});

app.use(cors());
app.use(express.json());

const DATA_FILE = path.join(__dirname, "notes.json");

function loadNotes() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, "[]");
  }

  return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}

function saveNotes(notes) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(notes, null, 2));
}

function broadcastNotes() {
  io.emit("notes:changed", loadNotes());
}

// GET all notes
app.get("/notes", (req, res) => {
  res.json(loadNotes());
});

// CREATE a note
app.post("/notes", (req, res) => {
  const { title, content = "", tags = [], colour = "cream", pinned = false } = req.body;

  if (!title || !title.trim()) {
    return res.status(400).json({ error: "Title is required" });
  }

  const notes = loadNotes();

  const newNote = {
    id: randomUUID(),
    title: title.trim(),
    content,
    tags,
    colour,
    pinned,
    createdAt: new Date().toISOString()
  };

  notes.push(newNote);
  saveNotes(notes);
  broadcastNotes();

  res.status(201).json(newNote);
});

// UPDATE a note
app.put("/notes/:id", (req, res) => {
  const notes = loadNotes();
  const index = notes.findIndex(note => note.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: "Note not found" });
  }

  notes[index] = {
    ...notes[index],
    ...req.body,
    id: notes[index].id
  };

  saveNotes(notes);
  broadcastNotes();

  res.json(notes[index]);
});

// DELETE a note
app.delete("/notes/:id", (req, res) => {
  const notes = loadNotes();
  const updatedNotes = notes.filter(note => note.id !== req.params.id);

  if (updatedNotes.length === notes.length) {
    return res.status(404).json({ error: "Note not found" });
  }

  saveNotes(updatedNotes);
  broadcastNotes();

  res.json({ message: "Note deleted successfully" });
});

// Socket connection
io.on("connection", socket => {
  console.log("A client connected:", socket.id);

  socket.emit("notes:changed", loadNotes());

  socket.on("disconnect", () => {
    console.log("A client disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log(`NoteNest API running at http://localhost:${PORT}`);
});
