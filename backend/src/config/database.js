const fs = require("node:fs");
const path = require("node:path");
const Database = require("better-sqlite3");
require("dotenv").config();

const dbPath = path.resolve(process.cwd(), process.env.DATABASE_FILE || "./data/credvault.sqlite");
fs.mkdirSync(path.dirname(dbPath), { recursive: true });
const db = new Database(dbPath);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");
db.exec(`
CREATE TABLE IF NOT EXISTS applications (
 applicationId TEXT PRIMARY KEY, name TEXT NOT NULL, phone TEXT NOT NULL,
 gender TEXT NOT NULL, city TEXT NOT NULL, state TEXT NOT NULL,
 status TEXT NOT NULL CHECK(status IN ('Pending','Approved','Rejected')),
 submittedAt TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS certificates (
 certificateId TEXT PRIMARY KEY, applicationId TEXT NOT NULL UNIQUE,
 issuedOn TEXT NOT NULL, status TEXT NOT NULL CHECK(status IN ('Valid','Revoked')),
 FOREIGN KEY(applicationId) REFERENCES applications(applicationId)
);
CREATE TABLE IF NOT EXISTS admins (
 id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT NOT NULL UNIQUE, password TEXT NOT NULL
);
`);
module.exports = db;
