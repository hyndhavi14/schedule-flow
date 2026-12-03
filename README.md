# Schedule Flow

A calm, responsive daily planner inspired by the Schedule Flow project report. Organize tasks by date, category, priority, and completion state.

The accompanying [8-slide project presentation](./Schedule-Flow-Project-Presentation.pptx) summarizes the project report. A [PDF version](./Schedule-Flow-Project-Presentation.pdf) is also available.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Create, edit, complete, search, filter, and delete tasks. Tasks persist in this browser using `localStorage`.

## Current scope

This repository currently contains a client-side planner prototype. It does not yet include the React/Axios-to-Django REST API integration, account registration and authentication, user-isolated server storage, or a MySQL database described in the academic report. Browser storage is for demonstration only; it is not a secure multi-user persistence layer. See [AUDIT_REPORT.md](./AUDIT_REPORT.md) for a feature-by-feature assessment and recommended next steps.

## Build

```bash
npm run build
npm run preview
```

## Technology

- React 18
- Vite
- CSS
- Browser `localStorage` for this prototype
