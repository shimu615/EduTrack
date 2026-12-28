# EduTrack — Student Management System

A ready-to-run full-stack student management project built with:

- **Frontend:** HTML5, CSS3, vanilla JavaScript
- **Backend:** Node.js + Express REST API
- **Database:** SQLite (created automatically using `better-sqlite3`)

GitHub profile: https://github.com/shimu615

## Features

- Dashboard showing total, active and inactive students and department count
- Add, view, search and filter student records
- Edit student information
- Delete student records with confirmation
- SQLite database with unique student IDs and email addresses
- Responsive layout for desktop, tablet and mobile
- Four demo students are inserted automatically on first run

## Requirements

Install **Node.js 18 or newer** (Node.js LTS is recommended). npm is included with Node.js.

Check installation in PowerShell:

```powershell
node -v
npm -v
```

## Run the project on Windows

1. Extract `EduTrack_Full_Project.zip`.
2. Open PowerShell in the extracted `EduTrack` folder (the folder containing `package.json`).
3. Install dependencies:

```powershell
npm install
```

4. Start the server:

```powershell
npm start
```

5. Open this address in your browser:

```text
http://localhost:3000
```

Keep the PowerShell window open while using the project. Press `Ctrl + C` in that window to stop the server.

For automatic restart during development:

```powershell
npm run dev
```

## Project structure

```text
EduTrack/
├── public/
│   ├── index.html       # Frontend page
│   ├── styles.css       # Responsive design
│   └── app.js           # Frontend logic and API calls
├── src/
│   └── database.js      # SQLite setup and demo data
├── .gitignore
├── package.json
├── server.js            # Express backend and REST API
└── README.md
```

The `edutrack.db` file is generated automatically in the project root when the server first starts. It stores your student records. Do not commit this database file to GitHub; it is excluded by `.gitignore`.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/dashboard` | Dashboard summary |
| GET | `/api/students` | List students; supports `?search=` and `?status=` |
| GET | `/api/students/:id` | Get one student |
| POST | `/api/students` | Add a student |
| PUT | `/api/students/:id` | Update a student |
| DELETE | `/api/students/:id` | Delete a student |

Example JSON for `POST /api/students`:

```json
{
  "student_id": "ET-1005",
  "name": "Samira Akter",
  "email": "samira@example.com",
  "phone": "+8801712345678",
  "department": "Computer Science",
  "semester": 5,
  "status": "Active"
}
```

## Push this project to your GitHub

Your GitHub profile is `https://github.com/shimu615`.

### 1. Create a repository on GitHub

- Sign in to GitHub.
- Open https://github.com/new
- Repository name: `EduTrack`
- Choose Public or Private.
- Do **not** initialize it with a README, .gitignore or license (this project already includes files).
- Click **Create repository**.

### 2. Push from PowerShell

Open PowerShell in the extracted project folder (where `package.json` is located), then run:

```powershell
git init
git add .
git commit -m "Initial commit: EduTrack student management system"
git branch -M main
git remote add origin https://github.com/shimu615/EduTrack.git
git push -u origin main
```

If Git asks you to authenticate, complete the GitHub browser sign-in prompt or use Git Credential Manager. GitHub does not accept your account password for Git HTTPS authentication.

### If `origin` already exists

Run:

```powershell
git remote -v
git remote set-url origin https://github.com/shimu615/EduTrack.git
git push -u origin main
```

### Future updates

After editing your project:

```powershell
git add .
git commit -m "Update EduTrack"
git push
```

## Troubleshooting

- **`node` is not recognized:** Install Node.js LTS, close and reopen PowerShell, then run `node -v`.
- **`git` is not recognized:** Install Git for Windows and reopen PowerShell.
- **Port 3000 is already in use:** In PowerShell, run `$env:PORT=3001; npm start`, then visit `http://localhost:3001`.
- **Dependency install fails on Windows:** Use a current Node.js LTS release and run `npm install` again. `better-sqlite3` may need a compatible prebuilt binary or Windows build tools for your Node version.
- **Want to reset demo data:** Stop the server, delete `edutrack.db` from the project root, and restart with `npm start`. This permanently deletes records stored in that local database.

## Important

This is an educational starter project. It does not include authentication, role-based permissions, production deployment hardening, or cloud database hosting. Add those before using it for real institutional student records.
