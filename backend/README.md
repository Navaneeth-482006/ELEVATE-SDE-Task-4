# ELEVATE-SDE-Task-3 — CredVault Backend

REST API for certificate requests, application tracking, certificate verification, and admin management.

## Technology
- Backend: **Node.js + Express.js**
- Database: **SQLite** using `better-sqlite3`
- Admin authentication: **JWT**
- Password hashing: **bcryptjs**

## Requirements
Node.js 18+ and npm.

## Installation and start
1. Extract this project and open the `ELEVATE-SDE-Task-3` folder in VS Code.
2. Run `npm install`.
3. Copy `.env.example` to a new file named `.env`.
4. Set a long private `JWT_SECRET`, plus your admin username and password.
5. Run `npm run dev` (or `npm start`).

API base URL: `http://localhost:5000`. SQLite database is created automatically at `data/credvault.sqlite`.

## Environment
| Variable | Default | Meaning |
|---|---|---|
| PORT | 5000 | Server port |
| JWT_SECRET | none | Required signing secret |
| ADMIN_USERNAME | admin | Initial admin username |
| ADMIN_PASSWORD | ChangeThisAdminPassword | Initial admin password |
| DATABASE_FILE | ./data/credvault.sqlite | SQLite file |
| FRONTEND_ORIGIN | http://localhost:5173 | Allowed Task 2 frontend origin |

The initial admin account is seeded on first startup. Its password is stored as a bcrypt hash. If you change the credentials after the admin has already been seeded, update the admin record through a secure database/admin process; changing `.env` alone does not overwrite an existing account.

## API endpoints

### Public
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/applications` | Submit request |
| GET | `/api/applications/track/:applicationId` | Track request |
| GET | `/api/certificates/verify/:certificateId` | Verify certificate |
| POST | `/api/admin/login` | Admin login |

### Admin (Bearer token required)
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/admin/applications` | List applications |
| PATCH | `/api/admin/applications/:applicationId/approve` | Approve and issue certificate |
| PATCH | `/api/admin/applications/:applicationId/reject` | Reject application |
| GET | `/api/admin/certificates` | List certificates |
| GET | `/api/admin/certificates/:certificateId/revoke` | Revoke (task-specified route) |
| PATCH | `/api/admin/certificates/:certificateId/revoke` | Revoke (recommended mutation method) |

For protected routes send:
`Authorization: Bearer YOUR_JWT_TOKEN`

## Example request bodies

Submit application:
```json
{
  "name": "Ananya Sharma",
  "phone": "9876543210",
  "gender": "Female",
  "city": "Hyderabad",
  "state": "Telangana"
}
```

Admin login:
```json
{
  "username": "admin",
  "password": "ChangeThisAdminPassword"
}
```

Optional rejection reason:
```json
{"reason":"Submitted details could not be verified."}
```

## Database tables

- `applications`: applicationId (primary key), name, phone, gender, city, state, status (`Pending`, `Approved`, `Rejected`), submittedAt.
- `certificates`: certificateId (primary key), applicationId (unique foreign key), issuedOn, status (`Valid`, `Revoked`).
- `admins`: id, username (unique), password (bcrypt hash).

Approving a pending application updates its status to Approved and creates one Valid certificate in a database transaction. Rejecting updates the application to Rejected. Revoking updates only the certificate status; the application remains Approved.

## Connect Task 2 frontend
Use `http://localhost:5000` as the API base URL. Include the Bearer token in admin API calls. The default CORS origin is `http://localhost:5173`; adjust `FRONTEND_ORIGIN` if your frontend runs elsewhere.

## GitHub submission
Create a repository named **ELEVATE-SDE-Task-3**, then run these commands from this folder:
```bash
git init
git add .
git commit -m "Build CredVault backend API"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/ELEVATE-SDE-Task-3.git
git push -u origin main
```
Replace `YOUR-USERNAME` with your GitHub username. Never commit `.env`, `node_modules`, or the SQLite database.

## Production note
This is a development-ready assignment backend. Before production deployment, add rate limiting, HTTPS, strict CORS, backups, logging/monitoring, and secret management.
