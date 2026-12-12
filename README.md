# NoteNest — full-stack project

Built to follow the five steps in the supplied lab PDF: Express Notes API, React interface, Socket.IO live sync, Markdown preview and export.

## Requirements
Install Node.js 18 or newer. Open this folder in VS Code.

## Run
1. Open **Terminal → New Terminal**.
2. Run `npm install` and wait.
3. Run `npm run dev`.
4. Open the Vite URL shown (normally http://localhost:5173).
Keep the terminal running. Do not use Live Server for this full-stack version. Vite serves the React UI; Express and Socket.IO run alongside it on port 3001.

## Features
- `POST /api/notes`, `GET /api/notes`, `PUT /api/notes/:id`, `DELETE /api/notes/:id`.
- Validation for missing/long title, invalid content and tags; nonexistent IDs and repeated deletes return clear 404 responses.
- React card grid, colour cards, pin-to-top, tag chips/filter, live search and add/edit pop-up.
- Socket.IO broadcasts create/update/delete to every connected tab/client.
- Markdown Edit/Preview with headings, bold, italic, tables and lists via GitHub-flavoured Markdown. Raw HTML is not enabled in the renderer.
- Export all notes as `.md`; use browser Print → Save as PDF for a PDF.
- Server saves notes in `server/data/notes.json`.

## Live sync test
Start `npm run dev`, open the shown Vite URL in two tabs, then add/edit/delete in one tab. The other tab should update automatically.

## API edge-case tests
Use Thunder Client or another REST client:
- `GET http://localhost:3001/api/notes`
- `POST http://localhost:3001/api/notes` JSON `{"title":"","content":"","tags":[]}` → 400 title error.
- `PUT http://localhost:3001/api/notes/not-real` JSON `{"title":"Test","content":"","tags":[]}` → 404.
- `DELETE http://localhost:3001/api/notes/not-real` → 404 not-found/already-deleted message.

## Deployment
GitHub Pages hosts static files only; it cannot run this Express/Socket.IO backend. For full online live sync, deploy this as a Node web service (for example Render): Build command `npm install && npm run build`; Start command `npm start`. Configure persistent disk storage for `server/data/notes.json`, otherwise host filesystem data may reset on redeploy/restart.

## Pair-programming roles
The PDF describes a Prompter who writes prompts and logs them, an AI that writes code, and a Reviewer who reads/runs/tests code and edge cases. Humans must review AI-generated code before accepting it.
