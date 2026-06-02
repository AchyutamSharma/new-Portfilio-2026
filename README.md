<<<<<<< HEAD
# VibeCoding Portfolio

This repository contains a personal portfolio website built with **React 19**, **Vite 8**, and a lightweight **Express** backend.

## Overview

- **Frontend:** React application in `src/` (frontend)
- **Build tooling:** Vite
- **Backend:** Express server in `backend/server.js`
- **Data source:** Editable profile and portfolio content in `frontend/src/data.js`
- **UI:** Responsive portfolio sections, contact form, admin panel, and chatbot widget

## Tech Stack

- React 19
- Vite 8
- Express 4
- CSS utilities in `src/styles.css`

## Project Structure

```
frontend/
│
├── src/
│   ├── App.jsx
│   ├── data.js
│   ├── index.css
│   ├── main.jsx
│   ├── styles.css
│   │
│   └── components/
│       ├── About.jsx
│       ├── AdminPanel.jsx
│       ├── ChatbotWidget.jsx
│       ├── Contact.jsx
│       ├── Education.jsx
│       ├── ErrorBoundary.jsx
│       ├── Footer.jsx
│       ├── Header.jsx
│       ├── Hero.jsx
│       ├── Projects.jsx
│       └── Skills.jsx
│
├── public/
│   ├── favicon.svg
│   └── icons.svg
│
├── index.html
├── package.json
├── package-lock.json
└── vite.config.js
backend/
│
├── server.js
├── package.json
├── package-lock.json
└── .env
```

## Getting Started

Install frontend and backend dependencies separately, then start each service in its folder:

```bash
cd frontend
npm install
npm run dev
```

In a second terminal:

```bash
cd backend
npm install
npm start
```

Then open:

```text
http://localhost:5173
```

## Production Build

Build the frontend and run the backend server separately:

```bash
cd frontend
npm run build
```

In another terminal:

```bash
cd backend
npm start
```

The Express server runs on port `5000` by default, and Vite proxies `/api` requests to it during development.

## Customize Portfolio Content

Edit `frontend/src/data.js` to update the website content:

- `profile` — name, title, contact links, bio, location
- `projects` — featured project cards and links
- `skills` — skill list and proficiency values
- `education` — academic timeline entries

## Backend API

`backend/server.js` provides the contact and admin endpoints:

- `POST /api/contact` — receive contact submissions
- `POST /api/admin/auth` — authenticate admin access
- `POST /api/admin/change-password` — update admin password
- `GET /api/admin/messages` — list submitted messages
- `DELETE /api/admin/messages/:id` — delete a message

> Default admin password is `AKS` unless overridden with `ADMIN_PASSWORD` in `.env`.

## Environment Variables

You can configure the server with a `.env` file:

- `PORT` — server port (defaults to `5000`)
- `ADMIN_PASSWORD` — custom admin password
- `GEMINI_API_KEY` — optional AI/chat integration key (commented in `server.js`)

## Notes

- `dist/` is the generated build folder and may be ignored by version control.
- If dependencies are removed, reinstall from the repository root with `npm install`.
=======
# new-Portfilio-2026
>>>>>>> 19cfebb88a9b62f65a328e5b7477e4beb4f66865
