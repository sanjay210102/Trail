const STORAGE_KEY = "talking-notes-v1";

const noteForm = document.querySelector("#note-form");
const noteInput = document.querySelector("#note-input");
const notesList = document.querySelector("#notes-list");
const noteTemplate = document.querySelector("#note-template");

let notes = loadNotes();
renderNotes();

noteForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const text = noteInput.value.trim();
  if (!text) return;

  notes.unshift({
    id: crypto.randomUUID(),
    text,
    createdAt: Date.now(),
  });

  persistAndRender();
  noteInput.value = "";
});

notesList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const item = event.target.closest("[data-note-id]");
  if (!item) return;

  const id = item.dataset.noteId;
  const note = notes.find((entry) => entry.id === id);
  if (!note) return;

  const action = button.dataset.action;
  if (action === "delete") {
    notes = notes.filter((entry) => entry.id !== id);
    persistAndRender();
    return;
  }

  if (action === "edit") {
    const updatedText = prompt("Edit your note:", note.text);
    if (updatedText === null) return;

    const trimmed = updatedText.trim();
    if (!trimmed) {
      alert("Note cannot be empty.");
      return;
    }

    note.text = trimmed;
    persistAndRender();
    return;
  }

  if (action === "speak") {
    speak(note.text);
  }
});

function renderNotes() {
  notesList.innerHTML = "";

  if (notes.length === 0) {
    const empty = document.createElement("li");
    empty.className = "note-item";
    empty.textContent = "No notes yet. Add one above to get started.";
    notesList.append(empty);
    return;
  }

  notes.forEach((note) => {
    const clone = noteTemplate.content.cloneNode(true);
    const noteItem = clone.querySelector(".note-item");
    noteItem.dataset.noteId = note.id;
    clone.querySelector(".note-text").textContent = note.text;
    notesList.append(clone);
  });
}

function persistAndRender() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  renderNotes();
}

function loadNotes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((entry) => typeof entry?.id === "string" && typeof entry?.text === "string")
      .map((entry) => ({
        id: entry.id,
        text: entry.text,
        createdAt: typeof entry.createdAt === "number" ? entry.createdAt : Date.now(),
      }));
  } catch {
    return [];
  }
}

function speak(text) {
  if (!("speechSynthesis" in window)) {
    alert("Speech synthesis is not supported in this browser.");
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1;
  utterance.pitch = 1;
  window.speechSynthesis.speak(utterance);
}
