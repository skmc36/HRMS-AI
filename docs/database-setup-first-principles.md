# MySQL Setup From First Principles

This guide sets up the same database schema used by the app on a fresh machine.

## 1) Prerequisites

- Windows/macOS/Linux machine
- Node.js 18+ and npm
- MySQL Server 8.0+ (or MariaDB with MySQL-compatible syntax)
- Project source code in this folder

## 2) Verify MySQL is running

Use one of the following:

- MySQL Workbench: connect to localhost and verify login works.
- CLI:

```bash
mysql -u root -p -e "SELECT VERSION();"
```

If this command fails, start the MySQL service first.

## 3) Import schema and seed data

From the project root, run:

```bash
mysql -u root -p < database/hrms_system_schema.sql
```

What this script does:

- Creates database hrms_system if missing
- Creates tables job_posts, interview_links, and resume_scores if missing
- Inserts base rows only if they are not already present

## 4) Configure environment values

Edit .env.local and ensure these values are set:

```env
API_PORT=4000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=Dheeraj24
DB_NAME=hrms_system
```

## 5) Install and run app

This repo uses the nested app folder. Run:

```bash
npm --prefix c:\Users\an299\Downloads\hrms-ai\hrms-ai install
npm --prefix c:\Users\an299\Downloads\hrms-ai\hrms-ai run dev
```

This starts:  

- Frontend at http://localhost:3000
- API at http://localhost:4000

## 6) Verify database wiring

Open these UI flows:

- Recruit -> Job Board -> Post Job
- Recruit -> F2F Interview -> Schedule and Links -> Create Interview
- Recruit -> Resume Scoring -> Score Candidate

Then validate in MySQL:

```sql
USE hrms_system;
SELECT COUNT(*) AS total_jobs FROM job_posts;
SELECT COUNT(*) AS total_interviews FROM interview_links;
SELECT COUNT(*) AS total_resume_scores FROM resume_scores;

SELECT id, title, dept, created_at
FROM job_posts
ORDER BY id DESC
LIMIT 5;

SELECT id, name, role, interview_date, interview_time, platform, created_at
FROM interview_links
ORDER BY id DESC
LIMIT 5;

SELECT id, name, role, score, source, file_name, created_at
FROM resume_scores
ORDER BY id DESC
LIMIT 5;
```

## 7) Common issues

- Error: Access denied for user
  - Check DB_USER and DB_PASSWORD in .env.local.
- Error: Unknown database hrms_system
  - Re-run the SQL import command.
- Error: Table interview_links or job_posts does not exist
  - Re-run the SQL import command and confirm USE hrms_system.
- Error: Table resume_scores does not exist
  - Re-run the SQL import command and confirm USE hrms_system.
- Frontend runs but API calls fail
  - Ensure API is running on port 4000 and Vite dev server is on 3000.
