# CredVault – Certificate Issuing & Verification Platform

A React + Vite frontend prototype inspired by the supplied CredVault demo video. It uses browser LocalStorage for demo records; no backend or database is required for this task.

## Run locally

1. Extract the project ZIP.
2. Open the **ELEVATE-SDE-Task-2** folder in VS Code (the folder that directly contains `package.json`).
3. Open Terminal and run:

```bash
npm install
npm run dev
```

4. Open the local URL printed by Vite (normally `http://localhost:5173`).

If PowerShell says `vite is not recognized`, run `npm install` in the same folder as `package.json` and wait for it to finish successfully before running `npm run dev`.

## Demo admin login

- Username: `admin`
- Password: `admin`

## Pages

- `/` – Home
- `/request` – Request a certificate
- `/track` – Track an application using its Application ID
- `/verify` – Verify a certificate using its Certificate ID
- `/admin/login` – Admin login
- `/admin/dashboard` – Protected admin dashboard with Applications and Certificates tabs

## Included functionality

- Required-field validation and 10-digit phone validation
- Application IDs generated automatically
- Track application status: Pending, Approved, Rejected
- Admin can Issue or Reject pending applications
- Issuing an application creates a Valid certificate automatically
- Admin can Revoke a certificate
- Public verification displays Valid or Revoked status
- Application and certificate records persist in LocalStorage
- Admin session is stored in sessionStorage
- Indian states are included in the request form

## Project structure

```text
ELEVATE-SDE-Task-2/
├── public/
├── src/
│   ├── data.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## Screenshots for submission

Create a `screenshots/` folder and add screenshots of Home, Request Certificate, Track Application, Verify Certificate, Admin Login, Admin Applications tab, and Admin Certificates tab. Add them to this README if required by your submission instructions.

## Backend integration note

This is a frontend-only demonstration. LocalStorage and the demo login are not secure for production. Replace the local data functions with API calls and implement authentication/authorization on the backend when connecting a real database.
